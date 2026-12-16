import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL?.trim() ?? ''
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() ?? ''

/** True when both public Supabase values are present. */
export const isCloudConfigured = Boolean(url.startsWith('http') && anonKey.length > 20)

export const MEDIA_BUCKET = 'gift-media'

let client: SupabaseClient | null = null

/**
 * The anon key is public by design. All gift access goes through narrow
 * database functions; the gifts table itself is not readable by the browser.
 */
export function getSupabase(): SupabaseClient {
  if (!isCloudConfigured) {
    throw new Error('Cloud sync is not set up for this project yet.')
  }
  if (!client) {
    client = createClient(url, anonKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    })
  }
  return client
}
