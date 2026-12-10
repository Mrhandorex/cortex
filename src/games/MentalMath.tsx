import { useEffect, useRef, useState } from 'react'
import { End, type P, Shell, rnd, shuffle, tr, useClock, withReplay } from './shared'

// Mental Math Rush: 60 seconds, four answers per question. The maths gets harder every 4 correct answers.
// A correct answer is worth 10 + 2 per level + a streak bonus (up to 10); a wrong one costs 3 seconds and ends the streak.
const TOTAL = 60
type Q = { text: string; ans: number; opts: number[] }

const expr = (lv: number): [string, number] => {
  if (lv === 1) { const a = rnd(2, 20), b = rnd(2, 20); return Math.random() < 0.5 ? [`${a} + ${b}`, a + b] : [`${Math.max(a, b)} − ${Math.min(a, b)}`, Math.abs(a - b)] }
  if (lv === 2) { const a = rnd(12, 60), b = rnd(6, 40); return Math.random() < 0.5 ? [`${a} + ${b}`, a + b] : [`${a + b} − ${b}`, a] }
  if (lv === 3) { const a = rnd(2, 9), b = rnd(2, 9); return [`${a} × ${b}`, a * b] }
  if (lv === 4) {
    const r = Math.random()
    if (r < 0.4) { const a = rnd(3, 12), b = rnd(3, 12); return [`${a} × ${b}`, a * b] }
    const a = rnd(25, 99), b = rnd(12, 70); return r < 0.7 ? [`${a} + ${b}`, a + b] : [`${a + b} − ${b}`, a]
  }
  if (lv === 5) {
    if (Math.random() < 0.5) { const a = rnd(5, 40), b = rnd(2, 9), c = rnd(2, 9); return [`${a} + ${b} × ${c}`, a + b * c] }
    const a = rnd(2, 9), b = rnd(2, 9), c = rnd(2, 9); return [`(${a} + ${b}) × ${c}`, (a + b) * c]
  }
  const r = Math.random()
  if (r < 0.34) { const a = rnd(20, 90), b = rnd(3, 12), c = rnd(3, 12); return [`${a} + ${b} × ${c}`, a + b * c] }
  if (r < 0.67) { const a = rnd(3, 12), b = rnd(3, 12), c = rnd(10, 60); return [`${a} × ${b} − ${c}`, a * b - c] }
  const a = rnd(4, 15), b = rnd(4, 15), c = rnd(3, 9); return [`(${a} + ${b}) × ${c}`, (a + b) * c]
}

const makeQ = (lv: number): Q => {
  const [text, ans] = expr(Math.min(lv, 6))
  const pool = shuffle([ans + 1, ans - 1, ans + 2, ans - 2, ans + 10, ans - 10, ans + rnd(3, 9), ans - rnd(3, 9)])
  const wrong: number[] = []
  for (const c of pool) if (c !== ans && !wrong.includes(c) && wrong.length < 3 && (c >= 0 || ans < 0)) wrong.push(c)
  for (let k = 1; wrong.length < 3; k++) if (!wrong.includes(ans + 20 + k)) wrong.push(ans + 20 + k) // never reached in practice
  return { text, ans, opts: shuffle([ans, ...wrong]) }
}

function Game({ lang, onComplete, onExit, again }: P) {
  const t = tr(lang)
  const [phase, setPhase] = useState<'idle' | 'play' | 'over'>('idle')
  const [correct, setCorrect] = useState(0), [streak, setStreak] = useState(0), [score, setScore] = useState(0)
  const lv = 1 + Math.floor(correct / 4)
  const [q, setQ] = useState(() => makeQ(1)), [flash, setFlash] = useState<{ i: number; ok: boolean } | null>(null), [lock, setLock] = useState(false)
  const alive = useRef(true)
  useEffect(() => { alive.current = true; return () => { alive.current = false } }, [])
  const clock = useClock(TOTAL, () => setPhase('over'))

  const begin = () => { setPhase('play'); clock.start() }
  const pickOpt = (i: number) => {
    if (phase !== 'play' || lock) return
    if (q.opts[i] === q.ans) {
      const c = correct + 1, s = streak + 1
      setScore(v => v + 10 + 2 * lv + Math.min(s, 10)); setCorrect(c); setStreak(s)
      setQ(makeQ(1 + Math.floor(c / 4)))
    } else {
      clock.penalize(3000); setStreak(0); setLock(true); setFlash({ i, ok: false })
      setTimeout(() => { if (!alive.current) return; setFlash(null); setLock(false); setQ(makeQ(lv)) }, 450)
    }
  }

  return (
    <Shell lang={lang} title={t.mmT} hint={t.mmH} stats={`${t.time} ${clock.secs} · ${t.score} ${score}`} onExit={onExit}>
      {phase === 'over' ? (
        <End lang={lang} score={score} onComplete={onComplete} again={again} onExit={onExit} />
      ) : (
        <>
          <div className="oo-time"><i style={{ width: `${phase === 'idle' ? 100 : clock.pct}%` }} /></div>
          <div className="mm-meta"><span>{t.level} {lv}</span><span>{t.streak} ×{streak}</span></div>
          <div className="mm-q" dir="ltr">{phase === 'play' ? <>{q.text} = ?</> : '? + ? = ?'}</div>
          <div className="mg-opts mm-opts">
            {q.opts.map((o, i) => (
              <button key={`${q.text}-${i}`} disabled={phase !== 'play'} className={flash?.i === i ? 'bad' : lock && o === q.ans ? 'good' : ''} onClick={() => pickOpt(i)}>{phase === 'play' ? o : '·'}</button>
            ))}
          </div>
          <div className="mg-msg">{phase === 'idle' && <button className="mg-btn pri" onClick={begin}>{t.start}</button>}</div>
        </>
      )}
    </Shell>
  )
}
export default withReplay(Game)
