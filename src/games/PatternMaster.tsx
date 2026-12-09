import { useState } from 'react'
import { End, HintBtn, type P, Shell, pick, rnd, shuffle, tr, withReplay } from './shared'

// Pattern Master: find the next item of a sequence of glowing shapes (like the game cover).
// Each item has attributes: shape, colour, rotation, dots inside, filled or outline.
// Level 1-3: one attribute changes. 4-8: two at once. 9-14: three. 15+: four, plus number sequences.
// Wrong options differ from the answer in exactly one attribute, so every rule must be read.

const COLORS = ['#35d6e8', '#a78bfa', '#f5b94c', '#48d6a0', '#f472b6']
type Item = { sides: number; color: number; rot: number; dots: number; fill: boolean }
type Q = { kind: 'shapes'; shown: Item[]; ans: Item; opts: Item[] } | { kind: 'numbers'; shown: number[]; ans: number; opts: number[] }

const key = (x: Item) => `${x.sides}|${x.color}|${x.rot}|${x.dots}|${x.fill}`

// Rules for each attribute over positions i = 0..5. Shapes: 0 = circle, 3..8 = polygons, 2 = arrow (shows rotation).
type Rule = (i: number) => number
const cycle = (vals: number[]): Rule => i => vals[i % vals.length]
const distinct = (pool: number[], k: number) => shuffle(pool).slice(0, k)

const makeShapes = (n: number, opts: number): Q => {
  const changes = n <= 3 ? 1 : n <= 8 ? 2 : n <= 14 ? 3 : 4
  const attrs = shuffle(['shape', 'color', 'dots', 'fill']).slice(0, changes)
  // Rotating arrows are a special case: about one puzzle in four, instead of the shape rule (or another one).
  if (Math.random() < 0.25) attrs.splice(attrs.includes('shape') ? attrs.indexOf('shape') : rnd(0, attrs.length - 1), 1, 'rot')
  const has = (a: string) => attrs.includes(a)


  const period = () => (n < 6 ? 2 : rnd(2, 3))
  let sides: Rule = cycle([pick([0, 3, 4, 5, 6])])
  if (has('rot')) sides = cycle([2])
  else if (has('shape')) sides = pick([true, false]) || n < 3
    ? cycle(distinct([0, 3, 4, 5, 6], period()))
    : (i: number) => 3 + i // triangle, square, pentagon… next has one more side
  const color: Rule = has('color') ? cycle(distinct([0, 1, 2, 3, 4], period())) : cycle([rnd(0, 4)])
  const step = pick([45, 90, 135])
  const rot: Rule = has('rot') ? (i => (i * step) % 360) : cycle([0])
  const ds = rnd(0, 2), jump = n >= 12 && pick([true, false])
  // +1 each step, or (harder) +1, +2, +1, +2… ; always ends at 9 dots or fewer
  const dots: Rule = has('dots') ? (i => ds + i + (jump ? Math.floor(i / 2) : 0)) : cycle([0])
  const fill: Rule = has('fill') ? (n >= 12 && pick([true, false]) ? cycle([1, 1, 0]) : cycle([1, 0])) : cycle([0])

  const at = (i: number): Item => ({ sides: sides(i), color: color(i), rot: rot(i), dots: dots(i), fill: !!fill(i) })
  const shown = [0, 1, 2, 3, 4].map(at), ans = at(5)

  // Distractors: change one attribute of the answer (the changing ones first).
  const tweaks: ((x: Item) => Item)[] = [
    x => ({ ...x, color: (x.color + rnd(1, 4)) % 5 }),
    x => ({ ...x, sides: x.sides === 2 ? 2 : pick([0, 3, 4, 5, 6, 7, 8].filter(s => s !== x.sides)) }),
    x => ({ ...x, dots: Math.min(9, Math.max(0, x.dots + pick([-2, -1, 1, 2]))) }),
    x => ({ ...x, fill: !x.fill }),
    x => ({ ...x, rot: x.sides === 2 ? (x.rot + pick([45, 90, 180])) % 360 : x.rot }),
  ]
  const pool = new Map([[key(ans), ans]])
  for (let guard = 0; pool.size < opts && guard < 200; guard++) {
    const d = pick(tweaks)(ans)
    pool.set(key(d), d)
  }
  return { kind: 'shapes', shown, ans, opts: shuffle([...pool.values()]) }
}

// Number sequences for the higher levels (arithmetic, geometric, squares, alternating steps, Fibonacci-like, mixed).
const makeNumbers = (n: number, opts: number): Q => {
  const k = rnd(0, n < 20 ? 4 : 5), a = rnd(1, 9), d = rnd(2, 9), e = rnd(1, 5), r = rnd(2, 3)
  const i6 = [0, 1, 2, 3, 4, 5]
  let q: number[]
  if (k === 0) q = i6.map(i => a + d * i)
  else if (k === 1) q = i6.map(i => a * r ** i)
  else if (k === 2) q = i6.map(i => (i + a) ** 2)
  else if (k === 3) q = i6.map(i => a + Math.floor(i / 2) * (d + e) + (i % 2) * d)
  else if (k === 4) { q = [a, d]; while (q.length < 6) q.push(q[q.length - 1] + q[q.length - 2]) }
  else { q = [a]; while (q.length < 6) q.push(q.length % 2 ? q[q.length - 1] * 2 : q[q.length - 1] + d) }
  const ans = q[5], set = new Set([ans])
  while (set.size < opts) { const x = ans + pick([-3, -2, -1, 1, 2, 3, d, -d, e, -e]); if (x > 0) set.add(x) }
  return { kind: 'numbers', shown: q.slice(0, 5), ans, opts: shuffle([...set]) }
}

const make = (n: number): Q => {
  const opts = n < 9 ? 4 : 6
  return n >= 15 && Math.random() < 0.3 ? makeNumbers(n, opts) : makeShapes(n, opts)
}

const poly = (sides: number, r: number) =>
  Array.from({ length: sides }, (_, i) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / sides
    return `${(50 + r * Math.cos(a)).toFixed(1)},${(50 + r * Math.sin(a)).toFixed(1)}`
  }).join(' ')

function Shape({ x }: { x: Item }) {
  const c = COLORS[x.color]
  const common = { fill: x.fill ? c : 'none', fillOpacity: x.fill ? 0.5 : 0, stroke: c, strokeWidth: 6, strokeLinejoin: 'round' as const }
  const dots = Array.from({ length: x.dots }, (_, i) => {
    const cols = x.dots <= 4 ? 2 : 3, row = Math.floor(i / cols), col = i % cols, rows = Math.ceil(x.dots / cols)
    const inRow = Math.min(cols, x.dots - row * cols)
    return <circle key={i} cx={50 + (col - (inRow - 1) / 2) * 12} cy={54 + (row - (rows - 1) / 2) * 12} r={4} fill="#fff" />
  })
  return (
    <svg viewBox="0 0 100 100" className="pm-shape" style={{ color: c }} aria-hidden="true">
      <g transform={`rotate(${x.rot} 50 50)`}>
        {x.sides === 0 ? <circle cx={50} cy={50} r={34} {...common} />
          : x.sides === 2 ? <polygon points="50,14 80,82 50,66 20,82" {...common} />
          : <polygon points={poly(x.sides, 38)} {...common} />}
      </g>
      {dots}
    </svg>
  )
}

function Game({ lang, onComplete, onExit, again }: P) {
  const t = tr(lang)
  const [n, setN] = useState(1), [lives, setLives] = useState(3), [q, setQ] = useState<Q>(() => make(1))
  const [hints, setHints] = useState(2), [gone, setGone] = useState<string[]>([]), [score, setScore] = useState(0)
  const [flash, setFlash] = useState('')
  const over = lives === 0
  const id = (v: Item | number) => (typeof v === 'number' ? String(v) : key(v))
  const ansId = id(q.ans)

  const tap = (v: Item | number) => {
    const k = id(v)
    if (k === ansId) {
      setScore(s => s + 10 + n * 2); setFlash('ok')
      setTimeout(() => { setN(n + 1); setQ(make(n + 1)); setGone([]); setFlash('') }, 450)
    } else {
      setLives(lives - 1); setGone(g => [...g, k]); setFlash('bad'); setTimeout(() => setFlash(''), 400)
    }
  }
  const useHint = () => {
    if (hints <= 0) return
    const wrong = (q.opts as (Item | number)[]).map(id).filter(k => k !== ansId && !gone.includes(k))
    if (wrong.length < 2) return
    setHints(hints - 1)
    setGone(g => [...g, ...shuffle(wrong).slice(0, Math.ceil(wrong.length / 2))])
  }

  const tile = (v: Item | number) => (typeof v === 'number' ? <b className="pm-num">{v}</b> : <Shape x={v} />)

  return (
    <Shell lang={lang} title={t.patT} hint={t.patH} stats={`${t.level} ${n} · ${t.score} ${score}`} onExit={onExit}>
      {over ? (
        <End lang={lang} score={score} onComplete={onComplete} again={again} onExit={onExit} />
      ) : (
        <>
          <div className="mf-top"><span className="mf-lives">{'♥'.repeat(lives)}<i>{'♥'.repeat(3 - lives)}</i></span></div>
          <div className={'pm-seq' + (flash ? ' ' + flash : '')}>
            {(q.shown as (Item | number)[]).map((v, i) => <div key={i} className="pm-tile">{tile(v)}</div>)}
            <div className={'pm-tile pm-q' + (flash === 'ok' ? ' solved' : '')}>{flash === 'ok' ? tile(q.ans) : <span>?</span>}</div>
          </div>
          <div className={'pm-opts' + (q.opts.length > 4 ? ' six' : '')}>
            {(q.opts as (Item | number)[]).map(v => {
              const k = id(v), off = gone.includes(k)
              return <button key={k} className={'pm-opt' + (off ? ' gone' : '')} disabled={off || !!flash} onClick={() => tap(v)}>{tile(v)}</button>
            })}
          </div>
          <div className="mg-btns"><HintBtn lang={lang} left={hints} onClick={useHint} /></div>
        </>
      )}
    </Shell>
  )
}
export default withReplay(Game)
