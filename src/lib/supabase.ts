import { createClient } from '@supabase/supabase-js'

// The anon key is public by design; security comes from Row Level Security + the SQL functions.
// If the variables are missing, the app simply stays in local (offline) mode.
const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined
export const supabase = url && key ? createClient(url, key) : null
