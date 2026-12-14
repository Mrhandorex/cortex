import { Flame, Play, Zap, ChevronRight, Target } from 'lucide-react'
import { CoverFlow, type FlowItem } from '../design/CoverFlow'
import { img, cssv } from '../design/parts'
import { Coin, coinAmount } from '../features/Coin'
import { ShareCard } from '../features/Referral'
import { LEGAL_LINKS, asLang } from '../features/legalMeta'
import { flipFav } from '../features/FavStar'
import { META, STREAK_BONUS, ONLINE_GAMES, dayKey, liveStreak, todayOnline, todaySolo, type Ctx } from '../features/Sections'
import { DAILY_GOAL, type Activity } from '../features/activity'
import { GameTile, Cover, catOf } from './GameTile'
import { askGamesCategory } from './gamesNav'
import { CAT_ORDER, DESC, pageText } from './pageText'
import '../design/gaming.css'
import './pages.css'

type Props = Ctx & { activity: Activity }

// Home. Every number on this page comes from the player's own save or from this device's activity counters.
export function HomePage({ save, setSave, activity, lang, t, open, go, cloud, notify }: Props) {
  const pt = pageText(lang), rtl = lang === 'AR', L = asLang(lang)
  const favs = save.favs ?? []
  const toggleFav = (id: string) => setSave(o => ({ ...o, favs: flipFav(o.favs, id) }))
  const best = (id: string) => save.best[id] ?? 0

  // today's two challenges (the same for everyone, picked by the day)
  const solo = todaySolo(), onl = todayOnline()
  const soloScore = save.daily.date === dayKey() ? save.daily.score : 0

  // daily goal and streak
  const goal = DAILY_GOAL, done = Math.min(activity.games, goal), pct = Math.round(done / goal * 100)
  const streak = liveStreak(save), playedToday = save.lastDay === dayKey()
  const marks = Object.keys(STREAK_BONUS).map(Number).sort((a, b) => a - b)
  const nextMark = marks.find(m => m > streak)
  const streakLine = streak === 0 ? pt.streakNone : playedToday ? pt.streakDone : pt.streakKeep
  const coins = coinAmount(save.coins)

  // featured: the two daily challenges first, then favourites, then the rest (8 at most)
  const order = [...new Set([solo.id, onl.id, ...favs, ...META.map(m => m.id)])].filter(id => META.some(m => m.id === id)).slice(0, 8)
  const byId = (id: string) => META.find(m => m.id === id)!
  const dailyOf = (id: string) => (id === solo.id ? 'solo' : id === onl.id ? 'online' : null)
  const items: FlowItem[] = order.map(id => {
    const g = byId(id), d = dailyOf(id)
    return {
      id, label: g.name,
      face: <span className="cx-flow__face"><img src={img(`games/${id}.webp`)} alt="" draggable={false} /><span className="cx-flow__scrim" />
        <span className="cx-flow__label"><span>{g.name}</span><small>{d ? (d === 'solo' ? pt.dailySolo : pt.dailyOnline) : pt.cat[catOf(g.tag)]}</small></span></span>,
    }
  })

  const catCount = (c: string) => META.filter(m => m.tag === c).length
  const multi = META.filter(m => ONLINE_GAMES.includes(m.id))
  const singles = META.filter(m => !ONLINE_GAMES.includes(m.id))
  const tile = (g: typeof META[number]) => (
    <GameTile key={g.id} g={g} lang={lang} best={best(g.id)} daily={dailyOf(g.id)} fav={favs.includes(g.id)} onOpen={() => open(g.id)} onFav={() => toggleFav(g.id)} />
  )
  const goGames = () => { go('Games') }

  return (
    <div className="pg pg-home" dir={rtl ? 'rtl' : 'ltr'}>
      {/* hero: greeting and the three numbers that matter */}
      <section className="cx-card cx-card--hero cx-brackets pg-hero" aria-labelledby="pg-hello">
        <div className="pg-hero__copy">
          <h1 id="pg-hello" className="pg-hello">{t('welcome')}</h1>
          <p className="pg-tag">{pt.sub}</p>
        </div>
        <div className="pg-stats">
          <div className="cx-stat">
            <span className="cx-stat__icon"><Zap size={20} /></span>
            <div className="pg-stat__txt"><span className="cx-stat__label">{pt.brainScore}</span><b className="cx-stat__value">{save.xp.toLocaleString('en-US')}</b>
              <span className={'pg-trend' + (activity.weekXp > 0 ? ' up' : '')}>{activity.weekXp > 0 ? `+${activity.weekXp.toLocaleString('en-US')} ${pt.thisWeek}` : pt.noWeek}</span></div>
          </div>
          <div className="cx-stat">
            <span className="cx-stat__icon cx-stat__icon--warning"><Coin tier={coins.tier} size={28} /></span>
            <div className="pg-stat__txt"><span className="cx-stat__label">{pt.mindCoins}</span><b className="cx-stat__value">{coins.text}</b></div>
          </div>
          <div className="cx-stat">
            <span className="cx-stat__icon cx-stat__icon--violet"><Flame size={20} /></span>
            <div className="pg-stat__txt"><span className="cx-stat__label">{pt.streak}</span><b className="cx-stat__value">{streak}</b><span className="pg-trend">{streakLine}</span></div>
          </div>
        </div>
      </section>

      {/* today: daily goal and streak bonuses */}
      <section className="cx-card pg-today" aria-labelledby="pg-today-h">
        <div className="pg-goal">
          <div className="cx-ring" style={cssv({ '--p': pct, '--size': '72px' })} role="img" aria-label={`${done} / ${goal}`}><span>{done}/{goal}</span></div>
          <div>
            <h2 id="pg-today-h" className="pg-h3"><Target size={16} aria-hidden="true" /> {pt.goalTitle}</h2>
            <p className="pg-note">{pt.goalLine.replace('{g}', String(goal))}</p>
            {activity.games >= goal && <span className="cx-badge cx-badge--success">{pt.goalDone}</span>}
          </div>
        </div>
        <div className="pg-streak">
          <p className="pg-note pg-note--lead">
            {nextMark
              ? <>{pt.streakNext.replace('{n}', String(nextMark))} <span className="pg-bonus"><Coin tier="silver" size={16} />+{STREAK_BONUS[nextMark]}</span></>
              : pt.streakTop}
          </p>
          <ul className="pg-marks" aria-label={pt.streak}>
            {marks.map(m => (
              <li key={m} className={'pg-mark' + (streak >= m ? ' on' : '')}>
                <b className="cx-num">{m}</b><span>{pt.days}</span>
                <span className="pg-mark__r"><Coin tier="silver" size={14} />+{STREAK_BONUS[m]}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* daily challenges */}
      <section aria-labelledby="pg-daily-h">
        <div className="cx-sh"><div className="cx-sh__lead"><span className="cx-sh__tick" /><div><h2 id="pg-daily-h" className="cx-sh__title">{pt.dailyTitle}</h2><p className="cx-sh__sub">{pt.dailySub}</p></div></div>
          <button type="button" className="cx-sh__action" onClick={() => go('Compete')}>{pt.seeAll}<span className={rtl ? 'cx-flip' : ''}><ChevronRight size={18} /></span></button></div>
        <div className="pg-dailies">
          {([[solo, 'solo', pt.dailySolo], [onl, 'online', pt.dailyOnline]] as const).map(([g, kind, label]) => (
            <div key={kind} className="cx-card cx-card--featured pg-daily">
              <button type="button" className="pg-daily__cover" onClick={() => open(g.id)} aria-label={`${label}: ${g.name}`}><Cover id={g.id} /></button>
              <div className="pg-daily__body">
                <span className="cx-badge cx-badge--solid">{label}</span>
                <h3 className="pg-daily__name">{g.name}</h3>
                <p className="pg-note">{kind === 'solo' ? (soloScore > 0 ? <>{pt.bestToday} <b className="cx-num pg-best">{soloScore.toLocaleString('en-US')}</b></> : pt.notYetToday) : (DESC[g.id]?.[L] ?? '')}</p>
                <button type="button" className="cx-btn cx-btn--primary" onClick={() => open(g.id)}><Play size={15} fill="currentColor" aria-hidden="true" /> {pt.play}</button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* featured games: 3D cover flow */}
      <section aria-labelledby="pg-feat-h">
        <div className="cx-sh"><div className="cx-sh__lead"><span className="cx-sh__tick" /><div><h2 id="pg-feat-h" className="cx-sh__title">{pt.featured}</h2><p className="cx-sh__sub">{pt.featuredSub}</p></div></div>
          <button type="button" className="cx-sh__action" onClick={goGames}>{pt.seeAll}<span className={rtl ? 'cx-flip' : ''}><ChevronRight size={18} /></span></button></div>
        <CoverFlow items={items} rtl={rtl} label={pt.featured} w={224} h={140} onOpen={it => open(it.id)}
          caption={(it, i) => { const g = byId(it.id); return <><h3>{it.label}</h3><p>{pt.cat[catOf(g.tag)]}{best(it.id) > 0 && <> · {pt.best} <b className="cx-num pg-best">{best(it.id).toLocaleString('en-US')}</b></>}</p>
            <button type="button" className="cx-btn cx-btn--primary cx-btn--sm" data-flow-play={i} onClick={() => open(it.id)}>{pt.play}</button></> }} />
      </section>

      {/* categories */}
      <section aria-labelledby="pg-cats-h">
        <div className="cx-sh"><div className="cx-sh__lead"><span className="cx-sh__tick" /><div><h2 id="pg-cats-h" className="cx-sh__title">{pt.categories}</h2><p className="cx-sh__sub">{pt.categoriesSub}</p></div></div></div>
        <div className="pg-cats">
          {CAT_ORDER.map(c => {
            const first = META.find(m => m.tag === c)!
            return (
              <button key={c} type="button" className="pg-cat" onClick={() => { askGamesCategory(c); go('Games') }} aria-label={`${pt.cat[c]}, ${pt.count(catCount(c))}`}>
                <span className="pg-cat__img"><Cover id={first.id} /></span>
                <span className="pg-cat__txt"><b>{pt.cat[c]}</b><small>{pt.count(catCount(c))}</small></span>
              </button>
            )
          })}
        </div>
      </section>

      <section aria-labelledby="pg-multi-h">
        <div className="cx-sh"><div className="cx-sh__lead"><span className="cx-sh__tick" /><h2 id="pg-multi-h" className="cx-sh__title">{pt.multi}</h2></div></div>
        <div className="cx-grid pg-grid">{multi.map(tile)}</div>
      </section>

      <section aria-labelledby="pg-solo-h">
        <div className="cx-sh"><div className="cx-sh__lead"><span className="cx-sh__tick" /><h2 id="pg-solo-h" className="cx-sh__title">{pt.solo}</h2></div></div>
        <div className="cx-grid pg-grid">{singles.map(tile)}</div>
      </section>

      <ShareCard cloud={cloud} lang={lang} notify={notify} />

      <footer className="page-footer"><span>© 2026 CORTEX · <a href="#privacy">{LEGAL_LINKS[L].privacy}</a> · <a href="#terms">{LEGAL_LINKS[L].terms}</a></span><span>{pt.footA}</span><span>{pt.footB}</span></footer>
    </div>
  )
}
