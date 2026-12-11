import { createClient } from '@supabase/supabase-js'

// Vite only inlines env variables written in the exact form import.meta.env.VITE_NAME,
// so each one is referenced directly. The key may be the publishable key or the legacy anon key.
const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? import.meta.env.VITE_SUPABASE_ANON_KEY) as string | undefined

export const supabaseUrl = url
export const supabaseKey = key
// The session is kept on the device (local storage) and renewed automatically, so a player signs in once and stays
// signed in until pressing "Sign out". The default storage key is kept so people already signed in are not logged out.
export const supabase = url && key ? createClient(url, key, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, storage: typeof window !== 'undefined' ? window.localStorage : undefined } }) : null
