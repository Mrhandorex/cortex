import { useEffect, useRef, useState } from 'react'
import { End, HintBtn, type P, Shell, rnd, tr, withReplay } from './shared'

const PADS = [['#22c55e', '▲'], ['#ef4444', '●'], ['#facc15', '■'], ['#3b82f6', '◆']]
const sleep = (ms: number) => new Promise(r => setTimeout(r, ms))

function Game({ lang, onComplete, onExit, again }: P) {
  const t = tr(lang)
  const [seq, setSeq] = useState<number[]>([]), [pos, setPos] = useState(0), [lit, setLit] = useState(-1)
  const [phase, setPhase] = useState<'idle' | 'watch' | 'turn' | 'over'>('idle')
  const [hints, setHints] = useState(2)
  const alive = useRef(true)
  useEffect(() => { alive.current = true; return () => { alive.current = false } }, [])

  const play = async (s: number[]) => {
    setPhase('watch'); await sleep(600)
    for (const i of s) {
      if (!alive.current) return
      setLit(i); await sleep(Math.max(220, 500 - s.length * 20)); setLit(-1); await sleep(160)
    }
    if (!alive.current) return
    setPos(0); setPhase('turn')
  }
  const grow = (s: number[]) => { const n = [...s, rnd(0, 3)]; setSeq(n); play(n) }
  const tap = (i: number) => {
    if (phase !== 'turn') return
    setLit(i); setTimeout(() => setLit(-1), 150)
    if (i !== seq[pos]) setPhase('over')
    else if (pos + 1 === seq.length) grow(seq)
    else setPos(pos + 1)
  }
  const useHint = () => { if (hints > 0 && phase === 'turn') { setHints(hints - 1); play(seq) } }
  const score = Math.max(0, seq.length - 1) * 10
  return (
    <Shell lang={lang} title={t.memT} hint={t.memH} stats={`${t.score} ${score}`} onExit={onExit}>
      {phase === 'over' ? (
        <End lang={lang} score={score} onComplete={onComplete} again={again} onExit={onExit} />
      ) : (
        <>
          <div className="mg-pads">
            {PADS.map(([c, s], i) => (
              <button key={i} className={'mg-pad' + (lit === i ? ' lit' : '')} style={{ background: c }} onClick={() => tap(i)}>{s}</button>
            ))}
          </div>
          <div className="mg-msg">
            {phase === 'idle' ? <button className="mg-btn pri" onClick={() => grow([])}>{t.start}</button> : phase === 'watch' ? t.watch : t.turn}
          </div>
          {phase !== 'idle' && <div className="mg-btns"><HintBtn lang={lang} left={hints} disabled={phase !== 'turn'} onClick={useHint} /></div>}
        </>
      )}
    </Shell>
  )
}
export default withReplay(Game)
