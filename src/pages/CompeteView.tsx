import { useEffect, useState } from 'react'
import { Play } from 'lucide-react'
import { FavStar, flipFav } from '../features/FavStar'
import { dayKey, todayOnline, todaySolo, type Ctx } from '../features/Sections'
import { asLang } from '../features/legalMeta'
import { Cover } from './GameTile'
import { askRankingTab, type RankId } from './rankNav'
import { marketText } from './marketText'
import { DESC } from './pageText'
import '../design/gaming.css'
import './pages.css'
import './market.css'

// Hours and minutes until the next 00:00 UTC, when the two daily challenges change.
const untilReset = () => {
  const n = new Date(), next = Date.UTC(n.getUTCFullYear(), n.getUTCMonth(), n.getUTCDate() + 1)
  const mins = Math.max(0, Math.ceil((next - n.getTime()) / 60000))
  return { h: Math.floor(mins / 60), m: mins % 60 }
}

// Compete: today's two challenges, how they work, and shortcuts to the rankings.
// Nothing here is live data: the challenges come from the date, the score is the player's own. The app has no player counts, so none are shown.
export function CompeteView({ save, setSave, open, go, t, lang }: Ctx) {
  const m = marketText(lang), L = asLang(lang), rtl = lang === 'AR'
  const solo = todaySolo(), onl = todayOnline()
  const soloScore = save.daily.date === dayKey() ? save.daily.score : 0
  const favs = save.favs ?? []
  const [left, setLeft] = useState(untilReset)
  useEffect(() => { const id = window.setInterval(() => setLeft(untilReset()), 20000); return () => window.clearInterval(id) }, [])

  const card = (g: typeof solo, kind: 'solo' | 'online') => (
    <article className={'cx-card cx-card--featured pg-challenge pg-challenge--' + kind} data-challenge={kind}>
      <div className="pg-challenge__cover">
        <button type="button" className="pg-challenge__img" onClick={() => open(g.id)} aria-label={`${kind === 'solo' ? m.solo : m.online}: ${g.name}`}><Cover id={g.id} /></button>
        <span className="pg-challenge__tag"><span className="cx-badge cx-badge--solid">{kind === 'solo' ? m.solo : m.online}</span></span>
        <FavStar className="fav-cover pg-fav" lang={lang} on={favs.includes(g.id)} onToggle={() => setSave(o => ({ ...o, favs: flipFav(o.favs, g.id) }))} />
      </div>
      <div className="pg-challenge__body">
        <h2 className="pg-challenge__name">{g.name}</h2>
        <p className="pg-note">{DESC[g.id]?.[L] ?? ''}</p>
        <p className="pg-challenge__hint">{kind === 'solo' ? m.soloHint : m.onlineHint}</p>
        {kind === 'solo' && <p className="pg-note pg-challenge__score">{soloScore > 0 ? <>{m.bestToday} <b className="cx-num pg-best">{soloScore.toLocaleString('en-US')}</b></> : m.notYet}</p>}
        <button type="button" className="cx-btn cx-btn--primary" onClick={() => open(g.id)}><Play size={15} fill="currentColor" aria-hidden="true" /> {kind === 'solo' ? m.play : m.playOnline}</button>
      </div>
    </article>
  )

  const go2 = (id: RankId) => { askRankingTab(id); go('Ranking') }
  const boards: [RankId, string][] = [['solo', m.rkSolo], ['online', m.rkOnline], ['allSolo', m.rkAllSolo], ['allOnline', m.rkAllOnline]]
  const hints: Record<RankId, string> = { solo: m.rkToday, online: m.rkToday, allSolo: m.rkAllS, allOnline: m.rkAllO }

  return (
    <div className="pg pg-compete" dir={rtl ? 'rtl' : 'ltr'}>
      <header className="cx-sh cx-sh--page">
        <div className="cx-sh__lead"><span className="cx-sh__tick" /><div><h1 className="cx-sh__title">{t('compete')}</h1><p className="cx-sh__sub">{m.competeSub}</p></div></div>
      </header>

      <div className="cx-card pg-reset" role="timer" aria-label={m.resetsIn}>
        <span className="pg-reset__lbl">{m.resetsIn}</span>
        <b className="pg-reset__time cx-num">{left.h}<small>{m.hUnit}</small> {String(left.m).padStart(2, '0')}<small>{m.mUnit}</small></b>
        <span className="cx-badge cx-badge--cyan">UTC 00:00</span>
      </div>

      <section className="pg-challenges" aria-label={t('compete')}>
        {card(solo, 'solo')}
        {card(onl, 'online')}
      </section>

      <section className="cx-card pg-how" aria-labelledby="pg-how-h">
        <h2 id="pg-how-h" className="pg-h3">{m.howTitle}</h2>
        <ul className="pg-how__list">
          <li>{m.how1}</li><li>{m.how2}</li><li>{m.how3}</li><li>{m.how4}</li>
        </ul>
      </section>

      <section aria-labelledby="pg-rk-h">
        <div className="cx-sh"><div className="cx-sh__lead"><span className="cx-sh__tick" /><div><h2 id="pg-rk-h" className="cx-sh__title">{m.rankTitle}</h2><p className="cx-sh__sub">{m.rankSub}</p></div></div></div>
        <div className="pg-rkgo">
          {boards.map(([id, label]) => (
            <button key={id} type="button" className="pg-rkgo__item" data-board={id} onClick={() => go2(id)}>
              <span className="pg-rkgo__name">{label}</span>
              <span className="pg-rkgo__hint">{hints[id]}</span>
              <span className="pg-rkgo__go">{m.viewRank}<span aria-hidden="true" className={'pg-chev' + (rtl ? ' flip' : '')}>›</span></span>
            </button>
          ))}
        </div>
      </section>
    </div>
  )
}
