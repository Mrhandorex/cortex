import { useEffect, useState, type KeyboardEvent, type ReactNode } from 'react'
import { META, liveStreak, type Ctx } from './Sections'
import { Avatar, AVATARS, FRAMES, GOD_AVATARS, LEGACY_AVATARS, ZODIAC_AVATARS, avatarName } from './Avatar'
import { asLang } from './legalMeta'
import { ItemSheet } from './ItemSheet'
import { GameCover } from './GameCover'
import { last7, readDays, type DayStat } from './activity'
import type { Cloud, Invites, Ranks } from './cloud'
import { LOCALE, detectRegion, flagOf, readInfo } from './info'
import { renderScoreCard } from './scoreCard'
import { Coin, coinName, coinText, UNIT, type Tier } from './Coin'

// Profile page, below the statistics: Activity center and Wallet.
const EN = {
  share: 'Share score', shareText: 'Send your CORTEX score card to your friends.', shareNow: 'Share', saved: 'Image saved.', shareFail: 'Could not create the picture.', shareMsg: 'CORTEX: {coins} in my wallet and a total best score of {best}. Come and beat me!', copied: 'Message copied.',
  tabActivity: 'Activity center',
  weekT: 'Last 7 days', weekSub: 'Points earned each day.', weekEmpty: 'Play a game to fill your chart.', gamesN: 'games', pts: 'pts', rankT: 'Compete ranking', rankToday: 'Today', rankBest: 'Best rank', rankOf: '#{r} of {n}', rankNone: 'No ranked game yet today.', rankSign: 'Sign in to see your ranking.', invT: 'Invited friends', invCount: 'Friends who joined', invGold: 'Gold earned', invSign: 'Sign in to invite friends and earn Gold coins.',
  tabWallet: 'Wallet',
  fav: 'Favourite games',
  favHint: 'Tap the star on a game to add it here.',
  timeT: 'Time spent per game',
  noTime: 'No play time recorded yet.',
  total: 'Total',
  bestT: 'Best score per game',
  coins: 'Coins',
  coinsSub: 'Silver is the base coin: 1 Gold = 1,000 Silver and 1 Platinum = 1,000 Gold.',
  icons: 'Icons',
  frames: 'Frames',
  none: 'Nothing bought yet.',
  equipped: 'Equipped',
  addPhoto: 'Add to profile',
  cancel: 'Cancel',
  openStore: 'Open the store',
  uh: 'h',
  um: 'min',
  us: 's',
}
type Str = typeof EN
type Lang4 = ReturnType<typeof asLang>
const S: Record<Lang4, Str> = {
  EN,
  FR: { addPhoto: 'Ajouter au profil', cancel: 'Annuler', weekT: '7 derniers jours', weekSub: 'Points gagnés chaque jour.', weekEmpty: 'Jouez une partie pour remplir votre graphique.', gamesN: 'parties', pts: 'pts', rankT: 'Classement Compétition', rankToday: 'Aujourd’hui', rankBest: 'Meilleur rang', rankOf: '#{r} sur {n}', rankNone: 'Aucune partie classée aujourd’hui.', rankSign: 'Connectez-vous pour voir votre classement.', invT: 'Amis invités', invCount: 'Amis inscrits', invGold: 'Or gagné', invSign: 'Connectez-vous pour inviter des amis et gagner des pièces d’Or.', share: 'Partager le score', shareText: 'Envoyez votre carte de score CORTEX à vos amis.', shareNow: 'Partager', saved: 'Image enregistrée.', shareFail: 'Impossible de créer l’image.', shareMsg: 'CORTEX : {coins} dans mon portefeuille et un total de meilleurs scores de {best}. Venez me battre !', copied: 'Message copié.', tabActivity: 'Centre d’activité', tabWallet: 'Portefeuille', fav: 'Jeux préférés', favHint: 'Touchez l’étoile d’un jeu pour l’ajouter ici.', timeT: 'Temps passé sur chaque jeu', noTime: 'Aucun temps de jeu enregistré pour l’instant.', total: 'Total', bestT: 'Meilleur score pour chaque jeu', coins: 'Coins', coinsSub: 'L’argent est la pièce de base : 1 Or = 1 000 Argent et 1 Platine = 1 000 Or.', icons: 'Icônes', frames: 'Cadres', none: 'Rien d’acheté pour l’instant.', equipped: 'Équipé', openStore: 'Ouvrir la boutique', uh: 'h', um: 'min', us: 's' },
  ES: { addPhoto: 'Añadir al perfil', cancel: 'Cancelar', weekT: 'Últimos 7 días', weekSub: 'Puntos ganados cada día.', weekEmpty: 'Juega una partida para llenar tu gráfico.', gamesN: 'partidas', pts: 'pts', rankT: 'Clasificación Competir', rankToday: 'Hoy', rankBest: 'Mejor puesto', rankOf: '#{r} de {n}', rankNone: 'Aún no hay partidas clasificadas hoy.', rankSign: 'Inicia sesión para ver tu clasificación.', invT: 'Amigos invitados', invCount: 'Amigos que se unieron', invGold: 'Oro ganado', invSign: 'Inicia sesión para invitar amigos y ganar monedas de Oro.', share: 'Compartir puntuación', shareText: 'Envía tu tarjeta de puntuación de CORTEX a tus amigos.', shareNow: 'Compartir', saved: 'Imagen guardada.', shareFail: 'No se pudo crear la imagen.', shareMsg: 'CORTEX: {coins} en mi cartera y una suma de mejores puntuaciones de {best}. ¡Ven a ganarme!', copied: 'Mensaje copiado.', tabActivity: 'Centro de actividad', tabWallet: 'Cartera', fav: 'Juegos favoritos', favHint: 'Toca la estrella de un juego para añadirlo aquí.', timeT: 'Tiempo dedicado a cada juego', noTime: 'Aún no hay tiempo de juego registrado.', total: 'Total', bestT: 'Mejor puntuación de cada juego', coins: 'Monedas', coinsSub: 'La plata es la moneda base: 1 Oro = 1.000 Plata y 1 Platino = 1.000 Oro.', icons: 'Iconos', frames: 'Marcos', none: 'Aún no has comprado nada.', equipped: 'Equipado', openStore: 'Abrir la tienda', uh: 'h', um: 'min', us: 's' },
  AR: { addPhoto: 'أضف إلى البروفايل', cancel: 'إلغاء', weekT: 'آخر 7 أيام', weekSub: 'النقاط التي ربحتها كل يوم.', weekEmpty: 'العب لعبة لتمتلئ المخططات.', gamesN: 'ألعاب', pts: 'نقطة', rankT: 'ترتيبك في المنافسة', rankToday: 'اليوم', rankBest: 'أفضل مرتبة', rankOf: 'المرتبة {r} من {n}', rankNone: 'لا توجد لعبة مصنّفة اليوم.', rankSign: 'سجّل الدخول لترى ترتيبك.', invT: 'الأصدقاء المدعوّون', invCount: 'أصدقاء انضموا', invGold: 'الذهب المكتسب', invSign: 'سجّل الدخول لتدعو أصدقاءك وتربح عملات الذهب.', share: 'شارك النقاط', shareText: 'أرسل بطاقة نقاطك في CORTEX إلى أصدقائك.', shareNow: 'شارك', saved: 'تم حفظ الصورة.', shareFail: 'تعذّر إنشاء الصورة.', shareMsg: 'CORTEX: {coins} في محفظتي ومجموع أفضل النتائج {best}. تعال وتحدَّني!', copied: 'تم نسخ الرسالة.', tabActivity: 'مركز النشاط', tabWallet: 'المحفظة', fav: 'الألعاب المفضلة', favHint: 'اضغط على نجمة أي لعبة لتضيفها هنا.', timeT: 'الوقت المقضي في كل لعبة', noTime: 'لا يوجد وقت لعب مسجّل بعد.', total: 'المجموع', bestT: 'أفضل نتيجة لكل لعبة', coins: 'العملات', coinsSub: 'الفضة هي العملة الأساسية: 1 ذهب = 1000 فضة و1 بلاتين = 1000 ذهب.', icons: 'الأيقونات', frames: 'الإطارات', none: 'لم تشترِ شيئًا بعد.', equipped: 'مُفعّل', openStore: 'افتح المتجر', uh: 'س', um: 'د', us: 'ث' },
}

type P = Ctx & { s: Str; L: Lang4 }
const fmtTime = (sec: number, s: Str) =>
  sec < 60 ? `${sec} ${s.us}` : sec < 3600 ? `${Math.floor(sec / 60)} ${s.um}` : `${Math.floor(sec / 3600)} ${s.uh} ${String(Math.floor((sec % 3600) / 60)).padStart(2, '0')} ${s.um}`


// A card whose content stays hidden until its title is tapped.
function Fold({ title, children }: { title: string; children: ReactNode }) {
  const [open, setOpen] = useState(false)
  return (
    <section className="st-card st-fold">
      <button type="button" className="st-fold-head" aria-expanded={open} onClick={() => setOpen(o => !o)}><h3>{title}</h3><span aria-hidden="true">{open ? '▴' : '▾'}</span></button>
      {open && children}
    </section>
  )
}

// The two cards that live inside the Score branch of the profile page (the branch strips their frames).
export function ScoreExtras(ctx: Ctx) {
  const L = asLang(ctx.lang), s = S[L]
  // "Share score": paint the cosmic score card, show it, then hand the picture to the phone's share sheet (or save it).
  const [card, setCard] = useState<{ url: string; blob: Blob; text: string } | null>(null)
  const [making, setMaking] = useState(false)
  const closeCard = () => setCard(c => { if (c) URL.revokeObjectURL(c.url); return null })
  useEffect(() => {
    if (!card) return
    const esc = (e: globalThis.KeyboardEvent) => { if (e.key === 'Escape') closeCard() }
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [card])
  const make = async () => {
    if (making) return
    setMaking(true)
    try {
      const { save, cloud } = ctx
      const total = Object.values(save.best).reduce((a, b) => a + b, 0)
      const week = cloud.email ? await cloud.week() : readDays()
      const rk = cloud.email ? await cloud.ranks() : null
      const game = (id: string) => META.find(g => g.id === id)?.name ?? id
      const of = (r: number, n: number) => fill(s.rankOf, { r, n })
      const ranks = rk ? [
        ...Object.entries(rk.today).map(([id, v]) => ({ label: `${game(id)} · ${s.rankToday}`, value: of(v.rank, v.players) })),
        ...(rk.best ? [{ label: `${s.rankBest} · ${game(rk.best.game)}`, value: of(rk.best.rank, rk.best.players) }] : []),
      ] : []
      const saved = readInfo(cloud).region, code = /^[A-Z]{2}$/.test(saved) ? saved : detectRegion()
      const blob = await renderScoreCard({
        lang: ctx.lang, aka: readInfo(cloud).aka, flag: flagOf(code), region: code, avatar: save.avatar, frame: save.frame, coins: save.coins,
        played: save.played, best: total, streakNow: liveStreak(save), streakBest: Math.max(save.bestStreak ?? 0, liveStreak(save)), days: save.days,
        week: last7().map(day => ({ day, xp: week[day]?.xp ?? 0 })), weekTitle: s.weekT, rankTitle: s.rankT, ranks,
      })
      const text = s.shareMsg.replace('{coins}', coinText(save.coins, L)).replace('{best}', String(total)) + ' ' + location.origin
      setCard(c => { if (c) URL.revokeObjectURL(c.url); return { url: URL.createObjectURL(blob), blob, text } })
    } catch { ctx.notify(s.shareFail) } finally { setMaking(false) }
  }
  const send = async () => {
    if (!card) return
    const file = new File([card.blob], 'cortex-score.png', { type: 'image/png' })
    try {
      if (navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file], text: card.text }); return }
    } catch (e) { if ((e as Error).name === 'AbortError') return }
    const a = document.createElement('a'); a.href = card.url; a.download = 'cortex-score.png'; document.body.appendChild(a); a.click(); a.remove()
    ctx.notify(s.saved)
  }
  return (
    <>
      <WeekCard cloud={ctx.cloud} save={ctx.save} s={s} L={L} />
      <RankCard cloud={ctx.cloud} save={ctx.save} s={s} L={L} />
      <div className="sc-actions">
        <button className="cx-btn cx-btn--secondary" disabled={making} onClick={make}>{s.share}</button>
      </div>
      {card && (
        <div className="cx cx-scrim cx-scrim--bottom app-layer pa-scrim" dir={L === 'AR' ? 'rtl' : 'ltr'} onClick={closeCard}>
          <div className="cx-sheet cx-glass app-sheet pa-sheet" role="dialog" aria-modal="true" aria-label={s.share} onClick={e => e.stopPropagation()}>
            <div className="cx-sheet__grab" aria-hidden="true" />
            <div className="sc-prev"><img src={card.url} alt="" /></div>
            <div className="pa-sheet__actions">
              <button type="button" className="cx-btn cx-btn--primary" autoFocus onClick={send}>{s.shareNow}</button>
              <button type="button" className="cx-btn cx-btn--secondary" onClick={closeCard}>{s.cancel}</button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export type ProfileTab = 'activity' | 'wallet'

// The two buttons (Activity center / Wallet): they sit on top of the Score branch, the chosen page opens below it.
export function ProfileTabs({ lang, tab, setTab }: { lang: string; tab: ProfileTab; setTab: (t: ProfileTab) => void }) {
  const s = S[asLang(lang)]
  return (
    <div className="pa-seg">
      <div className="cx-segmented" role="tablist">
        <button role="tab" aria-selected={tab === 'activity'} data-ptab="activity" className="cx-segmented__item" onClick={() => setTab('activity')}>{s.tabActivity}</button>
        <button role="tab" aria-selected={tab === 'wallet'} data-ptab="wallet" className="cx-segmented__item" onClick={() => setTab('wallet')}>{s.tabWallet}</button>
      </div>
    </div>
  )
}

export function ProfileExtras(ctx: Ctx & { tab: ProfileTab }) {
  const L = asLang(ctx.lang), s = S[L]
  const p: P = { ...ctx, s, L }
  return ctx.tab === 'activity' ? <ActivityTab {...p} /> : <WalletTab {...p} />
}

function ActivityTab({ save, open, s, cloud, L }: P) {
  const favs = save.favs ?? []
  const time = save.time ?? {}
  // only the games starred on their covers (or inside the game), in the order they were added
  const favGames = favs.map(id => META.find(g => g.id === id)).filter((g): g is (typeof META)[number] => !!g)
  const maxT = Math.max(1, ...META.map(g => time[g.id] ?? 0))
  const sumT = META.reduce((a, g) => a + (time[g.id] ?? 0), 0)
  return (
    <>
      <InviteCard cloud={cloud} s={s} L={L} />

      <Fold title={s.fav}>
        {favGames.length === 0
          ? <p className="st-note">{s.favHint}</p>
          : favGames.map(g => (
            <button key={g.id} type="button" className="st-row st-open" onClick={() => open(g.id)}>
              <div className="st-orb">{g.icon}<GameCover id={g.id} /></div>
              <div className="st-grow"><strong>{g.name}</strong><small>{g.tag}</small></div>
              <span className="st-go" aria-hidden="true">›</span>
            </button>
          ))}
      </Fold>

      <Fold title={s.timeT}>
        {sumT === 0 && <p className="st-note">{s.noTime}</p>}
        {META.map(g => {
          const v = time[g.id] ?? 0
          return (
            <div key={g.id} className="st-row">
              <div className="st-orb">{g.icon}<GameCover id={g.id} /></div>
              <div className="st-grow"><strong>{g.name}</strong><div className="st-bar"><span style={{ width: `${(v / maxT) * 100}%` }} /></div></div>
              <b className="st-val">{v ? fmtTime(v, s) : '—'}</b>
            </div>
          )
        })}
        {sumT > 0 && <p className="st-total">{s.total}: <b>{fmtTime(sumT, s)}</b></p>}
      </Fold>

      <Fold title={s.bestT}>
        {META.map(g => (
          <div key={g.id} className="st-row">
            <div className="st-orb">{g.icon}<GameCover id={g.id} /></div>
            <div className="st-grow"><strong>{g.name}</strong></div>
            <b className="st-val">{save.best[g.id] ?? '—'}</b>
          </div>
        ))}
      </Fold>
    </>
  )
}

function WalletTab({ save, setSave, cloud, notify, lang, go, s, L }: P) {
  const icons = save.owned.filter(o => o.startsWith('avatar')).map(o => o.slice(6)).filter(id => AVATARS.some(a => a.id === id) || LEGACY_AVATARS.includes(id))
  const mythos = [...ZODIAC_AVATARS.map(a => a.id), ...LEGACY_AVATARS].filter(id => icons.includes(id))
  const pantheon = GOD_AVATARS.map(a => a.id).filter(id => icons.includes(id))
  const groups: [string, string[]][] = [['Mythos', mythos], ['Pantheon', pantheon]]
  const frames = save.owned.filter(o => o.startsWith('frame')).map(o => o.slice(5)).filter(id => FRAMES.some(f => f.id === id))
  // Owned items are free to put on again: tap an icon or frame to equip it (account when signed in, this device otherwise).
  const equip = async (kind: 'avatar' | 'frame', v: string) => {
    if (kind === 'avatar' ? save.avatar === v : save.frame === v) return
    if (cloud.email) { const err = await cloud.choose(kind, v); if (err) notify(err); return }
    setSave(x => ({ ...x, ...(kind === 'avatar' ? { avatar: v } : { frame: v }) }))
  }
  // Tapping an owned icon or frame opens an action sheet (like the phone's own menu) with "Add to profile" and "Cancel".
  const [open, setOpen] = useState({ coins: false, icons: false, frames: false })
  const [sheet, setSheet] = useState<{ kind: 'avatar' | 'frame'; id: string } | null>(null)
  const press = (kind: 'avatar' | 'frame', v: string) => ({
    role: 'button' as const, tabIndex: 0,
    onClick: () => setSheet({ kind, id: v }),
    onKeyDown: (e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSheet({ kind, id: v }) } },
  })
  const isOn = !!sheet && (sheet.kind === 'avatar' ? save.avatar === sheet.id : save.frame === sheet.id)
  return (
    <>
      <section className="st-card">
        <button type="button" className="st-twist" aria-expanded={open.coins} onClick={() => setOpen(o => ({ ...o, coins: !o.coins }))}>
          <span>{s.coins}</span>
          <i className="st-chev" aria-hidden="true">›</i>
        </button>
        {open.coins && (<>
        <div className="st-purse">
          {([['platinum', Math.floor(save.coins / UNIT.platinum)], ['gold', Math.floor((save.coins % UNIT.platinum) / UNIT.gold)], ['silver', save.coins % UNIT.gold]] as [Tier, number][]).map(([tier, n]) => (
            <div key={tier} className={'st-purse-item' + (n ? '' : ' zero')}>
              <Coin tier={tier} size={72} />
              <b>{n}</b>
              <small>{coinName(L, tier)}</small>
            </div>
          ))}
        </div>
        <p className="st-note">{s.coinsSub}</p>
        </>)}
      </section>

      <section className="st-card">
        <button type="button" className="st-twist" aria-expanded={open.icons} onClick={() => setOpen(o => ({ ...o, icons: !o.icons }))}>
          <span>{s.icons} <small>{icons.length + " / " + AVATARS.length}</small></span>
          <i className="st-chev" aria-hidden="true">›</i>
        </button>
        {open.icons && (<>
        {icons.length === 0
          ? <p className="st-note">{s.none}</p>
          : groups.map(([title, ids]) => ids.length > 0 && (
              <div key={title} className="st-group">
                <div className="st-sub">{title}</div>
                <div className="st-items">{ids.map(id => (
                  <div key={id} className={'st-item tap' + (save.avatar === id ? ' on' : '')} {...press('avatar', id)}>
                    <Avatar size={84} avatar={id} />
                    {avatarName(id, lang) && <span className="st-name">{avatarName(id, lang)}</span>}
                    {save.avatar === id && <small>{s.equipped}</small>}
                  </div>
                ))}</div>
              </div>
            ))}
        </>)}
      </section>

      <section className="st-card">
        <button type="button" className="st-twist" aria-expanded={open.frames} onClick={() => setOpen(o => ({ ...o, frames: !o.frames }))}>
          <span>{s.frames} <small>{frames.length + " / " + FRAMES.length}</small></span>
          <i className="st-chev" aria-hidden="true">›</i>
        </button>
        {open.frames && (<>
        {frames.length === 0
          ? <p className="st-note">{s.none}</p>
          : <div className="st-items">{frames.map(id => (
              <div key={id} className={'st-item tap' + (save.frame === id ? ' on' : '')} {...press('frame', id)}>
                <Avatar size={84} frame={id} empty />
                {avatarName(id, lang) && <span className="st-name">{avatarName(id, lang)}</span>}
                {save.frame === id && <small>{s.equipped}</small>}
              </div>
            ))}</div>}
        </>)}
      </section>

      {sheet && <ItemSheet item={sheet} lang={L} on={isOn} onClose={() => setSheet(null)}
        onConfirm={async () => { const t = sheet; setSheet(null); await equip(t.kind, t.id) }} />}

      <button className="cx-btn cx-btn--secondary" onClick={() => go('Store')}>{s.openStore}</button>
    </>
  )
}

const fill = (t: string, v: Record<string, string | number>) => t.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ''))

// Points earned in each of the last 7 days (from the account when signed in, from this device otherwise).
function WeekCard({ cloud, save, s, L }: { cloud: Cloud; save: P['save']; s: Str; L: Lang4 }) {
  const [data, setData] = useState<Record<string, DayStat>>(readDays)
  useEffect(() => {
    if (cloud.email) cloud.week().then(setData)
    else setData(readDays())
  }, [cloud.email, save.played]) // eslint-disable-line react-hooks/exhaustive-deps
  const days = last7()
  const max = Math.max(1, ...days.map(d => data[d]?.xp ?? 0))
  const xp = days.reduce((a, d) => a + (data[d]?.xp ?? 0), 0), games = days.reduce((a, d) => a + (data[d]?.games ?? 0), 0)
  const wd = (d: string) => { try { return new Date(d + 'T00:00:00Z').toLocaleDateString(LOCALE[L], { weekday: 'short', timeZone: 'UTC' }) } catch { return d.slice(8) } }
  return (
    <section className="st-card">
      <h3>{s.weekT}</h3>
      <p className="st-note">{xp > 0 ? `${s.weekSub} ${xp} ${s.pts} · ${games} ${s.gamesN}` : s.weekEmpty}</p>
      <div className="wk" role="img" aria-label={s.weekT}>
        {days.map(d => {
          const v = data[d]
          return (
            <div key={d} className="wk-col" title={v ? `${v.xp} ${s.pts} · ${v.games} ${s.gamesN}` : '—'}>
              <b>{v ? v.xp : ''}</b>
              <div className="wk-bar"><i style={{ height: v ? Math.max(6, Math.round((v.xp / max) * 100)) + '%' : '0%' }} /></div>
              <small>{wd(d)}</small>
            </div>
          )
        })}
      </div>
    </section>
  )
}

// Rank in each game played today and the best rank ever (needs an account: ranks are computed on the server).
function RankCard({ cloud, save, s, L }: { cloud: Cloud; save: P['save']; s: Str; L: Lang4 }) {
  const [r, setR] = useState<Ranks | null>(null)
  useEffect(() => {
    setR(null)
    if (cloud.email) cloud.ranks().then(setR)
  }, [cloud.email, save.played]) // eslint-disable-line react-hooks/exhaustive-deps
  const name = (id: string) => META.find(g => g.id === id)?.name ?? id
  const today = Object.entries(r?.today ?? {})
  const dayText = (d: string) => { try { return new Date(d + 'T00:00:00Z').toLocaleDateString(LOCALE[L], { day: 'numeric', month: 'short', timeZone: 'UTC' }) } catch { return d } }
  return (
    <section className="st-card">
      <h3>{s.rankT}</h3>
      {!cloud.email ? <p className="st-note">{s.rankSign}</p> : (
        <>
          {today.length === 0 && <p className="st-note">{s.rankNone}</p>}
          {today.map(([id, v]) => (
            <div key={id} className="st-row">
              <div className="st-orb">{META.find(g => g.id === id)?.icon}<GameCover id={id} /></div>
              <div className="st-grow"><strong>{name(id)}</strong><small>{s.rankToday}</small></div>
              <b className="st-val">{fill(s.rankOf, { r: v.rank, n: v.players })}</b>
            </div>
          ))}
          {r?.best && (
            <div className="st-row">
              <div className="st-orb">🏆</div>
              <div className="st-grow"><strong>{s.rankBest}</strong><small>{name(r.best.game)} · {dayText(r.best.day)}</small></div>
              <b className="st-val">{fill(s.rankOf, { r: r.best.rank, n: r.best.players })}</b>
            </div>
          )}
        </>
      )}
    </section>
  )
}

// Friends who joined through the player's link and the Gold coins earned that way.
function InviteCard({ cloud, s, L }: { cloud: Cloud; s: Str; L: Lang4 }) {
  const [i, setI] = useState<Invites | null>(null)
  useEffect(() => {
    setI(null)
    if (cloud.email) cloud.invites().then(setI)
  }, [cloud.email]) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <Fold title={s.invT}>
      {!cloud.email ? <p className="st-note">{s.invSign}</p> : (
        <div className="st-purse two">
          <div className="st-purse-item"><b>{i?.count ?? '—'}</b><small>{s.invCount}</small></div>
          <div className="st-purse-item"><Coin tier="gold" size={40} /><b>{i ? i.coins / 1000 : '—'}</b><small>{s.invGold} · {coinName(L, 'gold')}</small></div>
        </div>
      )}
    </Fold>
  )
}
