import { useEffect, useRef, useState } from 'react'
import type { Cloud } from './cloud'
import { asLang } from './legalMeta'
import { Coin } from './Coin'

// Invite a friend: the link carries the player's code; a new account opened through it gets 1 Gold coin and so does the inviter.
// Everything that matters (new account only, one reward per friend, the coins) is checked on the server: supabase/referrals.sql.

const REF_KEY = 'cortex-ref', DONE_KEY = 'cortex-ref-done'

const T = {
  EN: { title: 'Share CORTEX', desc: 'Invite a friend: when they join, you both get 1 Gold coin.', signin: 'Sign in first, so your Gold coin is credited to you.', btn: 'Share', msg: 'Come and play CORTEX with me: we both get 1 Gold coin!', copied: 'Link copied.', gift: 'Welcome gift: +1 Gold coin from your friend!' },
  FR: { title: 'Partager CORTEX', desc: 'Invitez un ami : quand il s’inscrit, vous recevez tous les deux 1 pièce d’Or.', signin: 'Connectez-vous d’abord, pour que votre pièce d’Or vous soit créditée.', btn: 'Partager', msg: 'Viens jouer à CORTEX avec moi : on gagne tous les deux 1 pièce d’Or !', copied: 'Lien copié.', gift: 'Cadeau de bienvenue : +1 pièce d’Or de la part de votre ami !' },
  ES: { title: 'Comparte CORTEX', desc: 'Invita a un amigo: cuando se una, los dos recibís 1 moneda de Oro.', signin: 'Inicia sesión primero, para que tu moneda de Oro se acredite en tu cuenta.', btn: 'Compartir', msg: 'Ven a jugar a CORTEX conmigo: ¡los dos ganamos 1 moneda de Oro!', copied: 'Enlace copiado.', gift: 'Regalo de bienvenida: ¡+1 moneda de Oro de tu amigo!' },
  AR: { title: 'شارك CORTEX', desc: 'ادعُ صديقًا: عندما ينضم يحصل كلاكما على عملة ذهب واحدة.', signin: 'سجّل الدخول أولًا حتى تُضاف عملة الذهب إلى حسابك.', btn: 'مشاركة', msg: 'تعال والعب CORTEX معي: نحصل كلانا على عملة ذهب واحدة!', copied: 'تم نسخ الرابط.', gift: 'هدية ترحيب: +1 عملة ذهب من صديقك!' },
}

// Call once when the app opens: remember the code from a link like /?ref=CODE and tidy the address bar.
export function captureRef() {
  try {
    const u = new URL(location.href), r = u.searchParams.get('ref')
    if (!r) return
    if (/^[A-Za-z0-9]{6,12}$/.test(r)) localStorage.setItem(REF_KEY, r.toUpperCase())
    u.searchParams.delete('ref')
    history.replaceState(null, '', u.pathname + u.search + u.hash)
  } catch { /* storage or URL unavailable */ }
}

// Once signed in on an account that arrived through a friend's link, ask the server for the reward (it decides if it is valid).
export function useReferralClaim(cloud: Cloud, lang: string, notify: (m: string) => void) {
  const tried = useRef('')
  const s = T[asLang(lang)]
  useEffect(() => {
    const uid = cloud.uid
    if (!cloud.enabled || !uid || tried.current === uid) return
    let code = ''
    try { code = localStorage.getItem(REF_KEY) || '' } catch { /* none */ }
    code = code || cloud.meta.ref || ''
    if (!code) return
    try { if (localStorage.getItem(DONE_KEY) === uid) return } catch { /* none */ }
    tried.current = uid
    cloud.claimReferral(code).then(err => {
      if (err && /fetch|network|failed|timeout/i.test(err)) { tried.current = ''; return } // offline: try again next time
      try { localStorage.setItem(DONE_KEY, uid); localStorage.removeItem(REF_KEY) } catch { /* none */ }
      if (!err) notify(s.gift) // otherwise silently ignored: existing account, used link, unknown code...
    })
  }, [cloud.uid]) // eslint-disable-line react-hooks/exhaustive-deps
}

export function ShareCard({ cloud, lang, notify }: { cloud: Cloud; lang: string; notify: (m: string) => void }) {
  const s = T[asLang(lang)]
  const [code, setCode] = useState<string | null>(null)
  useEffect(() => {
    setCode(null)
    if (cloud.enabled && cloud.uid) cloud.refCode().then(setCode) // ready before the tap: phones only open the share sheet right after a tap
  }, [cloud.uid]) // eslint-disable-line react-hooks/exhaustive-deps
  const share = async () => {
    let c = code
    if (!c && cloud.enabled && cloud.uid) { c = await cloud.refCode(); setCode(c) }
    const url = location.origin + (c ? `/?ref=${c}` : '')
    try { if (navigator.share) { await navigator.share({ title: 'CORTEX', text: s.msg, url }); return } } catch (e) { if ((e as Error).name === 'AbortError') return }
    try { await navigator.clipboard.writeText(`${s.msg} ${url}`); notify(s.copied) } catch { notify(url) }
  }
  return (
    <section className="st-card st-line share-card">
      <div className="share-ico"><Coin tier="gold" size={40} /></div>
      <div className="share-copy">
        <h3>{s.title}</h3>
        <p className="st-note">{s.desc}</p>
        {cloud.enabled && !cloud.email && <p className="st-note share-hint">{s.signin}</p>}
      </div>
      <button className="primary-button" onClick={share}>{s.btn}</button>
    </section>
  )
}
