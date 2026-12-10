import { useEffect, useRef, useState } from 'react'
import { End, type P, Shell, tr, useClock, withReplay } from './shared'
import { type Question, makeRound } from './quizLogic'

// Logic Quiz: 10 logic and maths questions, four answers each. 25 seconds per question.
// A right answer is worth 100 points plus up to 50 for speed (best round: 1500). A wrong answer or a timeout scores nothing.
const PER_Q = 25, N = 10
const HEAD = { next: 'qNext', solve: 'qSolve', calc: 'qCalc', letter: 'qLetter', map: 'qMap' } as const

function Game({ lang, onComplete, onExit, again }: P) {
  const t = tr(lang)
  const [phase, setPhase] = useState<'idle' | 'play' | 'over'>('idle')
  const [qs] = useState<Question[]>(() => makeRound(lang))
  const [i, setI] = useState(0), [score, setScore] = useState(0), [chosen, setChosen] = useState<number | null>(null)
  const [marks, setMarks] = useState<boolean[]>([]), [gain, setGain] = useState(0)
  const alive = useRef(true)
  useEffect(() => { alive.current = true; return () => { alive.current = false } }, [])
  const clock = useClock(PER_Q, () => answer(-1))

  const q = qs[i]
  const begin = () => { setPhase('play'); clock.start() }
  function answer(k: number) {
    if (phase !== 'play' || chosen !== null) return
    clock.stop()
    const right = k === q.correct
    const pts = right ? 100 + Math.round((50 * clock.left) / (PER_Q * 1000)) : 0
    setChosen(k); setGain(pts); setScore(s => s + pts); setMarks(m => [...m, right])
    setTimeout(() => {
      if (!alive.current) return
      if (i + 1 >= N) { setPhase('over'); return }
      setI(i + 1); setChosen(null); setGain(0); clock.start()
    }, right ? 900 : 1500)
  }

  const verbal = q.head === 'verbal'
  const wide = verbal && q.opts.some(o => o.length > 12)
  return (
    <Shell lang={lang} title={t.lqT} hint={t.lqH} stats={`${t.time} ${phase === 'play' ? clock.secs : PER_Q} · ${t.score} ${score}`} onExit={onExit}>
      {phase === 'over' ? (
        <End lang={lang} score={score} onComplete={onComplete} again={again} onExit={onExit} />
      ) : (
        <>
          <div className="oo-time"><i style={{ width: `${phase === 'idle' ? 100 : clock.pct}%` }} /></div>
          <div className="lq-dots" aria-hidden>{Array.from({ length: N }, (_, k) => <b key={k} className={k < marks.length ? (marks[k] ? 'ok' : 'no') : k === i ? 'now' : ''} />)}</div>
          <div className="lq-meta"><span>{t.qNo} {i + 1}/{N}</span></div>
          {phase === 'idle' ? (
            <div className="lq-body">?</div>
          ) : (
            <>
              {!verbal && <div className="lq-head">{t[HEAD[q.head as keyof typeof HEAD]]}</div>}
              <div className={'lq-body' + (verbal ? ' verbal' : '')} dir={verbal ? undefined : 'ltr'}>{q.body}</div>
              <div className={'mg-opts lq-opts' + (wide ? ' wide' : '')} dir={verbal ? undefined : 'ltr'}>
                {q.opts.map((o, k) => (
                  <button key={`${i}-${k}`} disabled={chosen !== null}
                    className={chosen === null ? '' : k === q.correct ? 'good' : k === chosen ? 'bad' : 'dim'} onClick={() => answer(k)}>{o}</button>
                ))}
              </div>
            </>
          )}
          <div className="mg-msg">{phase === 'idle' ? <button className="mg-btn pri" onClick={begin}>{t.start}</button> : chosen !== null ? (gain ? `+${gain}` : chosen === -1 ? '⏱' : '✗') : ''}</div>
        </>
      )}
    </Shell>
  )
}
export default withReplay(Game)
