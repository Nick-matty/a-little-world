import { DEFAULT_CONTENT } from '../constants/defaults'
import { forDisplay, withDefaults } from './normalize'
import { getSupabase, isCloudConfigured, MEDIA_BUCKET } from './supabase'
import { getLocalGift, putLocalGift, type StoredGift } from './localDb'
import { dataUrlToBlob } from './media'
import { randomToken, sha256Hex, uid } from './utils'
import type {
  EditGiftData,
  GetGiftResult,
  GiftContent,
  GiftRecord,
  PublishGiftInput,
  PublishGiftResult,
} from '../types/gift'

const SLUG_WORDS = [
  'moon',
  'rose',
  'fern',
  'tide',
  'dusk',
  'lilac',
  'ember',
  'pearl',
  'honey',
  'quiet',
  'cloud',
  'poem',
  'velvet',
  'clover',
  'willow',
  'amber',
]

const EDIT_TOKEN_PREFIX = 'alw.edit.'
const PUBLISHED_REF_KEY = 'alw.current'

/**
 * A finished gift that ships with the site. It needs no database, so the link
 * works anywhere the site is hosted. /g/for-grace shows this gift.
 */
export const BUILT_IN_GIFT_SLUG = 'for-grace'

export function builtInGift(): GiftRecord {
  return {
    slug: BUILT_IN_GIFT_SLUG,
    content: forDisplay(DEFAULT_CONTENT),
    passwordProtected: false,
  }
}

export interface PublishedRef {
  slug: string
  editToken: string
  mode: 'cloud' | 'local'
  passwordProtected: boolean
}

const ERROR_MESSAGES: Array<[string, string]> = [
  ['slug_taken', 'slug_taken'],
  ['password_too_short', 'Please use a password with at least 4 characters.'],
  ['invalid_slug', 'That link name is not valid. Please try again.'],
  ['invalid_edit_token', 'The private edit key is not valid.'],
  ['invalid_content', 'The gift content could not be read. Please try previewing it, then save again.'],
  ['content_too_large', 'This gift is too large to save. Remove a photo or shorten some text, then try again.'],
  ['gift_not_found', 'This little world could not be found. It may have been removed.'],
  ['edit_link_invalid', 'This edit link is not valid. It may have been copied incorrectly.'],
  ['Failed to fetch', "We couldn't reach the server. Check your connection and try again."],
  ['NetworkError', "We couldn't reach the server. Check your connection and try again."],
  ['bucket', "We couldn't upload your media. Make sure the gift-media storage bucket is set up in Supabase."],
  ['mime type', "That media type is not allowed by the storage bucket. Check the allowed types in Supabase."],
  ['Payload too large', 'That file is too large for the storage bucket. Try a smaller one.'],
  ['row-level security', "The storage bucket won't accept uploads yet. Run the storage policy part of the Supabase SQL file."],
]

export class GiftRepositoryError extends Error {
  code: string

  constructor(message: string, code = 'unknown') {
    super(message)
    this.name = 'GiftRepositoryError'
    this.code = code
  }
}

function friendlyError(error: unknown, fallback: string): GiftRepositoryError {
  const raw =
    error instanceof Error
      ? error.message
      : typeof error === 'string'
        ? error
        : typeof error === 'object' && error !== null && 'message' in error
          ? String((error as { message?: unknown }).message ?? '')
          : ''

  console.error('[a-little-world]', error)

  const match = ERROR_MESSAGES.find(([needle]) => raw.toLowerCase().includes(needle.toLowerCase()))
  if (match) {
    return new GiftRepositoryError(match[1] === 'slug_taken' ? 'slug_taken' : match[1], match[0] === 'slug_taken' ? 'slug_taken' : 'request_failed')
  }

  return new GiftRepositoryError(fallback, 'request_failed')
}

function randomChars(length: number): string {
  const alphabet = 'abcdefghjkmnpqrstuvwxyz23456789'
  const bytes = new Uint8Array(length)
  crypto.getRandomValues(bytes)
  return Array.from(bytes, (byte) => alphabet[byte % alphabet.length]).join('')
}

function generateSlug(): string {
  const firstBytes = new Uint8Array(2)
  crypto.getRandomValues(firstBytes)
  const first = SLUG_WORDS[firstBytes[0] % SLUG_WORDS.length]
  let second = SLUG_WORDS[firstBytes[1] % SLUG_WORDS.length]
  if (second === first) second = SLUG_WORDS[(firstBytes[1] + 1) % SLUG_WORDS.length]
  return `${first}-${second}-${randomChars(6)}`
}

export function storeMode(): 'cloud' | 'local' {
  return isCloudConfigured ? 'cloud' : 'local'
}

export function rememberEditToken(slug: string, token: string): void {
  try {
    localStorage.setItem(`${EDIT_TOKEN_PREFIX}${slug}`, token)
  } catch {
    // Private browsing can block localStorage. The edit link still works.
  }
}

export function recalledEditToken(slug: string): string | null {
  try {
    return localStorage.getItem(`${EDIT_TOKEN_PREFIX}${slug}`)
  } catch {
    return null
  }
}

/** Remembers the gift this browser is currently editing, so the studio can update it later. */
export function rememberPublishedRef(ref: PublishedRef): void {
  try {
    localStorage.setItem(PUBLISHED_REF_KEY, JSON.stringify(ref))
  } catch {
    // The private edit link is still the reliable way back in.
  }
}

export function recalledPublishedRef(): PublishedRef | null {
  try {
    const raw = localStorage.getItem(PUBLISHED_REF_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<PublishedRef> | null
    if (
      !parsed ||
      typeof parsed.slug !== 'string' ||
      typeof parsed.editToken !== 'string' ||
      (parsed.mode !== 'cloud' && parsed.mode !== 'local') ||
      parsed.mode !== storeMode()
    ) {
      return null
    }
    return {
      slug: parsed.slug,
      editToken: parsed.editToken,
      mode: parsed.mode,
      passwordProtected: Boolean(parsed.passwordProtected),
    }
  } catch {
    return null
  }
}

export function forgetPublishedRef(): void {
  try {
    localStorage.removeItem(PUBLISHED_REF_KEY)
  } catch {
    // Nothing to clear when storage is blocked.
  }
}

async function hashLocalPassword(password: string, salt: string): Promise<string> {
  return `${salt}:${await sha256Hex(`${salt}:${password}`)}`
}

async function verifyLocalPassword(password: string, stored: string | null): Promise<boolean> {
  if (!stored) return true
  const [salt] = stored.split(':')
  if (!salt) return false
  return (await hashLocalPassword(password, salt)) === stored
}

async function uploadDataUrl(src: string, folder: 'photos' | 'music'): Promise<string> {
  if (!src.startsWith('data:')) return src

  const blob = dataUrlToBlob(src)
  const mime = blob.type || 'application/octet-stream'
  const extension = mime.split('/')[1]?.replace('jpeg', 'jpg').replace(/[^a-z0-9]/gi, '') || 'bin'
  const path = `${folder}/${uid()}.${extension}`
  const supabase = getSupabase()

  const { error } = await supabase.storage.from(MEDIA_BUCKET).upload(path, blob, {
    contentType: mime,
    cacheControl: '31536000',
    upsert: false,
  })
  if (error) throw friendlyError(error, "We couldn't upload your photo or music. Please try again.")

  const { data } = supabase.storage.from(MEDIA_BUCKET).getPublicUrl(path)
  if (!data.publicUrl) throw new GiftRepositoryError("We couldn't create a public link for that file.", 'upload_failed')
  return data.publicUrl
}

async function prepareCloudContent(content: GiftContent): Promise<GiftContent> {
  const prepared: GiftContent = structuredClone(content)

  for (const photo of prepared.memories.photos) {
    photo.src = await uploadDataUrl(photo.src, 'photos')
  }
  if (prepared.music?.src) {
    prepared.music.src = await uploadDataUrl(prepared.music.src, 'music')
  }
  return prepared
}

export async function getGift(slug: string, password?: string): Promise<GetGiftResult> {
  const cleanSlug = slug.trim()
  if (!cleanSlug) return { status: 'not_found' }
  if (cleanSlug === BUILT_IN_GIFT_SLUG) return { status: 'ok', gift: builtInGift() }

  if (isCloudConfigured) {
    try {
      const { data, error } = await getSupabase().rpc('get_gift', {
        p_slug: cleanSlug,
        p_password: password && password.length > 0 ? password : null,
      })
      if (error) throw error

      const result = data as { status?: string; gift?: { slug: string; content: unknown; passwordProtected?: boolean; updatedAt?: string } } | null
      if (!result || result.status === 'not_found' || !result.gift) return { status: 'not_found' }
      if (result.status === 'locked') return { status: 'locked' }

      const gift: GiftRecord = {
        slug: result.gift.slug,
        content: forDisplay(result.gift.content),
        passwordProtected: Boolean(result.gift.passwordProtected),
        updatedAt: result.gift.updatedAt,
      }
      return { status: 'ok', gift }
    } catch (error) {
      throw friendlyError(error, "We couldn't open this little world right now. Please try again.")
    }
  }

  const stored = await getLocalGift(cleanSlug)
  if (!stored) return { status: 'not_found' }
  if (stored.passwordHash) {
    if (!password) return { status: 'locked' }
    const ok = await verifyLocalPassword(password, stored.passwordHash)
    if (!ok) return { status: 'locked' }
  }
  return {
    status: 'ok',
    gift: {
      slug: stored.slug,
      content: forDisplay(stored.content),
      passwordProtected: Boolean(stored.passwordHash),
      updatedAt: stored.updatedAt,
    },
  }
}

export async function getGiftForEdit(slug: string, editToken: string): Promise<EditGiftData> {
  const cleanSlug = slug.trim()
  if (!cleanSlug || !editToken) {
    throw new GiftRepositoryError('This edit link is incomplete.', 'edit_link_invalid')
  }

  if (isCloudConfigured) {
    const { data, error } = await getSupabase().rpc('get_gift_for_edit', {
      p_slug: cleanSlug,
      p_edit_token: editToken,
    })
    if (error) throw friendlyError(error, "We couldn't open this gift for editing.")
    const result = data as { slug?: string; content?: unknown; passwordProtected?: boolean } | null
    if (!result || !result.content) throw new GiftRepositoryError('This edit link is not valid.', 'edit_link_invalid')
    return {
      slug: result.slug ?? cleanSlug,
      content: withDefaults(result.content as Partial<GiftContent>),
      passwordProtected: Boolean(result.passwordProtected),
    }
  }

  const stored = await getLocalGift(cleanSlug)
  if (!stored) throw new GiftRepositoryError('This little world could not be found on this device.', 'gift_not_found')
  const tokenHash = await sha256Hex(editToken)
  if (tokenHash !== stored.editTokenHash) {
    throw new GiftRepositoryError('This edit link is not valid. It may have been copied incorrectly.', 'edit_link_invalid')
  }
  return {
    slug: stored.slug,
    content: withDefaults(stored.content),
    passwordProtected: Boolean(stored.passwordHash),
  }
}

async function createLocalGift(
  content: GiftContent,
  password: string | null,
  editToken: string,
): Promise<PublishGiftResult> {
  const protectedFinal = Boolean(content.passwordProtected)
  if (protectedFinal && (!password || password.length < 4)) {
    throw new GiftRepositoryError('Please choose a password with at least 4 characters.', 'password_too_short')
  }

  const now = new Date().toISOString()
  const editTokenHash = await sha256Hex(editToken)
  const passwordSalt = randomToken(12)
  const passwordHash = protectedFinal && password ? await hashLocalPassword(password, passwordSalt) : null

  for (let attempt = 0; attempt < 6; attempt += 1) {
    const slug = generateSlug()
    const existing = await getLocalGift(slug)
    if (existing) continue

    const finalContent: GiftContent = structuredClone(content)
    finalContent.passwordProtected = protectedFinal
    const record: StoredGift = {
      slug,
      content: finalContent,
      passwordHash,
      editTokenHash,
      createdAt: now,
      updatedAt: now,
    }
    await putLocalGift(record)
    return { slug, content: finalContent, editToken, mode: 'local', passwordProtected: protectedFinal }
  }

  throw new GiftRepositoryError("We couldn't create a unique link. Please try again.", 'unknown')
}

async function updateLocalGift(input: PublishGiftInput): Promise<PublishGiftResult> {
  const slug = input.slug
  const editToken = input.editToken
  if (!slug || !editToken) throw new GiftRepositoryError('This edit link is incomplete.', 'edit_link_invalid')

  const existing = await getLocalGift(slug)
  if (!existing) throw new GiftRepositoryError('This little world could not be found on this device.', 'gift_not_found')
  if ((await sha256Hex(editToken)) !== existing.editTokenHash) {
    throw new GiftRepositoryError('This edit link is not valid. It may have been copied incorrectly.', 'edit_link_invalid')
  }

  const changePassword = Boolean(input.changePassword)
  let passwordHash = existing.passwordHash

  if (changePassword) {
    if (input.content.passwordProtected) {
      if (!input.password || input.password.length < 4) {
        throw new GiftRepositoryError('Please choose a password with at least 4 characters.', 'password_too_short')
      }
      passwordHash = await hashLocalPassword(input.password, randomToken(12))
    } else {
      passwordHash = null
    }
  }

  const finalContent: GiftContent = structuredClone(input.content)
  finalContent.passwordProtected = Boolean(passwordHash)
  const updated: StoredGift = {
    ...existing,
    content: finalContent,
    passwordHash,
    updatedAt: new Date().toISOString(),
  }
  await putLocalGift(updated)
  return { slug, content: finalContent, editToken, mode: 'local', passwordProtected: Boolean(passwordHash) }
}

async function createCloudGift(input: PublishGiftInput): Promise<PublishGiftResult> {
  const protectedFinal = Boolean(input.content.passwordProtected)
  if (protectedFinal && (!input.password || input.password.length < 4)) {
    throw new GiftRepositoryError('Please choose a password with at least 4 characters.', 'password_too_short')
  }

  const editToken = randomToken(24)
  const prepared = await prepareCloudContent(input.content)
  prepared.passwordProtected = protectedFinal
  const supabase = getSupabase()

  for (let attempt = 0; attempt < 6; attempt += 1) {
    const slug = generateSlug()
    const { error } = await supabase.rpc('create_gift', {
      p_slug: slug,
      p_content: prepared,
      p_password: protectedFinal ? input.password : null,
      p_edit_token: editToken,
    })

    if (!error) {
      return { slug, content: prepared, editToken, mode: 'cloud', passwordProtected: protectedFinal }
    }

    const mapped = friendlyError(error, "We couldn't create your share link. Please try again.")
    if (mapped.code === 'slug_taken') continue
    throw mapped
  }

  throw new GiftRepositoryError("We couldn't create a unique link. Please try again.", 'unknown')
}

async function updateCloudGift(input: PublishGiftInput): Promise<PublishGiftResult> {
  const slug = input.slug
  const editToken = input.editToken
  if (!slug || !editToken) throw new GiftRepositoryError('This edit link is incomplete.', 'edit_link_invalid')

  const changePassword = Boolean(input.changePassword)
  let password: string | null = null
  if (changePassword && input.content.passwordProtected) {
    if (!input.password || input.password.length < 4) {
      throw new GiftRepositoryError('Please choose a password with at least 4 characters.', 'password_too_short')
    }
    password = input.password
  }

  const prepared = await prepareCloudContent(input.content)
  if (changePassword) prepared.passwordProtected = Boolean(password)

  const { data, error } = await getSupabase().rpc('update_gift', {
    p_slug: slug,
    p_content: prepared,
    p_edit_token: editToken,
    p_password: password,
    p_change_password: changePassword,
  })
  if (error) throw friendlyError(error, "We couldn't save your changes. Please try again.")

  const result = data as { passwordProtected?: boolean } | null
  const passwordProtected = result?.passwordProtected ?? (changePassword ? Boolean(password) : prepared.passwordProtected)
  prepared.passwordProtected = passwordProtected

  return { slug, content: prepared, editToken, mode: 'cloud', passwordProtected }
}

/**
 * Creates a new gift or updates an existing one. In cloud mode, photos and
 * uploaded audio are moved from browser data URLs into Supabase Storage first.
 */
export async function publishGift(input: PublishGiftInput): Promise<PublishGiftResult> {
  try {
    if (input.slug && input.editToken) {
      return isCloudConfigured ? await updateCloudGift(input) : await updateLocalGift(input)
    }
    return isCloudConfigured ? await createCloudGift(input) : await createLocalGift(input.content, input.password ?? null, randomToken(24))
  } catch (error) {
    if (error instanceof GiftRepositoryError) throw error
    throw friendlyError(error, "We couldn't save your little world. Please try again.")
  }
}
