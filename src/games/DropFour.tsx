import { useEffect, useState, type CSSProperties } from 'react'
import { Shell, withReplay, type P } from './shared'
import { Menu, PCOL, PSYM, Result, isBot, playerName, useReport, type Cfg } from './VersusKit'
import { C4C, C4R, c4Choose, c4Full, c4Line, c4New, c4Row } from './versusEngines'
import { fmt, vt } from './versusText'
import { supabase } from '../lib/supabase'
import DropFourOnline from './DropFourOnline'

// Drop Four: seven columns, six rows. Against the computer (three levels) or two people on one device.
function Game({ lang, onComplete, onExit, signedIn, claimOnline }: P) {
  const t = vt(lang)
  const [cfg, setCfg] = useState<Cfg | null>(null)
  const [board, setBoard] = useState(c4New), [turn, setTurn] = useState(0)
  const [line, setLine] = useState<number[] | null>(null), [last, setLast] = useState(-1), [done, setDone] = useState(false), [draw, setDraw] = useState(false)
  const { report, reset } = useReport(onComplete)
  const [online, setOnline] = useState(0), [note, setNote] = useState('') // online: 0 = off, otherwise a counter that restarts the search

  const place = (col: number) => {
    if (!cfg || done) return
    const row = c4Row(board, col)
    if (row < 0) return
    const b = board.slice(); b[row * C4C + col] = turn + 1
    setBoard(b); setLast(row * C4C + col)
    const ln = c4Line(b, row, col)
    if (ln) { setLine(ln); setDone(true); report(cfg, turn === 0 ? [1, 0] : [0, 1]) }
    else if (c4Full(b)) { setDraw(true); setDone(true); report(cfg, [0, 0]) }
    else setTurn(1 - turn)
  }
  // the computer plays its move after a short pause
  useEffect(() => {
    if (!cfg || done || !isBot(cfg, turn)) return
    const id = setTimeout(() => place(c4Choose(board, turn + 1, cfg.level, Math.random)), 550)
    return () => clearTimeout(id)
  }) // eslint-disable-line react-hooks/exhaustive-deps

  const start = (c: Cfg) => { setNote(''); reset(); setCfg(c); setBoard(c4New()); setTurn(0); setLine(null); setLast(-1); setDone(false); setDraw(false) }
  if (online) return (
    <DropFourOnline key={online} lang={lang} claim={(id, est) => claimOnline?.(id, est)} onAgain={() => setOnline(o => o + 1)} onMenu={() => setOnline(0)}
      onBot={() => { setOnline(0); start({ mode: 'bot', level: 1, n: 2 }); setNote(t.noOpp) }} />
  )
  if (!cfg) return <Menu lang={lang} title={t.cT} hint={t.cH} maxPlayers={2} onStart={start} onExit={onExit} online={supabase ? { signedIn: !!signedIn, start: () => setOnline(1) } : undefined} />

  const humanTurn = !done && !isBot(cfg, turn)
  const status = done ? '' : humanTurn && cfg.mode === 'bot' ? t.yourTurn : fmt(t.turnOf, { n: playerName(lang, cfg, turn) })
  const points = draw ? [0, 0] : turn === 0 ? [1, 0] : [0, 1]
  return (
    <Shell lang={lang} title={t.cT} hint={t.cH} stats="" onExit={() => setCfg(null)}>
      {note && <p className="vs-note">{note}</p>}
      <div className="vs-turn" style={{ color: PCOL[turn] }}>{done ? ' ' : `${PSYM[turn]} ${status}`}</div>
      <div className="c4-board" dir="ltr">
        {Array.from({ length: C4C }, (_, col) => (
          <button key={col} className="c4-col" disabled={!humanTurn || c4Row(board, col) < 0} onClick={() => place(col)} aria-label={`${col + 1}`}>
            {Array.from({ length: C4R }, (_, r) => {
              const i = r * C4C + col, v = board[i]
              return <i key={r} className={'c4-cell' + (v ? ' p' + v : '') + (line?.includes(i) ? ' win' : '') + (i === last ? ' last' : '')} style={{ '--r': r } as CSSProperties}>{v ? PSYM[v - 1] : ''}</i>
            })}
          </button>
        ))}
      </div>
      {done && <Result lang={lang} cfg={cfg} points={points} onAgain={() => start(cfg)} onMenu={() => setCfg(null)} />}
    </Shell>
  )
}
export default withReplay(Game)
