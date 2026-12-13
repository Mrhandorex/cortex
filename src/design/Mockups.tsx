import type { ReactNode } from 'react'
import { House, Target, Store, UserRound, Menu } from 'lucide-react'
import { CoverFlow, type FlowItem } from './CoverFlow'
import { Avatar, ChevronIcon, FlameIcon, Logo, SearchIcon, CheckIcon, GameCard, img } from './parts'
import { CATS, GAMES, frames, mythos, type Lang, type Tx } from './data'

// Static design-system mockups of three screens, drawn with the design system only.
// They are demonstrations. They are not the real pages and nothing here is wired to the app.

type P = { t: Tx; lang: Lang; rtl: boolean }

function Phone({ active, t, children, label }: { active: 'home' | 'games' | 'store'; t: Tx; children: ReactNode; label: string }) {
  const tabs = [
    { id: 'home', label: t.home, icon: <House size={22} /> }, { id: 'games', label: t.games, icon: <Target size={22} /> },
    { id: 'store', label: t.store, icon: <Store size={22} /> }, { id: 'profile', label: t.profile, icon: <UserRound size={22} /> },
  ]
  return (
    <figure className="sc-mock">
      <div className="sc-phone sc-phone--tall" role="group" aria-label={label}>
        {children}
        <div className="sc-phone__fade" />
        <nav className="cx-tabbar cx-glass" aria-label="main">
          {tabs.map(x => <span key={x.id} className="cx-tab" aria-current={x.id === active ? 'page' : undefined}><span className="cx-tab__icon">{x.icon}</span>{x.label}</span>)}
          <span className="cx-tab"><span className="cx-tab__icon"><Menu size={22} /></span>{t.more}</span>
        </nav>
      </div>
      <figcaption className="sc-code">{label}</figcaption>
    </figure>
  )
}

const Sh = ({ title, action, rtl }: { title: string; action?: string; rtl: boolean }) => (
  <div className="cx-sh" style={{ minHeight: 32 }}>
    <div className="cx-sh__lead"><span className="cx-sh__tick" style={{ height: 20 }} /><h3 className="cx-sh__title" style={{ fontSize: 17 }}>{title}</h3></div>
    {action && <span className="cx-sh__action" style={{ minHeight: 32, padding: 0 }}>{action}<span className={rtl ? 'cx-flip' : ''}><ChevronIcon dir="r" size={16} /></span></span>}
  </div>
)
const Coins = ({ n }: { n: string }) => <span className="cx-price" style={{ minHeight: 28 }}><img src={img('coins/gold.webp')} alt="" />{n}</span>

export function Mockups({ t, lang, rtl }: P) {
  const BASE = (import.meta.env.BASE_URL as string | undefined) ?? '/'
  const fr = frames(BASE, lang)
  const my = mythos(BASE, lang)
  const gem = img('avatars/gemini.webp')
  const games: FlowItem[] = GAMES.map(g => ({ id: g.id, label: g.name, face: <span className="cx-flow__face"><img src={img(`games/${g.id}.webp`)} alt="" draggable={false} /><span className="cx-flow__scrim" /><span className="cx-flow__label" style={{ fontSize: 13 }}><span>{g.name}</span></span></span> }))
  const cats: FlowItem[] = CATS.map(c => ({ id: c.id, label: t[c.id], face: <span className="cx-flow__face"><img src={img(`games/${c.game}.webp`)} alt="" draggable={false} /><span className="cx-flow__scrim" /><span className="cx-flow__label" style={{ fontSize: 13, flexDirection: 'column', alignItems: 'flex-start', gap: 0 }}><span>{t[c.id]}</span><small>{c.n} {c.n === 1 ? t.nGame : t.nGames}</small></span></span> }))
  const av: FlowItem[] = my.map(it => ({ id: it.id, label: it.name, face: <span className="cx-flow__face cx-flow__face--art"><img src={it.src} alt="" draggable={false} /><span className="cx-flow__scrim" style={{ opacity: .55 }} /><span className="cx-flow__label" style={{ fontSize: 13 }}><span>{it.name}</span></span></span> }))

  return (
    <div className="sc-mocks">
      {/* HOME */}
      <Phone active="home" t={t} label="Home">
        <div className="sc-phone__bar"><Logo h={20} /><span className="sc-row" style={{ gap: 8 }}><Coins n="1,250" /><Avatar src={gem} size="sm" px={38} frame={{ src: fr[7].src, hole: fr[7].hole ?? .47 }} /></span></div>
        <div className="sc-phone__body">
          <div><span className="cx-overline">{t.evening}</span><h3 className="cx-h2" style={{ margin: '2px 0 0' }}>Player5446</h3></div>
          <div className="cx-card cx-card--featured cx-lit cx-brackets" style={{ padding: 14 }}>
            <div className="sc-row" style={{ justifyContent: 'space-between' }}><span className="cx-badge cx-badge--live">{t.live}</span><span className="cx-badge cx-badge--violet"><FlameIcon size={12} />7</span></div>
            <div className="cx-h4" style={{ margin: '8px 0 2px' }}>{t.daily}</div>
            <p className="cx-small" style={{ margin: '0 0 10px' }}>{t.dailyTxt}</p>
            <button className="cx-btn cx-btn--primary cx-btn--sm" tabIndex={-1}>{t.play}</button>
          </div>
          <Sh title={t.featured} action={t.seeAll} rtl={rtl} />
          <div style={{ marginTop: -6 }}><CoverFlow items={games} rtl={rtl} label={t.featured} w={156} h={98} compact /></div>
          <div className="sc-row" style={{ gap: 10, flexWrap: 'nowrap' }}>
            <div className="cx-card" style={{ flex: 1, padding: 12 }}><span className="cx-caption">{t.score}</span><b className="cx-num" style={{ display: 'block', fontSize: 22, fontFamily: 'var(--cx-font-head)' }}>12,480</b></div>
            <div className="cx-card" style={{ flex: 1, padding: 12 }}><span className="cx-caption">{t.streak}</span><b className="cx-num" style={{ display: 'block', fontSize: 22, fontFamily: 'var(--cx-font-head)' }}>7</b></div>
          </div>
        </div>
      </Phone>

      {/* GAMES */}
      <Phone active="games" t={t} label="Games">
        <div className="sc-phone__bar"><div className="cx-sh cx-sh--page"><div className="cx-sh__lead"><span className="cx-sh__tick" /><h3 className="cx-sh__title" style={{ fontSize: 24 }}>{t.games}</h3></div></div><Coins n="1,250" /></div>
        <div className="sc-phone__body">
          <div className="cx-input-wrap"><SearchIcon /><input className="cx-input" placeholder={t.search} tabIndex={-1} readOnly /></div>
          <div style={{ marginTop: -4 }}><CoverFlow items={cats} rtl={rtl} label={t.categories} w={118} h={132} start={1} compact /></div>
          <Sh title={t.all} rtl={rtl} />
          <div className="cx-grid" style={{ gridTemplateColumns: 'repeat(2, minmax(0,1fr))', gap: 10, marginTop: -4 }}>
            <GameCard g={GAMES[0]} t={t} fav onFav={() => undefined} /><GameCard g={GAMES[1]} t={t} fav={false} onFav={() => undefined} />
            <GameCard g={GAMES[2]} t={t} fav={false} onFav={() => undefined} /><GameCard g={GAMES[3]} t={t} fav={false} onFav={() => undefined} />
          </div>
        </div>
      </Phone>

      {/* STORE */}
      <Phone active="store" t={t} label="Store">
        <div className="sc-phone__bar"><div className="cx-sh cx-sh--page"><div className="cx-sh__lead"><span className="cx-sh__tick" /><h3 className="cx-sh__title" style={{ fontSize: 24 }}>{t.store}</h3></div></div><Coins n="1,250" /></div>
        <div className="sc-phone__body">
          <div className="cx-segmented" role="tablist" style={{ justifySelf: 'start' }}>{[t.avatars, t.frames].map((l, i) => <span key={l} role="tab" aria-selected={i === 0} className="cx-segmented__item" style={{ display: 'grid', alignItems: 'center' }}>{l}</span>)}</div>
          <div className="cx-shelf cx-shelf--mythos" style={{ padding: 12, gap: 10 }}>
            <div className="cx-shelf__fan">{my.slice(0, 3).map(i => <Avatar key={i.id} src={i.src} size="xs" ring />)}</div>
            <div className="cx-shelf__text"><span className="cx-shelf__kicker">{t.collection}</span><h3 className="cx-shelf__title" style={{ fontSize: 19 }}>Mythos</h3><p className="cx-shelf__meta" style={{ margin: '2px 0 0' }}>12 {t.nAvatars} · 3 {t.ownedOf}</p></div>
          </div>
          <div style={{ marginTop: -4 }}>
            <CoverFlow items={av} rtl={rtl} label="Mythos" w={124} h={140} start={2} compact
              caption={(it, i) => <><h3 style={{ fontSize: 17 }}>{it.label}</h3>{my[i].state === 'buy' ? <button className="cx-btn cx-btn--violet cx-btn--sm" tabIndex={-1}>{t.buy} <img src={img('coins/gold.webp')} alt="" width={16} height={16} /> {my[i].price}</button> : my[i].state === 'owned' ? <button className="cx-btn cx-btn--primary cx-btn--sm" tabIndex={-1}>{t.equip}</button> : <span className="cx-badge cx-badge--solid"><CheckIcon size={13} />{t.equipped}</span>}</>} />
          </div>
          <div className="cx-shelf cx-shelf--pantheon" style={{ padding: 12, gap: 10 }}>
            <div className="cx-shelf__text"><span className="cx-shelf__kicker">{t.collection}</span><h3 className="cx-shelf__title" style={{ fontSize: 19 }}>Pantheon</h3></div>
          </div>
        </div>
      </Phone>
    </div>
  )
}
