import { useEffect, useRef, useState } from 'react'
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

// Apple's own button: Apple's script (appleid.auth.js, Apple's documented way to show the button on the web) draws the official
// "Sign in / Sign up with Apple" button. Only the drawing is used: a click is caught here and goes through Supabase, like the other providers.
// If the script is blocked or draws nothing, the plain button below is shown instead.
const APPLE_LOCALE: Record<Lang, string> = { EN: 'en_US', FR: 'fr_FR', ES: 'es_ES', AR: 'en_US' }
let appleScript: Promise<boolean> | null = null
const loadApple = (locale: string) => (appleScript ??= new Promise<boolean>(res => {
  const el = document.createElement('script')
  el.src = `https://appleid.cdn-apple.com/appleauth/static/jsapi/appleid/1/${locale}/appleid.auth.js`
  el.async = true; el.onload = () => res(true); el.onerror = () => res(false)
  document.head.appendChild(el)
}))

function AppleOfficial({ L, mode, busy, onGo, onShown }: { L: Lang; mode: 'in' | 'up' | null; busy: boolean; onGo: () => void; onShown: (v: boolean) => void }) {
  const box = useRef<HTMLDivElement | null>(null)
  const [shown, setShown] = useState(false)
  useEffect(() => {
    let off = false
    let stop = () => undefined as void
    setShown(false); onShown(false)
    loadApple(APPLE_LOCALE[L]).then(ok => {
      const el = box.current
      if (!ok || off || !el) return
      const check = () => { if (!off && el.querySelector('svg, img, canvas')) { setShown(true); onShown(true) } }
      const mo = new MutationObserver(check); mo.observe(el, { childList: true, subtree: true })
      const t = window.setTimeout(() => mo.disconnect(), 6000)
      stop = () => { mo.disconnect(); window.clearTimeout(t) }
      try { (window as unknown as { AppleID?: { auth?: { renderButton?: () => void } } }).AppleID?.auth?.renderButton?.() } catch { /* the plain button stays */ }
      check()
    })
    return () => { off = true; stop() }
  }, [L, mode]) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div ref={box} className={'auth-apple' + (shown ? '' : ' auth-apple-off')} style={busy ? { pointerEvents: 'none', opacity: 0.6 } : undefined}
      onClickCapture={e => { e.preventDefault(); e.stopPropagation(); onGo() }}>
      <div key={mode ?? 'in'} id="appleid-signin" data-mode="center-align" data-type={mode === 'up' ? 'sign-up' : 'sign-in'}
        data-color="white" data-border="true" data-border-radius="10" data-width="100%" data-height="42" />
    </div>
  )
}

export function Social({ cloud, L, mode, busy, setBusy, onError }: { cloud: Cloud; L: Lang; mode: 'in' | 'up' | null; busy: boolean; setBusy: (b: boolean) => void; onError: (m: string) => void }) {
  const [on, setOn] = useState<string[]>(FORCED)
  const [appleShown, setAppleShown] = useState(false)
  useEffect(() => { let off = false; enabled().then(a => { if (!off) setOn(o => [...new Set([...o, ...a])]) }); return () => { off = true } }, [])
    const shown = LIST.filter(x => on.includes(x.id))
  if (!shown.length) return null
  return (
    <>
      <div className="auth-social">
        {shown.map(x => {
          const go = async () => { setBusy(true); const err = await cloud.signInOAuth(x.id); if (err) { onError(err); setBusy(false) } }
          return (
            <div key={x.id} style={{ display: 'contents' }}>
              {x.id === 'apple' && <AppleOfficial L={L} mode={mode} busy={busy} onGo={go} onShown={setAppleShown} />}
              {!(x.id === 'apple' && appleShown) && (
                <button className="auth-oauth" disabled={busy} aria-label={`${WITH[L][mode ?? 'in']} ${x.name}`} onClick={go}>
                  <Badge id={x.id} name={x.name} dot={x.dot} /><span>{WITH[L][mode ?? 'in']} {x.name}</span>
                </button>
              )}
            </div>
          )
        })}
      </div>
      <div className="auth-or"><span>{WITH[L].or}</span></div>
    </>
  )
}
