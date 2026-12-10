import { useEffect, useRef, useState } from 'react'
import { End, type P, Shell, tr, useClock, withReplay } from './shared'
import { CAP, type Move, type Tubes, canPour, colorsFor, isSolved, makeLevel, pour, solve } from './waterLogic'

// Water Pour: sort the liquid so every tube holds one colour. You can pour onto the same colour or into an empty tube.
// 4 minutes for as many levels as possible; every level adds a colour. A level is worth 100 + 10 per colour + a bonus for few moves.
// 2 hints (found by the solver), unlimited undo and restart.
const TOTAL = 240
const COLORS = ['#35d6e8', '#a78bfa', '#f5b94c', '#fb7185', '#4ade80', '#60a5fa', '#f472b6', '#fb923c']

function Game({ lang, onComplete, onExit, again }: P) {
  const t = tr(lang)
  const [phase, setPhase] = useState<'idle' | 'play' | 'over'>('idle')
  const [level, setLevel] = useState(1), [score, setScore] = useState(0), [hints, setHints] = useState(2)
  const [start, setStart] = useState<Tubes>(() => makeLevel(1)), [tubes, setTubes] = useState<Tubes>(start)
  const [hist, setHist] = useState<Tubes[]>([]), [sel, setSel] = useState<number | null>(null), [hint, setHint] = useState<Move | null>(null), [won, setWon] = useState(false)
  const alive = useRef(true)
  useEffect(() => { alive.current = true; return () => { alive.current = false } }, [])
  const clock = useClock(TOTAL, () => setPhase('over'))

  const begin = () => { setPhase('play'); clock.start() }
  const tap = (i: number) => {
    if (phase !== 'play' || won) return
    setHint(null)
    if (sel === null) { if (tubes[i].length) setSel(i); return }
    if (sel === i) { setSel(null); return }
    if (!canPour(tubes, sel, i)) { setSel(tubes[i].length ? i : null); return }
    const next = pour(tubes, sel, i)
    setHist(h => [...h, tubes]); setTubes(next); setSel(null)
    if (isSolved(next)) {
      const moves = hist.length + 1
      setWon(true)
      setScore(s => s + 100 + 10 * colorsFor(level) + Math.max(0, 40 - moves))
      setTimeout(() => {
        if (!alive.current) return
        const lv = level + 1, nt = makeLevel(lv)
        setLevel(lv); setStart(nt); setTubes(nt); setHist([]); setWon(false)
      }, 1000)
    }
  }
  const undo = () => { if (!hist.length || won) return; setTubes(hist[hist.length - 1]); setHist(hist.slice(0, -1)); setSel(null); setHint(null) }
  const restart = () => { if (won) return; setTubes(start); setHist([]); setSel(null); setHint(null) }
  const useHint = () => {
    if (hints <= 0 || won || phase !== 'play') return
    const path = solve(tubes)
    if (path && path.length) { setHint(path[0]); setHints(hints - 1); setSel(null) }
  }

  return (
    <Shell lang={lang} title={t.wpT} hint={t.wpH} stats={`${t.time} ${clock.secs} · ${t.score} ${score}`} onExit={onExit}>
      {phase === 'over' ? (
        <End lang={lang} score={score} onComplete={onComplete} again={again} onExit={onExit} />
      ) : (
        <>
          <div className="oo-time"><i style={{ width: `${phase === 'idle' ? 100 : clock.pct}%` }} /></div>
          <div className="mm-meta"><span>{t.level} {level}</span><span>{t.moves} {hist.length}</span></div>
          <div className="wp-board">
            {tubes.map((tube, i) => (
              <button key={i} aria-label={String(i + 1)} disabled={phase !== 'play'}
                className={'wp-tube' + (sel === i ? ' sel' : '') + (hint && (hint[0] === i || hint[1] === i) ? ' hint' : '')}
                onClick={() => tap(i)}>
                {Array.from({ length: CAP }, (_, k) => (
                  <i key={k} className="wp-seg" style={tube[k] === undefined ? undefined : { background: `linear-gradient(90deg, ${COLORS[tube[k]]}, #fff3 55%, ${COLORS[tube[k]]})`, boxShadow: `0 0 10px ${COLORS[tube[k]]}66` }} />
                ))}
              </button>
            ))}
          </div>
          <div className="mg-msg">{phase === 'idle' ? <button className="mg-btn pri" onClick={begin}>{t.start}</button> : won ? t.wpDone : ''}</div>
          {phase === 'play' && (
            <div className="mg-btns">
              <button className="mg-btn" disabled={!hist.length || won} onClick={undo}>↶ {t.undo}</button>
              <button className="mg-btn" disabled={won} onClick={restart}>{t.reset}</button>
              <button className="mg-btn" disabled={hints <= 0 || won} onClick={useHint}>💡 {t.hint} ({hints})</button>
            </div>
          )}
        </>
      )}
    </Shell>
  )
}
export default withReplay(Game)
