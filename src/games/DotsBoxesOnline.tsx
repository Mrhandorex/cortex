import { PCOL, PSYM } from './VersusKit'
import { DB_C, DB_E, DB_H, DB_R } from './versusEngines'
import { OnlineEnd, OnlineGate, useOnlineMatch } from './onlineKit'
import { Shell, type Lang } from './shared'
import { fmt, vt } from './versusText'

const S = 70, PAD = 22, W = DB_C * S + PAD * 2, H = DB_R * S + PAD * 2
const seg = (e: number) => {
  if (e < DB_H) { const r = Math.floor(e / DB_C), c = e % DB_C; return { x1: PAD + c * S, y1: PAD + r * S, x2: PAD + (c + 1) * S, y2: PAD + r * S } }
  const k = e - DB_H, r = Math.floor(k / (DB_C + 1)), c = k % (DB_C + 1)
  return { x1: PAD + c * S, y1: PAD + r * S, x2: PAD + c * S, y2: PAD + (r + 1) * S }
}

// Dots and Boxes against a real player. The server holds the board (40 edges then 16 boxes) and checks every move.
export default function DotsBoxesOnline(p: { lang: Lang; claim: (id: string, est: number) => void; onAgain: () => void; onMenu: () => void }) {
  const t = vt(p.lang), o = useOnlineMatch('dots-boxes', p.claim), m = o.m
  const view = { lang: p.lang, title: t.dT, hint: t.dH, onAgain: p.onAgain, onMenu: p.onMenu }
  if (o.stage !== 'play' || !m) return <OnlineGate {...view} stage={o.stage === 'play' ? 'wait' : o.stage} searching={!!m} waitLeft={o.waitLeft} />

  const me = o.me, edges = Array.from(m.board.slice(0, DB_E), Number), boxes = Array.from(m.board.slice(DB_E), Number)
  const oppName = (me === 1 ? m.n2 : m.n1) || fmt(t.plr, { n: 3 - me })
  const done = m.status === 'done', mine = m.turn === me, canDraw = !done && mine && !o.busy
  const mineCount = boxes.filter(b => b === me).length, oppCount = boxes.filter(b => b === 3 - me).length
  return (
    <Shell lang={p.lang} title={t.dT} hint={t.dH} stats="" onExit={() => o.leave(p.onMenu)} swipe={false}>
      <div className="vs-chips">
        <span className={'vs-chip' + (!done && mine ? ' on' : '')} style={{ borderColor: PCOL[me - 1], color: PCOL[me - 1] }}>{PSYM[me - 1]} {t.you} · {mineCount}</span>
        <span className={'vs-chip' + (!done && !mine ? ' on' : '')} style={{ borderColor: PCOL[2 - me], color: PCOL[2 - me] }}>{PSYM[2 - me]} {oppName} · {oppCount}</span>
      </div>
      <div className="vs-turn" style={{ color: PCOL[m.turn - 1] }}>{done ? ' ' : `${PSYM[m.turn - 1]} ${mine ? t.yourTurn : fmt(t.oppMove, { n: oppName })} · ${fmt(t.secs, { s: o.turnLeft })}`}</div>
      <svg className="db-board" viewBox={`0 0 ${W} ${H}`} role="group">
        {boxes.map((own, b) => own ? <g key={b}><rect x={PAD + (b % DB_C) * S + 4} y={PAD + Math.floor(b / DB_C) * S + 4} width={S - 8} height={S - 8} rx="8" fill={PCOL[own - 1]} opacity=".22" />
          <text x={PAD + (b % DB_C) * S + S / 2} y={PAD + Math.floor(b / DB_C) * S + S / 2 + 8} textAnchor="middle" fontSize="24" fill={PCOL[own - 1]}>{PSYM[own - 1]}</text></g> : null)}
        {Array.from({ length: DB_E }, (_, e) => {
          const s = seg(e), own = edges[e]
          return (
            <g key={e}>
              <line {...s} stroke={own ? PCOL[own - 1] : 'rgba(160,190,240,.28)'} strokeWidth={own ? (e === m.last ? 8 : 6) : 3} strokeLinecap="round" strokeDasharray={own ? undefined : '2 8'} />
              {!own && canDraw && <line {...s} stroke="transparent" strokeWidth="34" style={{ cursor: 'pointer' }} onClick={() => o.act('play_edge', { p_edge: e })} />}
            </g>
          )
        })}
        {Array.from({ length: (DB_R + 1) * (DB_C + 1) }, (_, k) => <circle key={k} cx={PAD + (k % (DB_C + 1)) * S} cy={PAD + Math.floor(k / (DB_C + 1)) * S} r="6" fill="#e8f0ff" />)}
      </svg>
      {!done && <div className="mg-msg"><button className="mg-btn" onClick={o.resign}>{t.resign}</button></div>}
      {done && <OnlineEnd lang={p.lang} m={m} me={me} oppName={oppName} onAgain={p.onAgain} onMenu={p.onMenu} />}
    </Shell>
  )
}
