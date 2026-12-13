import { useEffect, useRef, useState } from 'react'
import { CoinAmount } from '../features/Coin'
import type { BoardRow } from '../features/cloud'
import { dayKey, todayOnline, todaySolo, type Ctx } from '../features/Sections'
import { marketText } from './marketText'
import { takeRankingTab, type RankId } from './rankNav'
import '../design/gaming.css'
import './pages.css'
import './market.css'

// Ranking: a podium for the top three, then the rest of the board, and a clear "you are here".
// Every row comes from the server's leaderboards. There is no made-up player: signed out (or while loading) nothing but the player's own score is shown.
type Row = { key: string; name: string; sub: string; score: number; coins: number | null; me: boolean }

const initial = (name: string) => (name.trim().match(/[\p{L}\p{N}]/u)?.[0] ?? '?').toUpperCase()

export function RankingView({ save, t, lang, cloud }: Ctx) {
  const m = marketText(lang), rtl = lang === 'AR', solo = todaySolo(), onl = todayOnline(), day = dayKey()
  const [tab, setTab] = useState<RankId>(() => takeRankingTab() ?? 'solo')
  const [live, setLive] = useState<BoardRow[] | null>(null)
  const list = useRef<HTMLDivElement | null>(null)
  useEffect(() => {
    setLive(null)
    if (!cloud.email) return
    let off = false
    const q = tab === 'solo' ? cloud.board(solo.id) : tab === 'online' ? cloud.boardOnline(onl.id) : cloud.boardGlobal(tab === 'allSolo' ? 'solo' : 'online')
    q.then(r => { if (!off) setLive(r) })
    return () => { off = true }
  }, [cloud.email, tab, solo.id, onl.id, save.played]) // eslint-disable-line react-hooks/exhaustive-deps

  const mine = save.daily.date === day ? save.daily.score : 0
  const daily = tab === 'solo' || tab === 'online'
  // signed in: the server's rows. Signed out there is no ranking at all, only the player's own score on this device.
  const rows: Row[] = live ? live.map((r, i) => ({ key: r.username + i, name: r.aka || r.username, sub: r.wins != null ? `${r.wins} ${m.wins}` : '', score: r.score, coins: r.coins, me: r.is_me })) : []
  const ownScore = tab === 'solo' ? mine : tab === 'allSolo' ? save.xp : 0
  const loading = !!cloud.email && live === null
  const meIdx = rows.findIndex(r => r.me)

  const tabs: [RankId, string][] = [['solo', m.rkSolo], ['online', m.rkOnline], ['allSolo', m.rkAllSolo], ['allOnline', m.rkAllOnline]]
  const title = tab === 'solo' ? `${m.rkSolo} · ${solo.name}` : tab === 'online' ? `${m.rkOnline} · ${onl.name}` : tab === 'allSolo' ? m.rkAllSolo : m.rkAllOnline
  const hint = daily ? m.rkToday : tab === 'allSolo' ? m.rkAllS : m.rkAllO

  const showMe = () => {
    const el = list.current?.querySelector<HTMLElement>('[data-me="true"]')
    el?.scrollIntoView({ block: 'center', behavior: 'smooth' }); el?.focus({ preventScroll: true })
  }

  const pos = (n: number) => <span className={'pg-pos' + (n <= 3 ? ` pg-pos--${n}` : '')} aria-label={String(n)}>{n}</span>
  const end = (r: Row) => (
    <span className="cx-rank__end"><span className="cx-rank__score">{r.score.toLocaleString('en-US')} <small className="pg-pts">{m.pts}</small></span>
      {r.coins !== null && <span className="cx-rank__sub pg-rowcoin"><CoinAmount n={r.coins} lang={lang} size={14} /></span>}</span>
  )
  const top = rows.slice(0, 3), rest = rows.slice(3)
  // podium order on screen: 2nd, 1st, 3rd
  const slots = [top[1] && { r: top[1], n: 2 }, top[0] && { r: top[0], n: 1 }, top[2] && { r: top[2], n: 3 }].filter(Boolean) as { r: Row; n: number }[]

  return (
    <div className="pg pg-ranking" dir={rtl ? 'rtl' : 'ltr'}>
      <header className="cx-sh cx-sh--page">
        <div className="cx-sh__lead"><span className="cx-sh__tick" /><h1 className="cx-sh__title">{t('ranking')}</h1></div>
      </header>

      <div className="pg-rktabs">
        <div className="cx-segmented" role="tablist" aria-label={t('ranking')}>
          {tabs.map(([id, label]) => <button key={id} type="button" role="tab" id={`pg-rt-${id}`} aria-selected={tab === id} data-tab={id} className="cx-segmented__item" onClick={() => setTab(id)}>{label}</button>)}
        </div>
      </div>

      <section role="tabpanel" aria-labelledby={`pg-rt-${tab}`} className="pg-rkpanel">
        <div className="pg-rkhead">
          <h2 className="pg-h3 pg-rktitle">{title}</h2>
          <p className="pg-note">{hint}{rows.length > 0 && cloud.email && <> · {m.players(rows.length)}</>}</p>
        </div>

        {/* where the player stands */}
        {!cloud.email && ownScore > 0 && (
          <div className="cx-card pg-you on"><div><span className="cx-overline">{m.yourScore}</span><p className="pg-you__line cx-num">{ownScore.toLocaleString('en-US')} <small className="pg-pts">{m.pts}</small></p></div></div>
        )}

        {!loading && cloud.email && (
          <div className={'cx-card pg-you' + (meIdx >= 0 ? ' on' : '')} data-you>
            <div>
              <span className="cx-overline">{m.yourPos}</span>
              <p className="pg-you__line">{meIdx >= 0 ? m.youAre.replace('{n}', String(meIdx + 1)) : m.notOn}</p>
              {(meIdx >= 0 || (tab === 'solo' && mine > 0)) && <p className="pg-note">{m.yourScore}: <b className="cx-num pg-best">{(meIdx >= 0 ? rows[meIdx].score : mine).toLocaleString('en-US')}</b> {m.pts}</p>}
            </div>
            {meIdx >= 0 && rows.length > 1 && <button type="button" className="cx-btn cx-btn--secondary cx-btn--sm" onClick={showMe}>{m.showMe}</button>}
          </div>
        )}

        {loading && <div className="pg-skel" role="status" aria-label={m.loading}>{[0, 1, 2, 3, 4].map(i => <span key={i} className="pg-skel__row" />)}</div>}

        {!loading && rows.length === 0 && <div className="cx-empty"><p className="pg-note">{cloud.email ? (daily ? m.noneToday : m.noneAll) : m.signIn}</p></div>}

        {!loading && rows.length > 0 && (
          <div ref={list}>
            {slots.length > 0 && (
              <ol className={'pg-podium pg-podium--' + slots.length} aria-label={m.podium}>
                {slots.map(({ r, n }) => (
                  <li key={r.key} className={`pg-pod pg-pod--${n}` + (r.me ? ' me' : '')} data-me={r.me ? 'true' : undefined} tabIndex={r.me ? -1 : undefined}>
                    <span className="pg-pod__who">
                      <span className="pg-initial" aria-hidden="true">{initial(r.name)}</span>
                      {pos(n)}
                      <b className="pg-pod__name">{r.name}</b>
                      {r.me && <span className="cx-badge cx-badge--solid">{m.you}</span>}
                      <span className="pg-pod__score cx-num">{r.score.toLocaleString('en-US')} <small>{m.pts}</small></span>
                      {r.sub && <small className="pg-pod__sub">{r.sub}</small>}
                      {r.coins !== null && <span className="pg-pod__coin"><CoinAmount n={r.coins} lang={lang} size={14} /></span>}
                    </span>
                    <span className="pg-pod__base" aria-hidden="true" />
                  </li>
                ))}
              </ol>
            )}
            {rest.length > 0 && (
              <ol className="cx-rank-list pg-rest" start={4}>
                {rest.map((r, i) => (
                  <li key={r.key} className={'cx-rank' + (r.me ? ' cx-rank--me' : '')} data-me={r.me ? 'true' : undefined} tabIndex={r.me ? -1 : undefined}>
                    <span className="cx-rank__pos">{i + 4}</span>
                    <span className="cx-avatar cx-avatar--sm" aria-hidden="true"><span className="cx-avatar__disc pg-initial">{initial(r.name)}</span></span>
                    <span className="cx-rank__who"><span className="cx-rank__name">{r.name}{r.me && <> <span className="cx-badge cx-badge--solid pg-youtag">{m.you}</span></>}</span>{r.sub && <span className="cx-rank__sub">{r.sub}</span>}</span>
                    {end(r)}
                  </li>
                ))}
              </ol>
            )}
          </div>
        )}
              </section>
    </div>
  )
}
