import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import type { Cloud } from './cloud'
import { LEGAL_LINKS, asLang } from './Legal'

// Sign in / Sign up / Sign out, shown above the streak card in the side bar.
// "Continue with Google / Apple" buttons appear only for the providers listed in VITE_OAUTH_PROVIDERS (e.g. "google,apple"),
// so nothing shows before they are switched on in the Supabase dashboard.
const OAUTH = (import.meta.env.VITE_OAUTH_PROVIDERS ?? '').toLowerCase().split(',').map((x: string) => x.trim()).filter((x: string) => x === 'google' || x === 'apple') as ('google' | 'apple')[]
const WITH = {
  EN: { google: 'Continue with Google', apple: 'Continue with Apple', or: 'or' },
  FR: { google: 'Continuer avec Google', apple: 'Continuer avec Apple', or: 'ou' },
  ES: { google: 'Continuar con Google', apple: 'Continuar con Apple', or: 'o' },
  AR: { google: 'المتابعة عبر Google', apple: 'المتابعة عبر Apple', or: 'أو' },
}
// Both buttons use the same e-mail link (a new e-mail simply creates the account), only the title differs.
const S = {
  EN: { signin: 'Sign in', signup: 'Sign up', signout: 'Sign out', titleIn: 'Welcome back', titleUp: 'Create your account', text: 'We email you a link. Open it and you are in, no password needed. Your progress is saved online and you join the real ranking.', email: 'Your email', send: 'Send me the link', sent: 'Check your email and open the link.', bad: 'Enter a valid email address.', close: 'Close', pass: 'Password (optional)', passHint: 'Leave it empty and we email you a sign-in link instead.', badPass: 'Wrong email or password.' },
  FR: { signin: 'Connexion', signup: 'Inscription', signout: 'Se déconnecter', titleIn: 'Bon retour', titleUp: 'Créez votre compte', text: 'Nous vous envoyons un lien par e-mail. Ouvrez-le et vous êtes connecté, sans mot de passe. Votre progression est sauvegardée en ligne et vous rejoignez le vrai classement.', email: 'Votre e-mail', send: 'Envoyer le lien', sent: 'Vérifiez votre e-mail et ouvrez le lien.', bad: 'Entrez une adresse e-mail valide.', close: 'Fermer', pass: 'Mot de passe (facultatif)', passHint: 'Laissez vide et nous vous envoyons un lien de connexion.', badPass: 'E-mail ou mot de passe incorrect.' },
  ES: { signin: 'Iniciar sesión', signup: 'Registrarse', signout: 'Cerrar sesión', titleIn: 'Bienvenido de nuevo', titleUp: 'Crea tu cuenta', text: 'Te enviamos un enlace por correo. Ábrelo y listo, sin contraseña. Tu progreso se guarda en línea y entras en la clasificación real.', email: 'Tu correo', send: 'Enviarme el enlace', sent: 'Revisa tu correo y abre el enlace.', bad: 'Introduce un correo válido.', close: 'Cerrar', pass: 'Contraseña (opcional)', passHint: 'Déjala vacía y te enviamos un enlace de acceso.', badPass: 'Correo o contraseña incorrectos.' },
  AR: { signin: 'تسجيل الدخول', signup: 'إنشاء حساب', signout: 'تسجيل الخروج', titleIn: 'أهلًا بعودتك', titleUp: 'أنشئ حسابك', text: 'نرسل لك رابطًا على بريدك. افتحه وتدخل دون كلمة مرور. يُحفظ تقدمك على الإنترنت وتدخل في الترتيب الحقيقي.', email: 'بريدك الإلكتروني', send: 'أرسل لي الرابط', sent: 'افحص بريدك وافتح الرابط.', bad: 'أدخل بريدًا إلكترونيًا صحيحًا.', close: 'إغلاق', pass: 'كلمة المرور (اختيارية)', passHint: 'اتركها فارغة لنرسل لك رابط دخول بدلًا منها.', badPass: 'البريد أو كلمة المرور غير صحيحة.' },
}

export function SidebarAuth({ cloud, lang, onOpen }: { cloud: Cloud; lang: string; onOpen?: () => void }) {
  const L = asLang(lang), s = S[L]
  const [mode, setMode] = useState<'in' | 'up' | null>(null)
  const [email, setEmail] = useState(''), [pw, setPw] = useState(''), [msg, setMsg] = useState(''), [busy, setBusy] = useState(false)
  const input = useRef<HTMLInputElement | null>(null)

  useEffect(() => { if (cloud.email) setMode(null) }, [cloud.email]) // signed in: the window closes by itself
  useEffect(() => {
    if (!mode) return
    const on = (e: KeyboardEvent) => { if (e.key === 'Escape') setMode(null) }
    window.addEventListener('keydown', on)
    input.current?.focus()
    return () => window.removeEventListener('keydown', on)
  }, [mode])

  if (!cloud.enabled) return null
  if (cloud.email) {
    return <div className="auth-row"><button className="auth-btn ghost" title={cloud.email} onClick={cloud.signOut}>{s.signout}</button></div>
  }

  const open = (m: 'in' | 'up') => { setMsg(''); setMode(m); onOpen?.() }
  const send = async () => {
    const v = email.trim()
    if (!/^\S+@\S+\.\S+$/.test(v)) { setMsg(s.bad); return }
    setBusy(true); setMsg('')
    if (mode === 'in' && pw) { const err = await cloud.signInPassword(v, pw); setMsg(err ? s.badPass : ''); if (!err) setPw('') } // success: the session arrives and the window closes
    else setMsg((await cloud.signIn(v)) ?? s.sent)
    setBusy(false)
  }
  const legal = LEGAL_LINKS[L]

  return (
    <>
      <div className="auth-row">
        <button className="auth-btn primary" onClick={() => open('in')}>{s.signin}</button>
        <button className="auth-btn ghost" onClick={() => open('up')}>{s.signup}</button>
      </div>
      {mode && createPortal(
        <div className="auth-scrim" onClick={() => setMode(null)}>
          <div className="auth-card" dir={L === 'AR' ? 'rtl' : 'ltr'} role="dialog" aria-modal="true" onClick={e => e.stopPropagation()}>
            <button className="auth-x" onClick={() => setMode(null)} aria-label={s.close}>✕</button>
            <h3>{mode === 'up' ? s.titleUp : s.titleIn}</h3>
            <p>{s.text}</p>
            {OAUTH.map(pv => <button key={pv} className="auth-oauth" disabled={busy} onClick={async () => { setBusy(true); const err = await cloud.signInOAuth(pv); if (err) { setMsg(err); setBusy(false) } }}>{WITH[L][pv]}</button>)}
            {OAUTH.length > 0 && <div className="auth-or"><span>{WITH[L].or}</span></div>}
            <input ref={input} type="email" value={email} placeholder={s.email} autoComplete="email" onChange={e => setEmail(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') send() }} />
            {mode === 'in' && <>
              <input type="password" value={pw} placeholder={s.pass} autoComplete="current-password" onChange={e => setPw(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') send() }} />
              <p className="auth-hint">{s.passHint}</p>
            </>}
            <button className="primary-button" disabled={busy} onClick={send}>{mode === 'in' && pw ? s.signin : s.send}</button>
            {msg && <p className="auth-msg">{msg}</p>}
            <p className="auth-legal">{legal.accept} <a href="#terms" onClick={() => setMode(null)}>{legal.terms}</a> · <a href="#privacy" onClick={() => setMode(null)}>{legal.privacy}</a></p>
          </div>
        </div>,
        document.body,
      )}
    </>
  )
}
