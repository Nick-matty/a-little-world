# A Little World, Made for You

An interactive digital love letter for **Grace**, made by **Nick**.

It is a small, private website with six chapters: an opening surprise, things Nick wishes Grace knew, a note about getting through difficult days, a scrapbook for photos, a letter inside an envelope, and seven message cards that must be read one at a time.

The seven message cards are fixed, word for word. Everything else can be personalized in the Studio.

---

## Grace's gift

A finished gift ships with the site and needs **no database, account or setup**:

```
/g/for-grace
```

That page opens the complete experience with Grace's name, Nick's name, the letter signed by Nick, and all seven cards. Send that link to Grace.

The sender's Studio is at `/`. Use it to change wording, add photos and music, set a password, and publish a new share link.

> If no photos are added, the gallery deliberately shows a quiet empty page instead of invented memories.

---

## Run locally

You need Node.js 20 or newer.

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

Other commands:

```bash
npm run build      # typecheck + production build into dist/
npm run preview    # preview the production build
npm run typecheck  # TypeScript only
npm run lint       # ESLint
```

---

## Two storage modes

| Mode | When it is used | Where gifts are saved | Share links work |
| --- | --- | --- | --- |
| **This device only** | No Supabase keys are set | Browser IndexedDB / localStorage | Only in the same browser |
| **Cloud sync** | Both Supabase values are set | Supabase PostgreSQL + Storage | On any phone or computer |

The built-in `/g/for-grace` gift works in both modes and needs no database.

### Turning on Cloud sync (Supabase)

1. Create a project at [supabase.com](https://supabase.com).
2. Open **SQL Editor → New query**, paste all of [`supabase/schema.sql`](supabase/schema.sql), and run it. This creates the private `gifts` table, the four safe database functions, and the public `gift-media` storage bucket.
3. In **Project Settings → API**, copy the **Project URL** and the **anon public** key. Never use the `service_role` key in this app.
4. Create `.env.local` from `.env.example` and fill in:

   ```dotenv
   VITE_SUPABASE_URL=https://your-project-ref.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-public-key
   ```

5. Restart `npm run dev`. The Studio preview card will show **Cloud sync on**.

The anon key is safe to ship in a browser app. The browser never reads the `gifts` table directly. It calls four `SECURITY DEFINER` functions:

- `create_gift` — creates a gift after hashing the edit token and password.
- `update_gift` — updates a gift only when the edit token matches.
- `get_gift` — returns content only when the password (if any) is correct.
- `get_gift_for_edit` — returns content for the Studio only when the edit token matches.

Passwords are stored as bcrypt hashes. Edit tokens are stored as SHA-256 hashes. Gift content is returned through the password check before anything reaches the page.

The `gift-media` bucket is public so recipients can load images and music from plain URLs. Upload paths are random UUIDs, and browser roles cannot overwrite or delete files.

---

## Deploy to Vercel

The repository includes [`vercel.json`](vercel.json), which sends every route to `index.html` so links such as `/g/for-grace` work on refresh.

1. Import the GitHub repository in Vercel.
2. Vercel detects **Vite**. Keep:
   - Build command: `npm run build`
   - Output directory: `dist`
3. Add these environment variables only if you want Cloud sync share links:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Deploy.

Or from the command line with a Vercel token:

```bash
npx vercel --prod
```

After deployment:

- Send Grace: `https://<your-vercel-domain>/g/for-grace`
- Open the Studio at: `https://<your-vercel-domain>/`
- Use the Studio's own share links for new versions only after Supabase keys are configured on Vercel.

---

## Using the Studio

The Studio has six steps:

1. **Opening** — names, heading, small note, button label.
2. **Messages** — the six "Things I wish you knew" messages (3–8 allowed).
3. **Hard days** — paragraphs and closing line. The heading "Even on the difficult days..." stays fixed.
4. **The letter** — salutation, paragraphs, sign-off, signature, envelope instruction.
5. **Memories** — upload up to 20 photos. Each photo can have a title, date, handwritten caption and a short description. Photos are resized in the browser before saving.
6. **Look & access** — five accent colours, an optional song (direct link or uploaded audio file up to 6 MB), and optional password protection.

Buttons:

- **Preview full experience** — saves the draft and opens the complete journey as your recipient will see it. Use the exit preview button to return to the Studio.
- **Create share link / Save changes** — validates required fields, uploads new media in Cloud mode, publishes or updates the gift, and shows the share link plus a private edit link.
- **Copy private edit link** — lets you reopen this exact gift later to edit it. Keep it private; anyone with it can edit.
- **Start fresh** — clears the draft in this browser and starts a new gift. Already-published links keep working.

Drafts autosave in IndexedDB. Music never autoplays; the recipient presses play.

---

## Security and privacy notes

- Never put `SUPABASE_SERVICE_ROLE_KEY` or any secret in a `VITE_` variable or in this repository.
- In **This device only** mode, password protection and edit links are checked only in the browser. This is useful for previewing, not for real privacy against someone with access to that device.
- In **Cloud sync** mode, password checks happen inside Supabase before gift content is returned.
- The seven message cards in [`src/constants/cards.ts`](src/constants/cards.ts) are not editable from the Studio and must not be changed.
- The public `gift-media` bucket is readable by anyone with a file's exact URL. Do not upload anything you would not want at an unguessable public link.

---

## Routes

| Route | Purpose |
| --- | --- |
| `/` or `/studio` | Sender Studio |
| `/preview` | Full preview of the current draft |
| `/for-grace` | Redirects to `/g/for-grace` |
| `/g/for-grace` | Finished, built-in gift for Grace from Nick |
| `/g/:slug` | Published gift (Cloud or this-device mode) |

---

## Project structure

```text
src/
  components/
    experience/          Cover, chapters, envelope, music, password gate
      chapters/          WishYouKnew, HardDays, MemoriesChapter, MemoryLightbox,
                         LetterChapter, RememberCards
    studio/              Editors for each Studio step, preview card, share dialog
    ui/                  Modal, Toast, ornaments, loading/quiet screens
  constants/
    cards.ts             The seven fixed message cards
    defaults.ts          Suggested wording, accent presets, chapter list
  hooks/                 Music player, body scroll lock
  lib/                   Supabase repository, IndexedDB, media resizing,
                         normalization, validation, clipboard helpers
  pages/                 StudioPage, PreviewPage, GiftPage, NotFoundPage
  types/                 Gift and Studio types
  App.tsx                Routes, lazy loading, reduced-motion config
  index.css              Tailwind theme, typography, buttons, card styles
supabase/schema.sql      Database functions, table and storage setup
vercel.json              Single-page-app rewrites for Vercel
```

---

## Tech

- React 19 + TypeScript
- Vite 7
- Tailwind CSS 4
- Framer Motion
- Supabase (PostgreSQL + Storage)
- Self-hosted Fontsource fonts: Cormorant Garamond, DM Sans, Barlow Condensed, Caveat

No external image, font or analytics requests are made at runtime.
