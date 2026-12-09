import { useEffect, useRef, useState } from 'react'
import { End, HintBtn, type P, Shell, rnd, tr, withReplay } from './shared'

// Memory Flash: glass tiles light up one after another, then the player taps them in the same order.
// Each level is a new sequence. Difficulty grows with:
//  - bigger boards (3x3 -> 4x4 -> 5x5) and longer, faster sequences
//  - from level 6, some rounds must be repeated BACKWARDS (shown in violet)
//  - from level 9, gold "decoy" flashes appear between the real ones and must be ignored
// 3 lives: a mistake costs one life and the level restarts with a new sequence.

type Step = { cell: number; decoy?: boolean }
type Level = { n: number; size: number; steps: Step[]; reverse: boolean; on: number; gap: number }

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms))

const makeLevel = (n: number): Level => {
  const size = n <= 4 ? 3 : n <= 10 ? 4 : 5
  const len = Math.min(12, 2 + n)
  const reverse = n >= 6 && (n % 3 === 0 || Math.random() < 0.35)
  const decoys = n >= 9 ? Math.min(4, 1 + Math.floor((n - 9) / 3)) : 0
  const steps: Step[] = []
  for (let i = 0; i < len; i++) {
    let c = rnd(0, size * size - 1)
    while (c === steps[steps.length - 1]?.cell) c = rnd(0, size * size - 1)
    steps.push({ cell: c })
  }
  for (let d = 0; d < decoys; d++) {
    const at = rnd(1, steps.length - 1), near = [steps[at - 1].cell, steps[at].cell]
    let c = rnd(0, size * size - 1)
    while (near.includes(c)) c = rnd(0, size * size - 1) // never next to the same tile, so it can't be mistaken for it
    steps.splice(at, 0, { cell: c, decoy: true })
  }
  return { n, size, steps, reverse, on: Math.max(260, 620 - n * 28), gap: Math.max(110, 230 - n * 8) }
}

const answerOf = (lv: Level) => {
  const real = lv.steps.filter(s => !s.decoy).map(s => s.cell)
  return lv.reverse ? real.reverse() : real
}

function Game({ lang, onComplete, onExit, again }: P) {
  const t = tr(lang)
  const [lv, setLv] = useState(() => makeLevel(1))
  const [phase, setPhase] = useState<'idle' | 'watch' | 'turn' | 'good' | 'over'>('idle')
  const [lit, setLit] = useState<{ cell: number; kind: 'show' | 'decoy' | 'tap' | 'bad' } | null>(null)
  const [pos, setPos] = useState(0), [lives, setLives] = useState(3), [hints, setHints] = useState(2), [score, setScore] = useState(0)
  const alive = useRef(true)
  useEffect(() => { alive.current = true; return () => { alive.current = false } }, [])

  const show = async (l: Level) => {
    setPhase('watch'); setPos(0); await sleep(700)
    for (const s of l.steps) {
      if (!alive.current) return
      setLit({ cell: s.cell, kind: s.decoy ? 'decoy' : 'show' }); await sleep(l.on)
      setLit(null); await sleep(l.gap)
    }
    if (alive.current) setPhase('turn')
  }
  const start = (l: Level) => { setLv(l); show(l) }

  const answer = answerOf(lv)
  const tap = (i: number) => {
    if (phase !== 'turn') return
    if (i !== answer[pos]) {
      setLit({ cell: i, kind: 'bad' })
      const left = lives - 1
      setLives(left)
      setTimeout(() => { if (!alive.current) return; setLit(null); if (left <= 0) setPhase('over'); else start(makeLevel(lv.n)) }, 700)
      setPhase('good') // blocks taps during the feedback
      return
    }
    setLit({ cell: i, kind: 'tap' }); setTimeout(() => alive.current && setLit(null), 180)
    if (pos + 1 < answer.length) { setPos(pos + 1); return }
    setScore(s => s + answer.length * 10)
    setPhase('good')
    setTimeout(() => alive.current && start(makeLevel(lv.n + 1)), 900)
  }
  const useHint = () => { if (hints > 0 && phase === 'turn') { setHints(hints - 1); show(lv) } }

  const banner = [lv.reverse ? t.memRev : '', lv.steps.some(s => s.decoy) ? t.memIgn : ''].filter(Boolean).join(' · ')
  const msg = phase === 'watch' ? t.watch : phase === 'turn' ? t.turn : phase === 'good' && lit?.kind !== 'bad' ? '✓' : ''

  return (
    <Shell lang={lang} title={t.memT} hint={t.memH} stats={`${t.level} ${lv.n} · ${t.score} ${score}`} onExit={onExit}>
      {phase === 'over' ? (
        <End lang={lang} score={score} onComplete={onComplete} again={again} onExit={onExit} />
      ) : (
        <>
          <div className="mf-top">
            <span className="mf-lives">{'♥'.repeat(lives)}<i>{'♥'.repeat(3 - lives)}</i></span>
            <span className="mf-dots">{answer.map((_, i) => <i key={i} className={phase === 'turn' && i < pos ? 'on' : ''} />)}</span>
          </div>
          <div className={'mf-banner' + (lv.reverse ? ' rev' : '')}>{phase !== 'idle' ? banner : ''}</div>
          <div className="mf-stage">
            <div className={'mf-board' + (lv.reverse ? ' rev' : '')} style={{ gridTemplateColumns: `repeat(${lv.size},1fr)` }}>
              {Array.from({ length: lv.size * lv.size }, (_, i) => (
                <button key={`${lv.size}-${i}`} aria-label={String(i + 1)}
                  className={'mf-tile' + (lit?.cell === i ? ' ' + lit.kind : '')}
                  onClick={() => tap(i)} />
              ))}
            </div>
          </div>
          <div className="mg-msg">
            {phase === 'idle' ? <button className="mg-btn pri" onClick={() => start(lv)}>{t.start}</button> : msg}
          </div>
          {phase !== 'idle' && <div className="mg-btns"><HintBtn lang={lang} left={hints} disabled={phase !== 'turn'} onClick={useHint} /></div>}
        </>
      )}
    </Shell>
  )
}
export default withReplay(Game)
