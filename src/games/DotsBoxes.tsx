import { useEffect, useState } from 'react'
import { Shell, withReplay, type P } from './shared'
import { Menu, PCOL, PSYM, Result, isBot, playerName, useReport, type Cfg } from './VersusKit'
import { DB_C, DB_E, DB_H, DB_R, dbChoose, dbNew, dbPlay } from './versusEngines'
import { fmt, vt } from './versusText'
import { supabase } from '../lib/supabase'
import DotsBoxesOnline from './DotsBoxesOnline'

const S = 70, PAD = 22, W = DB_C * S + PAD * 2, H = DB_R * S + PAD * 2
const seg = (e: number) => {
  if (e < DB_H) { const r = Math.floor(e / DB_C), c = e % DB_C; return { x1: PAD + c * S, y1: PAD + r * S, x2: PAD + (c + 1) * S, y2: PAD + r * S } }
  const k = e - DB_H, r = Math.floor(k / (DB_C + 1)), c = k % (DB_C + 1)
  return { x1: PAD + c * S, y1: PAD + r * S, x2: PAD + c * S, y2: PAD + (r + 1) * S }
}

// Dots and Boxes: 4 x 4 boxes, two to four players (the others can be the computer).
function Game({ lang, onComplete, onExit, signedIn, claimOnline }: P) {
  const t = vt(lang)
  const [cfg, setCfg] = useState<Cfg | null>(null)
  const [st, setSt] = useState(dbNew), [turn, setTurn] = useState(0), [last, setLast] = useState(-1)
  const { report, reset } = useReport(onComplete)
  const [online, setOnline] = useState(0) // 0 = off, otherwise a counter that restarts the search
  const pts = (n: number, boxes: number[]) => Array.from({ length: n }, (_, i) => boxes.filter(b => b === i + 1).length)
  const over = !!cfg && st.boxes.every(b => b)

  const draw = (e: number) => {
    if (!cfg || over || st.edges[e]) return
    const m = dbPlay(st, e, turn + 1)
    setSt(m.s); setLast(e)
    if (m.s.boxes.every(b => b)) { report(cfg, pts(cfg.n, m.s.boxes)); return }
    if (!m.got) setTurn((turn + 1) % cfg.n)
  }
  useEffect(() => {
    if (!cfg || over || !isBot(cfg, turn)) return
    const id = setTimeout(() => draw(dbChoose(st, cfg.level, Math.random)), 600)
    return () => clearTimeout(id)
  }) // eslint-disable-line react-hooks/exhaustive-deps

  const start = (c: Cfg) => { reset(); setCfg(c); setSt(dbNew()); setTurn(0); setLast(-1) }
  if (online) return <DotsBoxesOnline key={online} lang={lang} claim={(id, est) => claimOnline?.(id, est)} onAgain={() => setOnline(o => o + 1)} onMenu={() => setOnline(0)} />
  if (!cfg) return <Menu lang={lang} title={t.dT} hint={t.dH} maxPlayers={4} onStart={start} onExit={onExit} online={supabase ? { signedIn: !!signedIn, start: () => setOnline(1) } : undefined} />

  const points = pts(cfg.n, st.boxes), humanTurn = !over && !isBot(cfg, turn)
  const status = humanTurn && cfg.mode === 'bot' ? t.yourTurn : fmt(t.turnOf, { n: playerName(lang, cfg, turn) })
  return (
    <Shell lang={lang} title={t.dT} hint={t.dH} stats="" onExit={() => setCfg(null)}>
      <div className="vs-chips">{points.map((v, i) => <span key={i} className={'vs-chip' + (!over && i === turn ? ' on' : '')} style={{ borderColor: PCOL[i], color: PCOL[i] }}>{PSYM[i]} {playerName(lang, cfg, i)} · {v}</span>)}</div>
      <div className="vs-turn" style={{ color: PCOL[turn] }}>{over ? ' ' : status}</div>
      <svg className="db-board" viewBox={`0 0 ${W} ${H}`} role="group">
        {st.boxes.map((o, b) => o ? <g key={b}><rect x={PAD + (b % DB_C) * S + 4} y={PAD + Math.floor(b / DB_C) * S + 4} width={S - 8} height={S - 8} rx="8" fill={PCOL[o - 1]} opacity=".22" />
          <text x={PAD + (b % DB_C) * S + S / 2} y={PAD + Math.floor(b / DB_C) * S + S / 2 + 8} textAnchor="middle" fontSize="24" fill={PCOL[o - 1]}>{PSYM[o - 1]}</text></g> : null)}
        {Array.from({ length: DB_E }, (_, e) => {
          const s = seg(e), o = st.edges[e]
          return (
            <g key={e}>
              <line {...s} stroke={o ? PCOL[o - 1] : 'rgba(160,190,240,.28)'} strokeWidth={o ? (e === last ? 8 : 6) : 3} strokeLinecap="round" strokeDasharray={o ? undefined : '2 8'} />
              {!o && humanTurn && <line {...s} stroke="transparent" strokeWidth="34" style={{ cursor: 'pointer' }} onClick={() => draw(e)} />}
            </g>
          )
        })}
        {Array.from({ length: (DB_R + 1) * (DB_C + 1) }, (_, k) => <circle key={k} cx={PAD + (k % (DB_C + 1)) * S} cy={PAD + Math.floor(k / (DB_C + 1)) * S} r="6" fill="#e8f0ff" />)}
      </svg>
      {cfg.mode === 'local' && !over && <p className="vs-note">{t.local}</p>}
      {over && <Result lang={lang} cfg={cfg} points={points} onAgain={() => start(cfg)} onMenu={() => setCfg(null)} />}
    </Shell>
  )
}
export default withReplay(Game)
