import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const rawUrl = import.meta.env.VITE_SUPABASE_URL?.trim() ?? ''
const rawKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() ?? ''

function normalizeSupabaseUrl(url: string): string {
  if (!url) return ''
  // If copied from Supabase Data API (ending with /rest/v1 or /rest/v1/), strip it
  return url.replace(/\/rest\/v1\/?$/i, '').replace(/\/+$/, '')
}

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value)
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
  } catch {
    return false
  }
}

const supabaseUrl = normalizeSupabaseUrl(rawUrl)
const supabaseAnonKey = rawKey

const hasValidCreds =
  Boolean(supabaseUrl) &&
  Boolean(supabaseAnonKey) &&
  !supabaseUrl.includes('your-project') &&
  !supabaseAnonKey.includes('your-supabase') &&
  isValidHttpUrl(supabaseUrl)

let client: SupabaseClient | null = null
if (hasValidCreds) {
  try {
    client = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true,
      },
    })
  } catch (err) {
    console.error('Failed to initialize Supabase client:', err)
    client = null
  }
}

export const isSupabaseConfigured = client !== null
export const supabase: SupabaseClient | null = client
