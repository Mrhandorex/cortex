import { useEffect, useState } from 'react'
import { AuthBox, type BoardRow, type Cloud } from './cloud'
import './features.css'

export type Save = {
  coins: number; xp: number; played: number
  best: Record<string, number>; owned: string[]
  avatar: string; frame: string; daily: { date: string; score: number }
}
export type Ctx = {
  save: Save; setSave: (f: (s: Save) => Save) => void
  t: (k: string) => string; lang: string
  notify: (m: string) => void; open: (id: string) => void; cloud: Cloud
}

const KEY = 'mindora-save-v1'
export const EMPTY: Save = { coins: 120, xp: 0, played: 0, best: {}, owned: [], avatar: '', frame: '', daily: { date: '', score: 0 } }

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
  best: { ...s.best, [id]: Math.max(s.best[id] ?? 0, score) },
  daily: id === todayGame().id ? { date: dayKey(), score: Math.max(s.daily.date === dayKey() ? s.daily.score : 0, score) } : s.daily,
})

const X: Record<string, Record<string, string>> = {
  EN: { signin: 'Sign in', send: 'Send sign-in link', sent: 'Check your email and open the link.', signout: 'Sign out', as: 'Signed in as', email: 'Your email', cloud: 'Sign in to save your progress online and join the real ranking.', buy: 'Buy', equip: 'Equip', on: 'Equipped', level: 'Level', played: 'Games played', ach: 'Achievements', daily: 'Daily challenge', you: 'You', play: 'Play', demo: 'Demo ranking. The real global ranking arrives with online accounts.', poor: 'Not enough MIND Coins', best: 'Best', avatars: 'Avatars', frames: 'Frames', reset: 'Reset progress' },
  FR: { signin: 'Connexion', send: 'Envoyer le lien de connexion', sent: 'Vérifiez votre e-mail et ouvrez le lien.', signout: 'Se déconnecter', as: 'Connecté :', email: 'Votre e-mail', cloud: 'Connectez-vous pour sauvegarder votre progression en ligne et rejoindre le vrai classement.', buy: 'Acheter', equip: 'Équiper', on: 'Équipé', level: 'Niveau', played: 'Parties jouées', ach: 'Succès', daily: 'Défi du jour', you: 'Vous', play: 'Jouer', demo: 'Classement de démonstration. Le vrai classement mondial arrivera avec les comptes en ligne.', poor: 'Pas assez de MIND Coins', best: 'Meilleur', avatars: 'Avatars', frames: 'Cadres', reset: 'Réinitialiser la progression' },
  ES: { signin: 'Iniciar sesión', send: 'Enviar enlace de acceso', sent: 'Revisa tu correo y abre el enlace.', signout: 'Cerrar sesión', as: 'Sesión iniciada:', email: 'Tu correo', cloud: 'Inicia sesión para guardar tu progreso en línea y entrar en la clasificación real.', buy: 'Comprar', equip: 'Equipar', on: 'Equipado', level: 'Nivel', played: 'Partidas jugadas', ach: 'Logros', daily: 'Desafío diario', you: 'Tú', play: 'Jugar', demo: 'Clasificación de demostración. La clasificación mundial real llegará con las cuentas en línea.', poor: 'MIND Coins insuficientes', best: 'Mejor', avatars: 'Avatares', frames: 'Marcos', reset: 'Reiniciar progreso' },
  AR: { signin: 'تسجيل الدخول', send: 'أرسل رابط الدخول', sent: 'افحص بريدك وافتح الرابط.', signout: 'تسجيل الخروج', as: 'الحساب:', email: 'بريدك الإلكتروني', cloud: 'سجّل الدخول لحفظ تقدمك على الإنترنت والدخول في الترتيب الحقيقي.', buy: 'اشترِ', equip: 'استخدم', on: 'مُفعّل', level: 'المستوى', played: 'الألعاب الملعوبة', ach: 'الإنجازات', daily: 'تحدي اليوم', you: 'أنت', play: 'العب', demo: 'ترتيب تجريبي. سيظهر الترتيب العالمي الحقيقي عند تفعيل الحسابات عبر الإنترنت.', poor: 'عملات مايند غير كافية', best: 'الأفضل', avatars: 'الصور الرمزية', frames: 'الإطارات', reset: 'إعادة ضبط التقدم' },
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
                <div className={`game-art ${g.art}`}><span className="abstract-icon">{g.icon}</span></div>
                <div className="game-info">
                  <div><span className="game-tag">{g.tag}</span><h3>{g.name}</h3><p>{g.id === 'connect' ? g.desc : `${x.best}: ${save.best[g.id] ?? 0}`}</p></div>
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

const AVATARS = ['🦊', '🐙', '🚀', '🧠', '🐉', '🦉']
const FRAMES = ['#35d6e8', '#a78bfa', '#f5b94c', '#48d6a0']

export function StorePage({ save, setSave, notify, t, lang, cloud }: Ctx) {
  const x = X[lang] ?? X.EN
  const choose = async (kind: 'avatar' | 'frame', v: string, price: number) => {
    if (cloud.email) {
      const err = await cloud.choose(kind, v)
      if (err) notify(err === 'not enough coins' ? x.poor : err)
      return
    }
    const has = save.owned.includes(kind + v)
    if (!has && save.coins < price) return notify(x.poor)
    setSave(s => ({
      ...s, coins: has ? s.coins : s.coins - price,
      owned: has ? s.owned : [...s.owned, kind + v],
      ...(kind === 'avatar' ? { avatar: v } : { frame: v }),
    }))
  }
  const card = (kind: 'avatar' | 'frame', v: string, price: number) => {
    const on = save[kind] === v, has = save.owned.includes(kind + v)
    return (
      <div key={kind + v} className="sx-item">
        <div className="sx-orb" style={kind === 'frame' ? { borderColor: v } : undefined}>{kind === 'avatar' ? v : ''}</div>
        <button className={on ? 'ghost-button' : 'secondary-button'} disabled={on} onClick={() => choose(kind, v, price)}>
          {on ? x.on : has ? x.equip : `${x.buy} · ${price} ✦`}
        </button>
      </div>
    )
  }
  return (
    <>
      <Head eyebrow={`${save.coins} ✦`} title={t('store')} />
      <div className="eyebrow">{x.avatars}</div>
      <div className="sx-grid">{AVATARS.map(v => card('avatar', v, 50))}</div>
      <div className="eyebrow">{x.frames}</div>
      <div className="sx-grid">{FRAMES.map(v => card('frame', v, 80))}</div>
    </>
  )
}

export function ProfilePage({ save, setSave, t, lang, cloud }: Ctx) {
  const x = X[lang] ?? X.EN
  const lvl = 1 + Math.floor(save.xp / 100), total = Object.values(save.best).reduce((a, b) => a + b, 0)
  const ach: [string, boolean][] = [
    ['First game', save.played >= 1], ['Warm-up · 5 games', save.played >= 5], ['Collector', save.owned.length >= 2],
    ['Brain 500', save.xp >= 500], ['Rich · 300 ✦', save.coins >= 300], ['All-rounder', DAILY.every(g => (save.best[g.id] ?? 0) > 0)],
  ]
  return (
    <>
      <Head eyebrow={t('progress').toUpperCase()} title={t('profile')} />
      <AuthBox cloud={cloud} x={x} />
      <div className="sx-profile">
        <div className="sx-orb" style={{ borderColor: save.frame || undefined, width: 72, height: 72 }}>{save.avatar || 'M'}</div>
        <div style={{ flex: 1 }}>
          <strong>{x.level} {lvl}</strong>
          <div className="progress-track" style={{ marginTop: 8 }}><span style={{ width: `${save.xp % 100}%` }} /></div>
        </div>
      </div>
      <section className="stats-grid">
        <div className="stat-card"><div><small>{x.played.toUpperCase()}</small><strong>{save.played}</strong></div></div>
        <div className="stat-card"><div><small>{t('coins')}</small><strong>{save.coins}</strong></div></div>
        <div className="stat-card"><div><small>{x.best.toUpperCase()}</small><strong>{total}</strong></div></div>
      </section>
      <div className="eyebrow">{x.ach}</div>
      <div className="sx-chips">{ach.map(([n, d]) => <span key={n} className={'sx-chip' + (d ? ' done' : '')}>{d ? '✓ ' : ''}{n}</span>)}</div>
      {!cloud.email && <p className="sx-note"><button className="text-button" onClick={() => { if (window.confirm(x.reset + '?')) setSave(() => EMPTY) }}>{x.reset}</button></p>}
    </>
  )
}
