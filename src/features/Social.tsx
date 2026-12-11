import { useEffect, useState } from 'react'
import { supabaseKey, supabaseUrl } from '../lib/supabase'
import type { Cloud } from './cloud'

// "Continue with ..." buttons. A provider is shown as soon as it is switched on in the Supabase dashboard
// (Authentication > Providers): the app asks the auth server which ones are enabled, so no setting or new deploy is needed here.
// VITE_OAUTH_PROVIDERS (e.g. "google,apple") can still force providers to show.
type Lang = 'EN' | 'FR' | 'ES' | 'AR'
// Only Google and Apple. id = the name Supabase uses for the provider; keys = its name in the /auth/v1/settings answer.
const LIST: { id: string; keys: string[]; name: string; dot: string }[] = [
  { id: 'google', keys: ['google'], name: 'Google', dot: '#4285f4' },
  { id: 'apple', keys: ['apple'], name: 'Apple', dot: '#8b93a7' },
]
const FORCED = ((import.meta.env.VITE_OAUTH_PROVIDERS ?? '') as string).toLowerCase().split(',').map(x => x.trim()).filter(Boolean)

let pending: Promise<string[]> | null = null
const enabled = (): Promise<string[]> => {
  if (!pending) {
    pending = (async () => {
      if (!supabaseUrl || !supabaseKey) return []
      try {
        const r = await fetch(`${supabaseUrl}/auth/v1/settings`, { headers: { apikey: supabaseKey } })
        const j = await r.json() as { external?: Record<string, boolean> }
        return LIST.filter(x => x.keys.some(k => j.external?.[k])).map(x => x.id)
      } catch { return [] }
    })()
  }
  return pending
}

// The button text follows the tab: "Sign in with ..." in Sign in, "Sign up with ..." in Sign up (the wording the brands' guidelines allow).
export const WITH = {
  EN: { in: 'Sign in with', up: 'Sign up with', or: 'or' },
  FR: { in: 'Se connecter avec', up: "S'inscrire avec", or: 'ou' },
  ES: { in: 'Iniciar sesión con', up: 'Registrarse con', or: 'o' },
  AR: { in: 'الدخول عبر', up: 'التسجيل عبر', or: 'أو' },
}

// The official logo of the provider, from public/social/<id>.svg (supplied by the brand); until the file exists, a plain letter badge is shown.
function Badge({ id, name, dot }: { id: string; name: string; dot: string }) {
  const [bad, setBad] = useState(false)
  if (bad) return <i className="auth-dot" style={{ background: dot }}>{name[0]}</i>
  return <img className="auth-logo" src={`${import.meta.env.BASE_URL ?? '/'}social/${id}.svg`} width={20} height={20} alt="" onError={() => setBad(true)} />
}

export function Social({ cloud, L, mode, busy, setBusy, onError }: { cloud: Cloud; L: Lang; mode: 'in' | 'up' | null; busy: boolean; setBusy: (b: boolean) => void; onError: (m: string) => void }) {
  const [on, setOn] = useState<string[]>(FORCED)
  useEffect(() => { let off = false; enabled().then(a => { if (!off) setOn(o => [...new Set([...o, ...a])]) }); return () => { off = true } }, [])
    const shown = LIST.filter(x => on.includes(x.id))
  if (!shown.length) return null
  return (
    <>
      <div className="auth-social">
        {shown.map(x => (
          <button key={x.id} className="auth-oauth" disabled={busy} aria-label={`${WITH[L][mode ?? 'in']} ${x.name}`}
            onClick={async () => { setBusy(true); const err = await cloud.signInOAuth(x.id); if (err) { onError(err); setBusy(false) } }}>
            <Badge id={x.id} name={x.name} dot={x.dot} /><span>{WITH[L][mode ?? 'in']} {x.name}</span>
          </button>
        ))}
      </div>
      <div className="auth-or"><span>{WITH[L].or}</span></div>
    </>
  )
}
