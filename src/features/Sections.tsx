import { useEffect, useRef, useState, type ReactNode } from 'react'
import { blobToDataUrl, squarePhoto } from './photo'
import { Avatar, FRAMES, GOD_AVATARS, ZODIAC_AVATARS, avatarName } from './Avatar'
import { CoinAmount } from './Coin'
import { ItemSheet } from './ItemSheet'
import { GameCover } from './GameCover'
import { FavStar, flipFav } from './FavStar'
import type { BoardRow, Cloud } from './cloud'
import { readSince } from './activity'
import { feedback } from './prefs'
import { detectRegion, flagOf, readInfo, regionName } from './info'
import './features.css'

export type Save = {
  coins: number; xp: number; played: number
  best: Record<string, number>; owned: string[]
  avatar: string; frame: string; daily: { date: string; score: number }
  days: number; lastDay: string // number of different days with at least one finished game
  streak: number; bestStreak: number // consecutive days with at least one finished game
  favs: string[]; time: Record<string, number> // favourite games, seconds spent in each game (this device)
  progress?: Record<string, number> // levels cleared in games that have levels (also kept on the account)
}
export type Ctx = {
  save: Save; setSave: (f: (s: Save) => Save) => void
  t: (k: string) => string; lang: string; setLang: (l: string) => void
  notify: (m: string) => void; open: (id: string) => void; go: (tab: string) => void; cloud: Cloud
}

const KEY = 'cortex-save-v1'
export const EMPTY: Save = { coins: 120, xp: 0, played: 0, best: {}, owned: [], avatar: '', frame: '', daily: { date: '', score: 0 }, days: 0, lastDay: '', streak: 0, bestStreak: 0, favs: [], time: {} }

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
  { id: 'water-pour', name: 'Water Pour', desc: 'Sort the colours', tag: 'LOGIC', icon: '◍', art: 'water-art' },
  { id: 'riddle-lab', name: 'Riddle Lab', desc: '30 levels of riddles', tag: 'LOGIC', icon: '?', art: 'riddle-art' },
  { id: 'mini-sudoku', name: 'Mini Sudoku', desc: 'Fill the grid, 4x4 and 6x6', tag: 'LOGIC', icon: '⊞', art: 'sudoku-art' },
  { id: 'cube-net', name: 'Cube Fold', desc: 'Fold the net in your mind', tag: 'SPATIAL', icon: '⬡', art: 'cube-art' },
  { id: 'drop-four', name: 'Drop Four', desc: 'Line up four, vs computer or friend', tag: 'VERSUS', icon: '●', art: 'drop-art' },
  { id: 'dots-boxes', name: 'Dots & Boxes', desc: 'Close boxes, online or 2 to 4 players', tag: 'VERSUS', icon: '▦', art: 'dots-art' },
  { id: 'memory-duel', name: 'Memory Duel', desc: 'Match pairs, online or 2 to 4 players', tag: 'VERSUS', icon: '◈', art: 'duel-art' },
]
const DAILY = META.slice(1)
export const dayKey = () => new Date().toISOString().slice(0, 10)
const yesterdayKey = () => new Date(Date.now() - 864e5).toISOString().slice(0, 10)

// Daily streak: days in a row with at least one finished game (UTC days, same as the server).
// Bonus MIND coins the first time a streak reaches these lengths on a new day.
export const STREAK_BONUS: Record<number, number> = { 3: 20, 7: 50, 14: 100, 30: 200 }
export const nextStreak = (s: Save) => (s.lastDay === dayKey() ? s.streak : s.lastDay === yesterdayKey() ? s.streak + 1 : 1)
export const liveStreak = (s: Save) => (s.lastDay === dayKey() || s.lastDay === yesterdayKey() ? s.streak : 0)
export const streakBonus = (s: Save) => (s.lastDay === dayKey() ? 0 : STREAK_BONUS[nextStreak(s)] ?? 0)

// Games that can be played against another person online (the pool of the online daily challenge). Add an id here when a game gets online play.
export const ONLINE_GAMES = ['drop-four', 'dots-boxes', 'memory-duel']
// Two daily challenges, picked by the day (UTC, the same for everyone): one solo game and one online game.
// A game is never picked two days in a row when the pool has a choice.
const dayHash = (s: string) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7)
const pickFor = (pool: typeof META, key: string, day: Date) => {
  const at = (d: Date) => (Math.imul(dayHash(key + d.toISOString().slice(0, 10)), 2654435761) >>> 8) % pool.length
  const prev = at(new Date(day.getTime() - 864e5)), now = at(day)
  return pool[pool.length > 1 && now === prev ? (now + 1) % pool.length : now]
}
const SOLO_POOL = DAILY.filter(m => m.tag !== 'VERSUS')
const ONLINE_POOL = META.filter(m => ONLINE_GAMES.includes(m.id))
export const todaySolo = (day = new Date()) => pickFor(SOLO_POOL, 'solo', day)
export const todayOnline = (day = new Date()) => pickFor(ONLINE_POOL, 'online', day)
export const todayGame = todaySolo

export const applyResult = (s: Save, id: string, score: number, coins: number): Save => ({
  ...s, coins: s.coins + coins + streakBonus(s), xp: s.xp + score, played: s.played + 1,
  days: s.lastDay === dayKey() ? s.days : s.days + 1, lastDay: dayKey(),
  streak: nextStreak(s), bestStreak: Math.max(s.bestStreak ?? 0, nextStreak(s)),
  best: { ...s.best, [id]: Math.max(s.best[id] ?? 0, score) },
  daily: id === todayGame().id ? { date: dayKey(), score: Math.max(s.daily.date === dayKey() ? s.daily.score : 0, score) } : s.daily,
})

const X: Record<string, Record<string, string>> = {
  EN: { score: 'Score', photo: 'Upload my photo', since: 'Member since', streakNow: 'Current streak', streakBest: 'Best streak', daysPlayed: 'Days played', photoOk: 'Profile photo updated', photoBad: 'Could not use this picture. Try a JPG or PNG under 12 MB.', buy: 'Buy', equip: 'Equip', on: 'Equipped', played: 'Games played', daily: 'Daily challenge', you: 'You', play: 'Play', demo: 'Demo ranking. The real global ranking arrives with online accounts.', poor: 'Not enough MIND Coins', best: 'Best', allAvatars: 'Avatars', avatars: 'Mythos', gods: 'Pantheon', frames: 'Frames', zodiacFrames: 'Aura' },
  FR: { score: 'Score', photo: 'Importer ma photo', since: 'Membre depuis', streakNow: 'Série en cours', streakBest: 'Meilleure série', daysPlayed: 'Jours joués', photoOk: 'Photo de profil mise à jour', photoBad: 'Impossible d’utiliser cette image. Essayez un JPG ou PNG de moins de 12 Mo.', buy: 'Acheter', equip: 'Équiper', on: 'Équipé', played: 'Parties jouées', daily: 'Défi du jour', you: 'Vous', play: 'Jouer', demo: 'Classement de démonstration. Le vrai classement mondial arrivera avec les comptes en ligne.', poor: 'Pas assez de MIND Coins', best: 'Meilleur', allAvatars: 'Avatars', avatars: 'Mythos', gods: 'Pantheon', frames: 'Cadres', zodiacFrames: 'Aura' },
  ES: { score: 'Puntos', photo: 'Subir mi foto', since: 'Miembro desde', streakNow: 'Racha actual', streakBest: 'Mejor racha', daysPlayed: 'Días jugados', photoOk: 'Foto de perfil actualizada', photoBad: 'No se pudo usar esta imagen. Prueba con un JPG o PNG de menos de 12 MB.', buy: 'Comprar', equip: 'Equipar', on: 'Equipado', played: 'Partidas jugadas', daily: 'Desafío diario', you: 'Tú', play: 'Jugar', demo: 'Clasificación de demostración. La clasificación mundial real llegará con las cuentas en línea.', poor: 'MIND Coins insuficientes', best: 'Mejor', allAvatars: 'Avatares', avatars: 'Mythos', gods: 'Pantheon', frames: 'Marcos', zodiacFrames: 'Aura' },
  AR: { score: 'النقاط', photo: 'ارفع صورتي', since: 'عضو منذ', streakNow: 'السلسلة الحالية', streakBest: 'أطول سلسلة', daysPlayed: 'أيام اللعب', photoOk: 'تم تحديث صورة الملف الشخصي', photoBad: 'تعذّر استعمال هذه الصورة. جرّب JPG أو PNG أقل من 12 ميغابايت.', buy: 'اشترِ', equip: 'استخدم', on: 'مُفعّل', played: 'الألعاب الملعوبة', daily: 'تحدي اليوم', you: 'أنت', play: 'العب', demo: 'ترتيب تجريبي. سيظهر الترتيب العالمي الحقيقي عند تفعيل الحسابات عبر الإنترنت.', poor: 'عملات مايند غير كافية', best: 'الأفضل', allAvatars: 'الصور الرمزية', avatars: 'Mythos', gods: 'Pantheon', frames: 'الإطارات', zodiacFrames: 'Aura' },
}

export function Head({ eyebrow, title }: { eyebrow?: ReactNode; title: string }) {
  return <section className="section-heading"><div>{eyebrow && <div className="eyebrow">{eyebrow}</div>}<h2>{title}</h2></div></section>
}

export function GamesPage({ save, setSave, open, t, lang }: Ctx) {
  const x = X[lang] ?? X.EN
  return (
    <>
      <Head eyebrow={`${META.length} ${t('games').toUpperCase()}`} title={t('games')} />
      {['LOGIC', 'MEMORY', 'VISUAL', 'PATTERN', 'VERSUS'].map(tag => (
        <div key={tag}>
          <div className="eyebrow">{tag}</div>
          <div className="game-grid" style={{ marginTop: 12 }}>
            {META.filter(g => g.tag === tag).map(g => (
              <div key={g.id} className="gc">
              <button className="game-card" onClick={() => open(g.id)}>
                <div className={`game-art ${g.art}`}><span className="abstract-icon">{g.icon}</span><GameCover id={g.id} /></div>
                <div className="game-info">
                  <div><span className="game-tag">{g.tag}</span><h3>{g.name}</h3><p>{`${x.best}: ${save.best[g.id] ?? 0}`}</p></div>
                </div>
              </button>
              <FavStar className="fav-cover" lang={lang} on={(save.favs ?? []).includes(g.id)} onToggle={() => setSave(o => ({ ...o, favs: flipFav(o.favs, g.id) }))} />
              </div>
            ))}
          </div>
        </div>
      ))}
    </>
  )
}

// Texts of the two daily challenges and their rankings.
const CX: Record<string, Record<string, string>> = {
  EN: { viewRank: 'View the rankings', rkEye: 'LEADERBOARDS', rkSolo: 'Daily solo', rkOnline: 'Daily online', rkAllSolo: 'All-time solo', rkAllOnline: 'All-time online', rkAllS: 'All players, since the beginning. Total points in the solo games.', rkAllO: 'All players, since online play began. Total points won online.', rkToday: 'Resets every day (UTC).', rkAll: 'All players, since the beginning.', soloTag: 'SOLO CHALLENGE', onlineTag: 'ONLINE CHALLENGE', soloHint: 'One player. Best score of the day.', onlineHint: 'Play a live match against another player.', playOnline: 'Play online', rankSolo: 'Solo ranking', rankOnline: 'Online ranking', pts: 'pts', wins: 'wins', none: 'No scores yet today. Be the first!' },
  FR: { viewRank: 'Voir les classements', rkEye: 'CLASSEMENTS', rkSolo: 'Solo du jour', rkOnline: 'En ligne du jour', rkAllSolo: 'Solo (général)', rkAllOnline: 'En ligne (général)', rkAllS: 'Tous les joueurs, depuis le début. Total des points des jeux solo.', rkAllO: 'Tous les joueurs, depuis le début du jeu en ligne. Total des points gagnés en ligne.', rkToday: 'Remis à zéro chaque jour (UTC).', rkAll: 'Tous les joueurs, depuis le début.', soloTag: 'DÉFI SOLO', onlineTag: 'DÉFI EN LIGNE', soloHint: 'Un seul joueur. Meilleur score du jour.', onlineHint: 'Jouez un match en direct contre un autre joueur.', playOnline: 'Jouer en ligne', rankSolo: 'Classement solo', rankOnline: 'Classement en ligne', pts: 'pts', wins: 'victoires', none: "Aucun score aujourd'hui. Soyez le premier !" },
  ES: { viewRank: 'Ver los rankings', rkEye: 'CLASIFICACIONES', rkSolo: 'Individual del día', rkOnline: 'Online del día', rkAllSolo: 'Individual (general)', rkAllOnline: 'Online (general)', rkAllS: 'Todos los jugadores, desde el principio. Total de puntos en los juegos individuales.', rkAllO: 'Todos los jugadores, desde que empezó el juego online. Total de puntos ganados online.', rkToday: 'Se reinicia cada día (UTC).', rkAll: 'Todos los jugadores, desde el principio.', soloTag: 'RETO INDIVIDUAL', onlineTag: 'RETO ONLINE', soloHint: 'Un jugador. Mejor puntuación del día.', onlineHint: 'Juega una partida en vivo contra otro jugador.', playOnline: 'Jugar online', rankSolo: 'Ranking individual', rankOnline: 'Ranking online', pts: 'pts', wins: 'victorias', none: 'Aún no hay puntuaciones hoy. ¡Sé el primero!' },
  AR: { viewRank: 'عرض الترتيب', rkEye: 'لوحات الترتيب', rkSolo: 'فردي اليوم', rkOnline: 'أونلاين اليوم', rkAllSolo: 'فردي (العام)', rkAllOnline: 'أونلاين (العام)', rkAllS: 'كل اللاعبين منذ البداية. مجموع نقاط الألعاب الفردية.', rkAllO: 'كل اللاعبين منذ بداية اللعب أونلاين. مجموع النقاط المكتسبة أونلاين.', rkToday: 'يُعاد ضبطه كل يوم (UTC).', rkAll: 'كل اللاعبين منذ البداية.', soloTag: 'تحدي فردي', onlineTag: 'تحدي أونلاين', soloHint: 'لاعب واحد. أفضل نتيجة في اليوم.', onlineHint: 'العب مباراة مباشرة ضد لاعب آخر.', playOnline: 'العب أونلاين', rankSolo: 'ترتيب الألعاب الفردية', rankOnline: 'ترتيب ألعاب الأونلاين', pts: 'نقطة', wins: 'فوز', none: 'لا توجد نتائج اليوم بعد. كن الأول!' },
}

const LOC: Record<string, string> = { EN: 'en', FR: 'fr', ES: 'es', AR: 'ar-u-nu-latn' }
const NAMES = ['Nadia', 'Karim', 'Lucas', 'Sofía', 'Yuki', 'Omar', 'Emma', 'Diego']
const hash = (s: string) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7)

type Row = { key: string; name: string; sub: string; score: number; coins: number | null; me: boolean }

function Board({ rows, x, lang, empty }: { rows: Row[]; x: Record<string, string>; lang: string; empty?: boolean }) {
  if (empty) return <p className="sx-note">{x.none}</p>
  return <>{rows.map((r, i) => (
    <div key={r.key} className={'sx-row cp-row' + (r.me ? ' me' : '')}>
      <b>{i + 1}</b>
      <div className="cp-who"><strong>{r.name}{r.me && <em className="cp-you">{x.you}</em>}</strong>{r.sub && <small>{r.sub}</small>}</div>
      <div className="cp-pts"><strong>{r.score}</strong><small>{x.pts}</small></div>
      <div className="cp-coin">{r.coins === null ? '' : <CoinAmount n={r.coins} lang={lang} size={16} />}</div>
    </div>
  ))}</>
}

export function CompetePage({ open, go, t, lang, save, setSave }: Ctx) {
  const x = { ...(X[lang] ?? X.EN), ...(CX[lang] ?? CX.EN) }, solo = todaySolo(), onl = todayOnline()
  // Same card as on the home page (cover on top, tag, name, short text), with a Play button under it.
  const card = (g: typeof solo, tag: string, label: string, hint: string) => (
    <div className="cp-card">
      <div className="gc">
        <button className="game-card" onClick={() => open(g.id)}>
          <div className={`game-art ${g.art}`}><span className="abstract-icon">{g.icon}</span><GameCover id={g.id} /></div>
          <div className="game-info"><div><span className="game-tag">{tag}</span><h3>{g.name}</h3><p>{hint}</p></div></div>
        </button>
        <FavStar className="fav-cover" lang={lang} on={(save.favs ?? []).includes(g.id)} onToggle={() => setSave(o => ({ ...o, favs: flipFav(o.favs, g.id) }))} />
      </div>
      <button className="primary-button" onClick={() => open(g.id)}>{label}</button>
    </div>
  )
  return (
    <>
      <Head eyebrow={x.daily.toUpperCase()} title={t('compete')} />
      <div className="cp-cards">
        {card(solo, x.soloTag, x.play, x.soloHint)}
        {card(onl, x.onlineTag, x.playOnline, x.onlineHint)}
      </div>
      <button className="secondary-button" onClick={() => go('Ranking')}>{x.viewRank}</button>
    </>
  )
}

// Rankings page: today's two daily rankings, plus the all-time rankings of every player.
type RankId = 'solo' | 'online' | 'allSolo' | 'allOnline'
export function RankingPage({ save, t, lang, cloud }: Ctx) {
  const x = { ...(X[lang] ?? X.EN), ...(CX[lang] ?? CX.EN) }, solo = todaySolo(), onl = todayOnline(), day = dayKey()
  const [tab, setTab] = useState<RankId>('solo')
  const [live, setLive] = useState<BoardRow[] | null>(null)
  useEffect(() => {
    setLive(null)
    if (!cloud.email) return
    let off = false
    const q = tab === 'solo' ? cloud.board(solo.id) : tab === 'online' ? cloud.boardOnline(onl.id) : cloud.boardGlobal(tab === 'allSolo' ? 'solo' : 'online')
    q.then(r => { if (!off) setLive(r) })
    return () => { off = true }
  }, [cloud.email, tab, solo.id, onl.id, save.played]) // eslint-disable-line react-hooks/exhaustive-deps
  const mine = save.daily.date === day ? save.daily.score : 0
  const demo = (): Row[] => [
    ...NAMES.map(n => ({ key: n, name: n, sub: '', score: 10 * Math.round((20 + (hash(n + tab + day) % 81)) / 10), coins: 40 + (hash(n + tab) % 900), me: false })),
    { key: 'me', name: x.you, sub: '', score: tab === 'solo' ? mine : save.xp, coins: save.coins, me: true },
  ].sort((a, b) => b.score - a.score)
  const rows: Row[] = live ? live.map((r, i) => ({
    key: r.username + i, name: r.aka || r.username, sub: r.wins != null ? `${r.wins} ${x.wins}` : '',
    score: r.score, coins: r.coins, me: r.is_me,
  })) : demo()
  const tabs: [RankId, string][] = [['solo', x.rkSolo], ['online', x.rkOnline], ['allSolo', x.rkAllSolo], ['allOnline', x.rkAllOnline]]
  const title = tab === 'solo' ? `${x.rkSolo} · ${solo.name}` : tab === 'online' ? `${x.rkOnline} · ${onl.name}` : tab === 'allSolo' ? x.rkAllSolo : x.rkAllOnline
  const hint = tab === 'solo' || tab === 'online' ? x.rkToday : tab === 'allSolo' ? x.rkAllS : x.rkAllO
  return (
    <>
      <Head eyebrow={x.rkEye} title={t('ranking')} />
      <div className="rk-tabs" role="tablist">
        {tabs.map(([id, label]) => <button key={id} role="tab" aria-selected={tab === id} className={'rk-tab' + (tab === id ? ' on' : '')} onClick={() => setTab(id)}>{label}</button>)}
      </div>
      <h3 className="cp-h">{title}</h3>
      <p className="sx-note" style={{ marginTop: 0 }}>{hint}</p>
      <Board rows={rows} x={x} lang={lang} empty={!!live && live.length === 0} />
      {!cloud.email && <p className="sx-note">{x.demo}</p>}
    </>
  )
}

export function StorePage({ save, setSave, notify, t, lang, cloud }: Ctx) {
  const x = X[lang] ?? X.EN
  const choose = async (kind: 'avatar' | 'frame', v: string, price: number) => {
    if (cloud.email) {
      const had = save.owned.includes(kind + v)
      const err = await cloud.choose(kind, v)
      if (err) notify(err === 'not enough coins' ? x.poor : err)
      else if (!had) feedback('buy')
      return
    }
    const has = save.owned.includes(kind + v)
    if (!has && save.coins < price) return notify(x.poor)
    setSave(s => ({
      ...s, coins: has ? s.coins : s.coins - price,
      owned: has ? s.owned : [...s.owned, kind + v],
      ...(kind === 'avatar' ? { avatar: v } : { frame: v }),
    }))
    if (!has) feedback('buy')
  }
  const [sheet, setSheet] = useState<{ kind: 'avatar' | 'frame'; id: string; price: number } | null>(null)
  const card = (kind: 'avatar' | 'frame', v: string, price: number) => {
    const on = save[kind] === v, has = save.owned.includes(kind + v)
    return (
      <div key={kind + v} className={'sx-item' + (on ? ' on' : has ? ' owned' : '')} role="button" tabIndex={on ? -1 : 0} aria-disabled={on}
        aria-label={on ? x.on : has ? x.equip : `${x.buy} ${price}`}
        onClick={() => { if (!on) setSheet({ kind, id: v, price }) }}
        onKeyDown={e => { if (!on && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); setSheet({ kind, id: v, price }) } }}>
        {kind === 'frame'
          ? <Avatar size={132} frame={v} empty />
          : <Avatar size={132} avatar={v} />}
        {/^[efz]-/.test(v) && <span className="sx-name">{avatarName(v, lang)}</span>}
        <span className="sx-tag">{on ? x.on : has ? x.equip : <CoinAmount n={price} lang={lang} size={18} />}</span>
      </div>
    )
  }
  return (
    <>
      <Head eyebrow={<CoinAmount n={save.coins} lang={lang} size={20} />} title={t('store')} />
      <h2 className="sx-title">{x.allAvatars}</h2>
      <div className="sx-sub">{x.avatars}</div>
      <div className="sx-grid">{ZODIAC_AVATARS.map(a => card('avatar', a.id, a.price))}</div>
      <div className="sx-sub">{x.gods}</div>
      <div className="sx-grid">{GOD_AVATARS.map(a => card('avatar', a.id, a.price))}</div>
      <h2 className="sx-title">{x.frames}</h2>
      <div className="sx-sub">{x.zodiacFrames}</div>
      <div className="sx-grid">{FRAMES.map(f => card('frame', f.id, f.price))}</div>
      {sheet && <ItemSheet item={sheet} lang={lang} on={save[sheet.kind] === sheet.id}
        price={save.owned.includes(sheet.kind + sheet.id) ? undefined : sheet.price}
        onClose={() => setSheet(null)}
        onConfirm={() => { const t = sheet; setSheet(null); choose(t.kind, t.id, t.price) }} />}
    </>
  )
}

export function ProfilePage({ save, setSave, t, lang, cloud, notify, extra, tabs }: Ctx & { extra?: ReactNode; tabs?: ReactNode }) {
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
        try { localStorage.setItem('cortex-photo', await blobToDataUrl(jpeg)) } catch { notify(x.photoBad); return }
        setSave(s => ({ ...s, avatar: 'photo:local' }))
        notify(x.photoOk)
      }
    } catch { notify(x.photoBad) } finally { setBusy(false); if (pick.current) pick.current.value = '' }
  }
  const [showScore, setShowScore] = useState(false)
  const total = Object.values(save.best).reduce((a, b) => a + b, 0)
  // optional details typed in Settings (AKA, bio, country), shown under the photo
  const info = readInfo(cloud), aka = info.aka.trim(), bio = info.bio.trim()
  const region = info.region || detectRegion()
  const sinceIso = cloud.createdAt || readSince()
  let since = ''
  try { since = sinceIso ? new Intl.DateTimeFormat(LOC[lang] ?? 'en', { month: 'long', year: 'numeric' }).format(new Date(sinceIso)) : '' } catch { /* no Intl */ }
  return (
    <>
      <Head title={t('profile')} />
      {/* the picture is the upload button: click it to choose a photo */}
      <div className="sx-profile">
        <input ref={pick} type="file" accept="image/*" hidden onChange={e => upload(e.target.files?.[0])} />
        <button className="sx-avatar" disabled={busy} onClick={() => pick.current?.click()} aria-label={x.photo} title={x.photo}>
          <Avatar size={210} avatar={save.avatar} frame={save.frame} />
        </button>
        {aka && <div className="sx-aka">{aka}</div>}
        {bio && <p className="sx-bio">{bio}</p>}
        {(since || region) && <div className="sx-meta">{since && <span>{x.since} {since}</span>}{region && <span>{flagOf(region)} {regionName(region, lang)}</span>}</div>}
      </div>
      {tabs}
      <section className="st-card">
        <button type="button" className="st-twist" aria-expanded={showScore} onClick={() => setShowScore(v => !v)}>
          <span>{x.score}</span>
          <i className="st-chev" aria-hidden="true">›</i>
        </button>
        {showScore && (
          <div className="score-body">
        <section className="stats-grid">
          <div className="stat-card"><div><small>{x.played.toUpperCase()}</small><strong>{save.played}</strong></div></div>
          <div className="stat-card"><div><small>{t('coins')}</small><strong><CoinAmount n={save.coins} lang={lang} size={26} /></strong></div></div>
          <div className="stat-card"><div><small>{x.best.toUpperCase()}</small><strong>{total}</strong></div></div>
        </section>
        <section className="stats-grid">
          <div className="stat-card"><div><small>{x.streakNow.toUpperCase()}</small><strong>{liveStreak(save)}</strong></div></div>
          <div className="stat-card"><div><small>{x.streakBest.toUpperCase()}</small><strong>{Math.max(save.bestStreak ?? 0, liveStreak(save))}</strong></div></div>
          <div className="stat-card"><div><small>{x.daysPlayed.toUpperCase()}</small><strong>{save.days}</strong></div></div>
        </section>
            {extra}
          </div>
        )}
      </section>
    </>
  )
}
