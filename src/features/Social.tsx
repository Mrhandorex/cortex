import { useEffect, useState } from 'react'
import { supabaseKey, supabaseUrl } from '../lib/supabase'
import type { Cloud } from './cloud'

// "Continue with ..." buttons. A provider is shown as soon as it is switched on in the Supabase dashboard
// (Authentication > Providers): the app asks the auth server which ones are enabled, so no setting or new deploy is needed here.
// VITE_OAUTH_PROVIDERS (e.g. "google,apple") can still force providers to show.
type Lang = 'EN' | 'FR' | 'ES' | 'AR'
// id = the name Supabase uses for the provider; key = its name in the /auth/v1/settings answer.
const LIST: { id: string; keys: string[]; name: string; dot: string }[] = [
  { id: 'google', keys: ['google'], name: 'Google', dot: '#4285f4' },
  { id: 'facebook', keys: ['facebook'], name: 'Facebook', dot: '#1877f2' },
  { id: 'apple', keys: ['apple'], name: 'Apple', dot: '#8b93a7' },
  { id: 'discord', keys: ['discord'], name: 'Discord', dot: '#5865f2' },
  { id: 'github', keys: ['github'], name: 'GitHub', dot: '#6e7681' },
  { id: 'x', keys: ['x'], name: 'X', dot: '#8b93a7' },
  { id: 'twitter', keys: ['twitter'], name: 'X', dot: '#8b93a7' },
  { id: 'azure', keys: ['azure'], name: 'Microsoft', dot: '#00a4ef' },
  { id: 'linkedin_oidc', keys: ['linkedin_oidc', 'linkedin'], name: 'LinkedIn', dot: '#0a66c2' },
  { id: 'twitch', keys: ['twitch'], name: 'Twitch', dot: '#9146ff' },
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

export const WITH = {
  EN: { cont: 'Continue with', or: 'or' },
  FR: { cont: 'Continuer avec', or: 'ou' },
  ES: { cont: 'Continuar con', or: 'o' },
  AR: { cont: 'المتابعة عبر', or: 'أو' },
}

export function Social({ cloud, L, busy, setBusy, onError }: { cloud: Cloud; L: Lang; busy: boolean; setBusy: (b: boolean) => void; onError: (m: string) => void }) {
  const [on, setOn] = useState<string[]>(FORCED)
  useEffect(() => { let off = false; enabled().then(a => { if (!off) setOn(o => [...new Set([...o, ...a])]) }); return () => { off = true } }, [])
  // The two names of X (new and legacy) are one button.
  const shown = LIST.filter(x => on.includes(x.id) && !(x.id === 'twitter' && on.includes('x')))
  if (!shown.length) return null
  return (
    <>
      <p className="auth-cont">{WITH[L].cont}</p>
      <div className="auth-social">
        {shown.map(x => (
          <button key={x.id} className="auth-oauth" disabled={busy} aria-label={`${WITH[L].cont} ${x.name}`}
            onClick={async () => { setBusy(true); const err = await cloud.signInOAuth(x.id); if (err) { onError(err); setBusy(false) } }}>
            <i className="auth-dot" style={{ background: x.dot }}>{x.name[0]}</i><span>{x.name}</span>
          </button>
        ))}
      </div>
      <div className="auth-or"><span>{WITH[L].or}</span></div>
    </>
  )
}
