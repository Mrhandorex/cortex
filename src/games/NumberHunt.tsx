import { useEffect, useRef, useState } from 'react'
import { End, type P, Shell, shuffle, tr, useClock, withReplay } from './shared'

// Number Hunt: tap 1, 2, 3 ... in order on a shuffled board, as fast as possible (60 seconds).
// Boards grow 3x3 -> 4x4 -> 5x5. A correct tap is worth 10 points, a finished board adds a bonus,
// a wrong tap takes 1.5 seconds off the clock.
const TOTAL = 60
const sizeOf = (board: number) => (board < 2 ? 3 : board < 5 ? 4 : 5)
const makeBoard = (board: number) => { const n = sizeOf(board) ** 2; return shuffle(Array.from({ length: n }, (_, i) => i + 1)) }

function Game({ lang, onComplete, onExit, again }: P) {
  const t = tr(lang)
  const [phase, setPhase] = useState<'idle' | 'play' | 'over'>('idle')
  const [board, setBoard] = useState(0), [nums, setNums] = useState(() => makeBoard(0)), [next, setNext] = useState(1)
  const [score, setScore] = useState(0), [bad, setBad] = useState(-1)
  const alive = useRef(true)
  useEffect(() => { alive.current = true; return () => { alive.current = false } }, [])
  const clock = useClock(TOTAL, () => setPhase('over'))

  const begin = () => { setPhase('play'); clock.start() }
  const tap = (i: number) => {
    if (phase !== 'play') return
    if (nums[i] !== next) {
      clock.penalize(1500); setBad(i)
      setTimeout(() => alive.current && setBad(-1), 260)
      return
    }
    const size = sizeOf(board)
    if (next === size * size) {
      setScore(s => s + 10 + 30 + size * 10)
      const b = board + 1
      setBoard(b); setNums(makeBoard(b)); setNext(1)
    } else { setScore(s => s + 10); setNext(next + 1) }
  }

  const size = sizeOf(board)
  return (
    <Shell lang={lang} title={t.nhT} hint={t.nhH} stats={`${t.time} ${clock.secs} · ${t.score} ${score}`} onExit={onExit}>
      {phase === 'over' ? (
        <End lang={lang} score={score} onComplete={onComplete} again={again} onExit={onExit} />
      ) : (
        <>
          <div className="oo-time"><i style={{ width: `${phase === 'idle' ? 100 : clock.pct}%` }} /></div>
          <div className="nh-next">{phase === 'play' ? <>{t.nhFind} <b>{next}</b></> : ''}</div>
          <div className="nh-grid" style={{ gridTemplateColumns: `repeat(${size},1fr)` }}>
            {nums.map((n, i) => (
              <button key={`${board}-${i}`} className={'nh-cell' + (n < next ? ' done' : '') + (bad === i ? ' bad' : '')}
                disabled={phase !== 'play'} onClick={() => tap(i)}>{phase === 'play' ? n : ''}</button>
            ))}
          </div>
          <div className="mg-msg">{phase === 'idle' && <button className="mg-btn pri" onClick={begin}>{t.start}</button>}</div>
        </>
      )}
    </Shell>
  )
}
export default withReplay(Game)
