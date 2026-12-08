import { useState } from 'react'
import { End, HintBtn, type P, Shell, pick, rnd, shuffle, tr, withReplay } from './shared'

const make = (n: number) => {
  const k = rnd(0, Math.min(4, 1 + (n >> 1))), a = rnd(1, 9), d = rnd(2, 9), e = rnd(1, 5), r = rnd(2, 3)
  const i6 = [0, 1, 2, 3, 4, 5]
  let q: number[]
  if (k === 0) q = i6.map(i => a + d * i)
  else if (k === 1) q = i6.map(i => a * r ** i)
  else if (k === 2) q = i6.map(i => (i + a) ** 2)
  else if (k === 3) q = i6.map(i => a + Math.floor(i / 2) * (d + e) + (i % 2) * d)
  else { q = [a, d]; while (q.length < 6) q.push(q[q.length - 1] + q[q.length - 2]) }
  const ans = q[5], opts = new Set([ans])
  while (opts.size < 4) { const x = ans + pick([-3, -2, -1, 1, 2, 3, d, -d]); if (x > 0) opts.add(x) }
  return { shown: q.slice(0, 5), ans, opts: shuffle([...opts]) }
}

function Game({ lang, onComplete, onExit, again }: P) {
  const t = tr(lang)
  const [n, setN] = useState(0), [lives, setLives] = useState(3), [q, setQ] = useState(() => make(0))
  const [hints, setHints] = useState(2), [gone, setGone] = useState<number[]>([])
  const over = lives === 0 || n === 10
  const tap = (v: number) => {
    if (v === q.ans) { setN(n + 1); setQ(make(n + 1)); setGone([]) } else setLives(lives - 1)
  }
  const useHint = () => {
    if (hints <= 0 || gone.length) return
    setHints(hints - 1)
    setGone(shuffle(q.opts.filter(v => v !== q.ans)).slice(0, 2))
  }
  return (
    <Shell lang={lang} title={t.patT} hint={t.patH} stats={`${t.lives} ${'♥'.repeat(lives)} · ${t.score} ${n * 10}`} onExit={onExit}>
      {over ? (
        <End lang={lang} score={n * 10} onComplete={onComplete} again={again} onExit={onExit} />
      ) : (
        <>
          <div className="mg-seq">
            {q.shown.map((v, i) => <span key={i}>{v}</span>)}
            <span className="q">?</span>
          </div>
          <div className="mg-opts">
            {q.opts.map(v => <button key={v} className={gone.includes(v) ? 'gone' : ''} disabled={gone.includes(v)} onClick={() => tap(v)}>{v}</button>)}
          </div>
          <div className="mg-btns"><HintBtn lang={lang} left={hints} disabled={gone.length > 0} onClick={useHint} /></div>
        </>
      )}
    </Shell>
  )
}
export default withReplay(Game)
