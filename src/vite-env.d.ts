/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Sign-in providers switched on in Supabase, comma separated: "google", "apple" or "google,apple". */
  readonly VITE_OAUTH_PROVIDERS?: string
}
