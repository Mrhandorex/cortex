import { useEffect, useRef, useState } from 'react'
import { Camera } from 'lucide-react'
import { blobToDataUrl, squarePhoto } from './photo'
import { Avatar, FRAMES, GOD_AVATARS, STARTER, ZODIAC_AVATARS } from './Avatar'
import { GameCover } from './GameCover'
import { AuthBox, type BoardRow, type Cloud } from './cloud'
import { ACHIEVEMENTS, type Stats } from './achievements'
import { LEGAL_LINKS, asLang } from './Legal'
import './features.css'

export type Save = {
  coins: number; xp: number; played: number
  best: Record<string, number>; owned: string[]
  avatar: string; frame: string; daily: { date: string; score: number }
  days: number; lastDay: string // number of different days with at least one finished game
}
export type Ctx = {
  save: Save; setSave: (f: (s: Save) => Save) => void
  t: (k: string) => string; lang: string
  notify: (m: string) => void; open: (id: string) => void; cloud: Cloud
}

const KEY = 'mindora-save-v1'
export const EMPTY: Save = { coins: 120, xp: 0, played: 0, best: {}, owned: [], avatar: '', frame: '', daily: { date: '', score: 0 }, days: 0, lastDay: '' }

export function useSave(): [Save, Ctx['setSave']] {
  const [s, set] = useState<Save>(() => {
    try { return { ...EMPTY, ...JSON.parse(localStorage.getItem(KEY) || '{}') } } catch { return EMPTY }
  })
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(s)) } catch { /* storage unavailable */ } }, [s])
  return [s, f => set(f)]
}

export const META = [
  { id: 'connect', name: 'Connect Logic', desc: 'Link matching colors', tag: 'LOGIC', icon: '◉', art: 'connect-art' },
  { id: 'odd-one-out', name: 'Odd One Out', desc: 'Spot the difference', tag: 'VISUAL', icon: '◈', art: 'visual-art' },
  { id: 'pattern-master', name: 'Pattern Master', desc: 'Find the hidden rule', tag: 'PATTERN', icon: '⌁', art: 'pattern-art' },
  { id: 'memory-flash', name: 'Memory Flash', desc: 'Remember the sequence', tag: 'MEMORY', icon: '▦', art: 'memory-art' },
  { id: 'matchstick', name: 'Matchstick', desc: 'Move. Think. Solve.', tag: 'LOGIC', icon: '╱', art: 'match-art' },
]
const DAILY = META.slice(1)
export const dayKey = () => new Date().toISOString().slice(0, 10)
export const todayGame = () => DAILY[Math.floor(Date.now() / 864e5) % DAILY.length]

export const applyResult = (s: Save, id: string, score: number, coins: number): Save => ({
  ...s, coins: s.coins + coins, xp: s.xp + score, played: s.played + 1,
  days: s.lastDay === dayKey() ? s.days : s.days + 1, lastDay: dayKey(),
  best: { ...s.best, [id]: Math.max(s.best[id] ?? 0, score) },
  daily: id === todayGame().id ? { date: dayKey(), score: Math.max(s.daily.date === dayKey() ? s.daily.score : 0, score) } : s.daily,
})

const X: Record<string, Record<string, string>> = {
  EN: { photo: 'Upload my photo', photoHelp: 'Use your own picture as your profile image. It is cropped to a small square and shown on your profile.', photoOk: 'Profile photo updated', photoBad: 'Could not use this picture. Try a JPG or PNG under 12 MB.', signin: 'Sign in', send: 'Send sign-in link', sent: 'Check your email and open the link.', signout: 'Sign out', as: 'Signed in as', email: 'Your email', cloud: 'Sign in to save your progress online and join the real ranking.', buy: 'Buy', equip: 'Equip', on: 'Equipped', level: 'Level', played: 'Games played', ach: 'Achievements', daily: 'Daily challenge', you: 'You', play: 'Play', demo: 'Demo ranking. The real global ranking arrives with online accounts.', poor: 'Not enough MIND Coins', best: 'Best', allAvatars: 'Avatars', free: 'Free', avatars: 'Zodiac signs', gods: 'Gods of Egypt', frames: 'Frames', achFrames: 'Achievement frames · free', zodiacFrames: 'Zodiac frames', achHelp: 'Each achievement unlocks a free frame in the Store.', reset: 'Reset progress' },
  FR: { photo: 'Importer ma photo', photoHelp: 'Utilisez votre propre image comme photo de profil. Elle est recadrée en petit carré et affichée sur votre profil.', photoOk: 'Photo de profil mise à jour', photoBad: 'Impossible d’utiliser cette image. Essayez un JPG ou PNG de moins de 12 Mo.', signin: 'Connexion', send: 'Envoyer le lien de connexion', sent: 'Vérifiez votre e-mail et ouvrez le lien.', signout: 'Se déconnecter', as: 'Connecté :', email: 'Votre e-mail', cloud: 'Connectez-vous pour sauvegarder votre progression en ligne et rejoindre le vrai classement.', buy: 'Acheter', equip: 'Équiper', on: 'Équipé', level: 'Niveau', played: 'Parties jouées', ach: 'Succès', daily: 'Défi du jour', you: 'Vous', play: 'Jouer', demo: 'Classement de démonstration. Le vrai classement mondial arrivera avec les comptes en ligne.', poor: 'Pas assez de MIND Coins', best: 'Meilleur', allAvatars: 'Avatars', free: 'Gratuit', avatars: 'Signes du zodiaque', gods: 'Dieux d’Égypte', frames: 'Cadres', achFrames: 'Cadres de succès · gratuits', zodiacFrames: 'Cadres du zodiaque', achHelp: 'Chaque succès débloque un cadre gratuit dans la Boutique.', reset: 'Réinitialiser la progression' },
  ES: { photo: 'Subir mi foto', photoHelp: 'Usa tu propia imagen como foto de perfil. Se recorta en un pequeño cuadrado y se muestra en tu perfil.', photoOk: 'Foto de perfil actualizada', photoBad: 'No se pudo usar esta imagen. Prueba con un JPG o PNG de menos de 12 MB.', signin: 'Iniciar sesión', send: 'Enviar enlace de acceso', sent: 'Revisa tu correo y abre el enlace.', signout: 'Cerrar sesión', as: 'Sesión iniciada:', email: 'Tu correo', cloud: 'Inicia sesión para guardar tu progreso en línea y entrar en la clasificación real.', buy: 'Comprar', equip: 'Equipar', on: 'Equipado', level: 'Nivel', played: 'Partidas jugadas', ach: 'Logros', daily: 'Desafío diario', you: 'Tú', play: 'Jugar', demo: 'Clasificación de demostración. La clasificación mundial real llegará con las cuentas en línea.', poor: 'MIND Coins insuficientes', best: 'Mejor', allAvatars: 'Avatares', free: 'Gratis', avatars: 'Signos del zodiaco', gods: 'Dioses de Egipto', frames: 'Marcos', achFrames: 'Marcos de logros · gratis', zodiacFrames: 'Marcos del zodiaco', achHelp: 'Cada logro desbloquea un marco gratis en la Tienda.', reset: 'Reiniciar progreso' },
  AR: { photo: 'ارفع صورتي', photoHelp: 'استعمل صورتك الخاصة كصورة للملف الشخصي. تُقصّ على شكل مربع صغير وتظهر في ملفك الشخصي.', photoOk: 'تم تحديث صورة الملف الشخصي', photoBad: 'تعذّر استعمال هذه الصورة. جرّب JPG أو PNG أقل من 12 ميغابايت.', signin: 'تسجيل الدخول', send: 'أرسل رابط الدخول', sent: 'افحص بريدك وافتح الرابط.', signout: 'تسجيل الخروج', as: 'الحساب:', email: 'بريدك الإلكتروني', cloud: 'سجّل الدخول لحفظ تقدمك على الإنترنت والدخول في الترتيب الحقيقي.', buy: 'اشترِ', equip: 'استخدم', on: 'مُفعّل', level: 'المستوى', played: 'الألعاب الملعوبة', ach: 'الإنجازات', daily: 'تحدي اليوم', you: 'أنت', play: 'العب', demo: 'ترتيب تجريبي. سيظهر الترتيب العالمي الحقيقي عند تفعيل الحسابات عبر الإنترنت.', poor: 'عملات مايند غير كافية', best: 'الأفضل', allAvatars: 'الصور الرمزية', free: 'مجاني', avatars: 'الأبراج', gods: 'آلهة مصر', frames: 'الإطارات', achFrames: 'إطارات الإنجازات · مجانية', zodiacFrames: 'إطارات الأبراج', achHelp: 'كل إنجاز يفتح لك إطاراً مجانياً في المتجر.', reset: 'إعادة ضبط التقدم' },
}

function Head({ eyebrow, title }: { eyebrow: string; title: string }) {
  return <section className="section-heading"><div><div className="eyebrow">{eyebrow}</div><h2>{title}</h2></div></section>
}

export function GamesPage({ save, open, t, lang }: Ctx) {
  const x = X[lang] ?? X.EN
  return (
    <>
      <Head eyebrow={`${META.length} ${t('games').toUpperCase()}`} title={t('games')} />
      {['LOGIC', 'MEMORY', 'VISUAL', 'PATTERN'].map(tag => (
        <div key={tag}>
          <div className="eyebrow">{tag}</div>
          <div className="game-grid" style={{ marginTop: 12 }}>
            {META.filter(g => g.tag === tag).map(g => (
              <button key={g.id} className="game-card" onClick={() => open(g.id)}>
                <div className={`game-art ${g.art}`}><span className="abstract-icon">{g.icon}</span><GameCover id={g.id} /></div>
                <div className="game-info">
                  <div><span className="game-tag">{g.tag}</span><h3>{g.name}</h3><p>{`${x.best}: ${save.best[g.id] ?? 0}`}</p></div>
                  <span className="arrow-circle">›</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      ))}
    </>
  )
}

const NAMES = ['Nadia', 'Karim', 'Lucas', 'Sofía', 'Yuki', 'Omar', 'Emma', 'Diego']
const hash = (s: string) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7)

export function CompetePage({ save, open, t, lang, cloud }: Ctx) {
  const x = X[lang] ?? X.EN, g = todayGame(), day = dayKey()
  const [live, setLive] = useState<BoardRow[] | null>(null)
  useEffect(() => {
    if (cloud.email) cloud.board(g.id).then(setLive); else setLive(null)
  }, [cloud.email, g.id, save.played]) // eslint-disable-line react-hooks/exhaustive-deps
  const mine = save.daily.date === day ? save.daily.score : 0
  const demo = [
    ...NAMES.map(n => ({ n, s: 10 * Math.round((20 + (hash(n + day) % 81)) / 10), me: false })),
    { n: x.you, s: mine, me: true },
  ].sort((a, b) => b.s - a.s)
  const rows = live ? live.map(r => ({ n: r.is_me ? x.you : r.username, s: r.score, me: r.is_me })) : demo
  return (
    <>
      <Head eyebrow={x.daily.toUpperCase()} title={t('compete')} />
      <div className="sx-item" style={{ marginBottom: 20 }}>
        <div className="sx-orb">{g.icon}</div>
        <h3>{g.name}</h3>
        <button className="primary-button" onClick={() => open(g.id)}>{x.play}</button>
      </div>
      {rows.map((r, i) => <div key={r.n} className={'sx-row' + (r.me ? ' me' : '')}><b>{i + 1}</b><span>{r.n}</span><strong>{r.s}</strong></div>)}
      {!live && <p className="sx-note">{x.demo}</p>}
    </>
  )
}

export function StorePage({ save, setSave, notify, t, lang, cloud }: Ctx) {
  const x = X[lang] ?? X.EN
  const L = (['EN', 'FR', 'ES', 'AR'].includes(lang) ? lang : 'EN') as 'EN' | 'FR' | 'ES' | 'AR'
  const stats: Stats = { played: save.played, xp: save.xp, best: save.best, owned: save.owned, days: save.days }
  const choose = async (kind: 'avatar' | 'frame', v: string, price: number) => {
    if (cloud.email) {
      const err = await cloud.choose(kind, v)
      if (err) notify(err === 'not enough coins' ? x.poor : err)
      return
    }
    const has = price === 0 || save.owned.includes(kind + v)
    if (!has && save.coins < price) return notify(x.poor)
    setSave(s => ({
      ...s, coins: has ? s.coins : s.coins - price,
      owned: has ? s.owned : [...s.owned, kind + v],
      ...(kind === 'avatar' ? { avatar: v } : { frame: v }),
    }))
  }
  const card = (kind: 'avatar' | 'frame', v: string, price: number) => {
    const on = (save[kind] || (kind === 'avatar' ? STARTER.id : '')) === v, has = price === 0 || save.owned.includes(kind + v)
    return (
      <div key={kind + v} className="sx-item">
        {kind === 'frame'
          ? <Avatar size={132} frame={v} empty />
          : <Avatar size={132} avatar={v} frame={save.frame} />}
        <button className={on ? 'ghost-button' : 'secondary-button'} disabled={on} onClick={() => choose(kind, v, price)}>
          {on ? x.on : has ? (price === 0 ? `${x.equip} · ${x.free}` : x.equip) : `${x.buy} · ${price} ✦`}
        </button>
      </div>
    )
  }
  return (
    <>
      <Head eyebrow={`${save.coins} ✦`} title={t('store')} />
      <h2 className="sx-title">{x.allAvatars}</h2>
      <div className="sx-sub">{x.free}</div>
      <div className="sx-grid">{card('avatar', STARTER.id, 0)}</div>
      <div className="sx-sub">{x.avatars}</div>
      <div className="sx-grid">{ZODIAC_AVATARS.map(a => card('avatar', a.id, a.price))}</div>
      <div className="sx-sub">{x.gods}</div>
      <div className="sx-grid">{GOD_AVATARS.map(a => card('avatar', a.id, a.price))}</div>
      <h2 className="sx-title">{x.frames}</h2>
      <div className="sx-sub">{x.achFrames}</div>
      <div className="sx-grid">{ACHIEVEMENTS.map(a => {
        const ok = a.done(stats), on = save.frame === a.id
        return (
          <div key={a.id} className={'sx-item' + (ok ? '' : ' locked')}>
            <Avatar size={132} frame={a.id} empty />
            <strong className="sx-ach-name">{a.name[L]}</strong>
            <button className={on ? 'ghost-button' : 'secondary-button'} disabled={on || !ok} onClick={() => choose('frame', a.id, 0)}>
              {on ? x.on : ok ? x.equip : `🔒 ${a.req[L]}`}
            </button>
          </div>
        )
      })}</div>
      <div className="sx-sub">{x.zodiacFrames}</div>
      <div className="sx-grid">{FRAMES.map(f => card('frame', f.id, f.price))}</div>
    </>
  )
}

export function ProfilePage({ save, setSave, t, lang, cloud, notify }: Ctx) {
  const x = X[lang] ?? X.EN
  const pick = useRef<HTMLInputElement | null>(null)
  const [busy, setBusy] = useState(false)
  const upload = async (file?: File) => {
    if (!file) return
    setBusy(true)
    try {
      const jpeg = await squarePhoto(file)
      if (cloud.email) {
        const err = await cloud.photo(jpeg)
        notify(err ?? x.photoOk)
      } else {
        try { localStorage.setItem('mindora-photo', await blobToDataUrl(jpeg)) } catch { notify(x.photoBad); return }
        setSave(s => ({ ...s, avatar: 'photo:local' }))
        notify(x.photoOk)
      }
    } catch { notify(x.photoBad) } finally { setBusy(false); if (pick.current) pick.current.value = '' }
  }
  const lvl = 1 + Math.floor(save.xp / 100), total = Object.values(save.best).reduce((a, b) => a + b, 0)
  const L = (['EN', 'FR', 'ES', 'AR'].includes(lang) ? lang : 'EN') as 'EN' | 'FR' | 'ES' | 'AR'
  const stats: Stats = { played: save.played, xp: save.xp, best: save.best, owned: save.owned, days: save.days }
  return (
    <>
      <Head eyebrow={t('progress').toUpperCase()} title={t('profile')} />
      <AuthBox cloud={cloud} x={x} />
      {cloud.enabled && !cloud.email && <p className="sx-note">{LEGAL_LINKS[asLang(lang)].accept} <a href="#terms">{LEGAL_LINKS[asLang(lang)].terms}</a> · <a href="#privacy">{LEGAL_LINKS[asLang(lang)].privacy}</a></p>}
      <div className="sx-profile">
        <Avatar size={150} avatar={save.avatar} frame={save.frame} />
        <div style={{ flex: 1 }}>
          <strong>{x.level} {lvl}</strong>
          <div className="progress-track" style={{ marginTop: 8 }}><span style={{ width: `${save.xp % 100}%` }} /></div>
        </div>
      </div>
      <div className="sx-photo">
        <p>{x.photoHelp}</p>
        <input ref={pick} type="file" accept="image/*" onChange={e => upload(e.target.files?.[0])} />
        <button className="secondary-button" disabled={busy} onClick={() => pick.current?.click()}><Camera size={16} />{x.photo}</button>
      </div>
      <section className="stats-grid">
        <div className="stat-card"><div><small>{x.played.toUpperCase()}</small><strong>{save.played}</strong></div></div>
        <div className="stat-card"><div><small>{t('coins')}</small><strong>{save.coins}</strong></div></div>
        <div className="stat-card"><div><small>{x.best.toUpperCase()}</small><strong>{total}</strong></div></div>
      </section>
      <div className="eyebrow">{x.ach}</div>
      <p className="sx-note">{x.achHelp}</p>
      <div className="sx-chips">{ACHIEVEMENTS.map(a => {
        const d = a.done(stats)
        return <span key={a.id} title={a.req[L]} className={'sx-chip' + (d ? ' done' : '')}>{d ? '✓ ' : '🔒 '}{a.name[L]}{!d && <small> · {a.req[L]}</small>}</span>
      })}</div>
      {!cloud.email && <p className="sx-note"><button className="text-button" onClick={() => { if (window.confirm(x.reset + '?')) setSave(() => EMPTY) }}>{x.reset}</button></p>}
    </>
  )
}
