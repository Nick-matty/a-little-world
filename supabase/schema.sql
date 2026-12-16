-- ═══════════════════════════════════════════════════════════════════════════
-- A LITTLE WORLD — Supabase schema
--
-- Run this once in your Supabase project:
--   Dashboard → SQL Editor → New query → paste this file → Run
--
-- What it sets up:
--   1. public.gifts       — one row per personalized gift (not directly readable)
--   2. Four RPC functions — create, update, read, read-for-edit
--   3. Storage bucket     — "gift-media" for photos and audio (public files)
--
-- Security in one paragraph:
--   The browser only has the public anon key. It cannot read or write the gifts
--   table directly. Every action goes through a SECURITY DEFINER function below.
--   Passwords are stored as bcrypt hashes; edit tokens as SHA-256 hashes. The
--   get_gift function returns gift content only when the password is correct.
-- ═══════════════════════════════════════════════════════════════════════════

create extension if not exists pgcrypto with schema extensions;

-- ── 1. Table ────────────────────────────────────────────────────────────────

create table if not exists public.gifts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  content jsonb not null,
  password_hash text,
  edit_token_hash text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.gifts is
  'Personalized gifts for A Little World. Access only through the RPC functions in this file.';

alter table public.gifts enable row level security;

-- Belt and braces: no direct table access for browser roles. The functions
-- below run as their owner, so they still work for anonymous visitors.
revoke all on table public.gifts from anon, authenticated;

-- ── 2. RPC functions ────────────────────────────────────────────────────────

-- Read a gift for a recipient. Returns:
--   { "status": "not_found" }
--   { "status": "locked" }
--   { "status": "ok", "gift": { ... } }
create or replace function public.get_gift(
  p_slug text,
  p_password text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  gift_row public.gifts%rowtype;
begin
  if p_slug is null or p_slug !~ '^[a-z0-9-]{4,64}$' then
    return jsonb_build_object('status', 'not_found');
  end if;

  select * into gift_row from public.gifts where slug = p_slug;
  if not found then
    return jsonb_build_object('status', 'not_found');
  end if;

  if gift_row.password_hash is not null then
    if p_password is null
       or crypt(p_password, gift_row.password_hash) <> gift_row.password_hash then
      return jsonb_build_object('status', 'locked');
    end if;
  end if;

  return jsonb_build_object(
    'status', 'ok',
    'gift', jsonb_build_object(
      'slug', gift_row.slug,
      'content', gift_row.content,
      'passwordProtected', gift_row.password_hash is not null,
      'updatedAt', gift_row.updated_at
    )
  );
end;
$$;

-- Create a new gift and return its slug.
create or replace function public.create_gift(
  p_slug text,
  p_content jsonb,
  p_edit_token text,
  p_password text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  new_password_hash text;
begin
  if p_slug is null or p_slug !~ '^[a-z0-9-]{4,64}$' then
    raise exception 'invalid_slug';
  end if;
  if p_edit_token is null or length(p_edit_token) < 16 then
    raise exception 'invalid_edit_token';
  end if;
  if p_content is null or jsonb_typeof(p_content) <> 'object' then
    raise exception 'invalid_content';
  end if;
  if length(p_content::text) > 1000000 then
    raise exception 'content_too_large';
  end if;

  if p_password is not null and p_password <> '' then
    if length(p_password) < 4 then
      raise exception 'password_too_short';
    end if;
    new_password_hash := crypt(p_password, gen_salt('bf', 10));
  end if;

  begin
    insert into public.gifts (slug, content, password_hash, edit_token_hash)
    values (
      p_slug,
      p_content,
      new_password_hash,
      encode(digest(p_edit_token, 'sha256'), 'hex')
    );
  exception when unique_violation then
    raise exception 'slug_taken';
  end;

  return jsonb_build_object(
    'slug', p_slug,
    'passwordProtected', new_password_hash is not null
  );
end;
$$;

-- Update an existing gift. The edit token must match the one used at creation.
-- p_change_password = false keeps the current password hash.
create or replace function public.update_gift(
  p_slug text,
  p_edit_token text,
  p_content jsonb,
  p_change_password boolean default false,
  p_password text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  gift_row public.gifts%rowtype;
  next_password_hash text;
begin
  if p_content is null or jsonb_typeof(p_content) <> 'object' then
    raise exception 'invalid_content';
  end if;
  if length(p_content::text) > 1000000 then
    raise exception 'content_too_large';
  end if;

  select * into gift_row from public.gifts where slug = p_slug for update;
  if not found then
    raise exception 'gift_not_found';
  end if;

  if gift_row.edit_token_hash <> encode(digest(coalesce(p_edit_token, ''), 'sha256'), 'hex') then
    raise exception 'edit_link_invalid';
  end if;

  if p_change_password then
    if p_password is not null and p_password <> '' then
      if length(p_password) < 4 then
        raise exception 'password_too_short';
      end if;
      next_password_hash := crypt(p_password, gen_salt('bf', 10));
    else
      next_password_hash := null;
    end if;
  else
    next_password_hash := gift_row.password_hash;
  end if;

  update public.gifts
  set content = p_content,
      password_hash = next_password_hash,
      updated_at = now()
  where slug = p_slug;

  return jsonb_build_object(
    'slug', p_slug,
    'passwordProtected', next_password_hash is not null
  );
end;
$$;

-- Load a gift into the studio for editing. Requires the private edit token.
create or replace function public.get_gift_for_edit(
  p_slug text,
  p_edit_token text
)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  gift_row public.gifts%rowtype;
begin
  select * into gift_row from public.gifts where slug = p_slug;
  if not found then
    raise exception 'gift_not_found';
  end if;

  if gift_row.edit_token_hash <> encode(digest(coalesce(p_edit_token, ''), 'sha256'), 'hex') then
    raise exception 'edit_link_invalid';
  end if;

  return jsonb_build_object(
    'slug', gift_row.slug,
    'content', gift_row.content,
    'passwordProtected', gift_row.password_hash is not null
  );
end;
$$;

-- Only signed-in browser roles (including anonymous visitors) may call these.
revoke all on function public.get_gift(text, text) from public;
revoke all on function public.create_gift(text, jsonb, text, text) from public;
revoke all on function public.update_gift(text, text, jsonb, boolean, text) from public;
revoke all on function public.get_gift_for_edit(text, text) from public;

grant execute on function public.get_gift(text, text) to anon, authenticated;
grant execute on function public.create_gift(text, jsonb, text, text) to anon, authenticated;
grant execute on function public.update_gift(text, text, jsonb, boolean, text) to anon, authenticated;
grant execute on function public.get_gift_for_edit(text, text) to anon, authenticated;

-- ── 3. Storage bucket for photos and audio ──────────────────────────────────
-- The bucket is public because recipients need to load images and music from a
-- plain URL. Paths are random UUIDs, so they cannot be guessed.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'gift-media',
  'gift-media',
  true,
  10485760,
  array[
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/gif',
    'audio/mpeg',
    'audio/mp4',
    'audio/x-m4a',
    'audio/aac',
    'audio/ogg',
    'audio/wav',
    'audio/webm'
  ]
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Gift media is publicly readable" on storage.objects;
create policy "Gift media is publicly readable"
  on storage.objects
  for select
  using (bucket_id = 'gift-media');

drop policy if exists "Anyone can upload gift media" on storage.objects;
create policy "Anyone can upload gift media"
  on storage.objects
  for insert
  to anon, authenticated
  with check (bucket_id = 'gift-media');

-- No update or delete policy is given to browser roles. Uploads always use new
-- random paths, and media cannot be overwritten or removed from the browser.
