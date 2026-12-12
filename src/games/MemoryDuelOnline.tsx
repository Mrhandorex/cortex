import { useEffect, useState } from 'react'
import { PCOL, PSYM } from './VersusKit'
import { OnlineEnd, OnlineGate, useOnlineMatch } from './onlineKit'
import { Shell, type Lang } from './shared'
import { fmt, vt } from './versusText'

const FACES = ['🍎', '🚀', '🐱', '⚽', '🎸', '🌙', '🔑', '🍕']

// Memory Duel against a real player. The server shuffles the cards and keeps them secret: it only sends the face of a card that is turned up.
// A pair that does not match stays turned up on the server until the next flip; here it is hidden again after a moment.
export default function MemoryDuelOnline(p: { lang: Lang; claim: (id: string, est: number) => void; onAgain: () => void; onMenu: () => void }) {
  const t = vt(p.lang), o = useOnlineMatch('memory-duel', p.claim), m = o.m
  const pairKey = m && m.line.length ? `${m.moves}:${m.line.join(',')}` : ''
  const [hidKey, setHidKey] = useState('')
  useEffect(() => {
    if (!pairKey) return
    const id = setTimeout(() => setHidKey(pairKey), 1100)
    return () => clearTimeout(id)
  }, [pairKey])
  const view = { lang: p.lang, title: t.mT, hint: t.mH, onAgain: p.onAgain, onMenu: p.onMenu }
  if (o.stage !== 'play' || !m) return <OnlineGate {...view} stage={o.stage === 'play' ? 'wait' : o.stage} searching={!!m} waitLeft={o.waitLeft} />

  const me = o.me, oppName = (me === 1 ? m.n2 : m.n1) || fmt(t.plr, { n: 3 - me })
  const done = m.status === 'done', mine = m.turn === me
  const showingPair = !!pairKey && hidKey !== pairKey // the cards that did not match are still on show
  const up = (i: number) => m.board[i] !== '0' && !(m.line.includes(i) && !showingPair)
  const owner = (i: number) => Number(m.aux[i] ?? 0)
  const pairs = (k: number) => Array.from(m.aux).filter(c => Number(c) === k).length / 2
  const canFlip = !done && mine && !o.busy && !showingPair
  return (
    <Shell lang={p.lang} title={t.mT} hint={t.mH} stats="" onExit={() => o.leave(p.onMenu)} swipe={false}>
      <div className="vs-chips">
        <span className={'vs-chip' + (!done && mine ? ' on' : '')} style={{ borderColor: PCOL[me - 1], color: PCOL[me - 1] }}>{PSYM[me - 1]} {t.you} · {pairs(me)}</span>
        <span className={'vs-chip' + (!done && !mine ? ' on' : '')} style={{ borderColor: PCOL[2 - me], color: PCOL[2 - me] }}>{PSYM[2 - me]} {oppName} · {pairs(3 - me)}</span>
      </div>
      <div className="vs-turn" style={{ color: PCOL[m.turn - 1] }}>{done ? ' ' : `${PSYM[m.turn - 1]} ${mine ? t.yourTurn : fmt(t.oppMove, { n: oppName })} · ${fmt(t.secs, { s: o.turnLeft })}`}</div>
      <div className="md-grid" dir="ltr">
        {Array.from({ length: 16 }, (_, i) => {
          const shown = up(i), face = FACES[m.board.charCodeAt(i) - 97], own = owner(i)
          return (
            <button key={i} disabled={!canFlip || shown} className={'md-card' + (shown ? ' up' : '') + (own ? ' got' : '')}
              style={own ? { borderColor: PCOL[own - 1] } : undefined} onClick={() => o.act('flip_card', { p_card: i })} aria-label={shown ? face : '?'}>
              <span>{shown ? face : '?'}</span>
            </button>
          )
        })}
      </div>
      {!done && <div className="mg-msg"><button className="mg-btn" onClick={o.resign}>{t.resign}</button></div>}
      {done && <OnlineEnd lang={p.lang} m={m} me={me} oppName={oppName} onAgain={p.onAgain} onMenu={p.onMenu} />}
    </Shell>
  )
}
