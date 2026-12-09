import { useState } from 'react'
import { End, HintBtn, type P, Shell, pick, rnd, tr, withReplay } from './shared'

// Matchstick: move sticks so that the equation becomes true. Glowing neon sticks like the game cover.
// Levels 1-3: one-digit numbers, move 1 stick.     Levels 4-6: two-digit numbers, move 1 stick.
// Levels 7-10: one or two digits, move 2 sticks.    Level 11+: two-digit numbers, move 2 sticks.
// 3 lives: a wrong final answer costs one life and the puzzle starts again.

// 7-segment masks for digits 0-9 (a=1,b=2,c=4,d=8,e=16,f=32,g=64)
const D = [63, 6, 91, 79, 102, 109, 125, 7, 127, 111]
const G = [[8, 2, 24, 7], [33, 10, 7, 24], [33, 38, 7, 24], [8, 63, 24, 7], [1, 38, 7, 24], [1, 10, 7, 24], [8, 32.5, 24, 7]]
const O = [[8, 32.5, 24, 7], [16.5, 20, 7, 24]] // operator: bit0 = horizontal, bit1 = vertical ('+' = 3, '−' = 1)
const W = 45 // width of one glyph in the drawing

type Layout = { la: number; lb: number; lc: number } // number of digits of a, b and c
type Puzzle = { lay: Layout; start: boolean[]; goal: boolean[]; moves: number }

const bits = (m: number, n: number) => Array.from({ length: n }, (_, i) => !!((m >> i) & 1))
const mask = (s: boolean[], o: number, n: number) => s.slice(o, o + n).reduce((x, v, i) => x | (v ? 1 << i : 0), 0)
const digitsOf = (v: number, len: number) => String(v).padStart(len, 'x').split('').map(Number)

const build = (lay: Layout, a: number, o: number, b: number, c: number) => [
  ...digitsOf(a, lay.la).flatMap(d => bits(D[d], 7)), ...bits(o, 2),
  ...digitsOf(b, lay.lb).flatMap(d => bits(D[d], 7)), ...digitsOf(c, lay.lc).flatMap(d => bits(D[d], 7)),
]

// Read a number made of `len` digits starting at segment `at`. No leading zero on two-digit numbers.
const readNum = (s: boolean[], at: number, len: number) => {
  let v = 0
  for (let k = 0; k < len; k++) {
    const d = D.indexOf(mask(s, at + 7 * k, 7))
    if (d < 0 || (k === 0 && len > 1 && d === 0)) return -1
    v = v * 10 + d
  }
  return v
}
const parse = (lay: Layout, s: boolean[]) => {
  const ob = 7 * lay.la, bb = ob + 2, cb = bb + 7 * lay.lb
  const a = readNum(s, 0, lay.la), o = mask(s, ob, 2), b = readNum(s, bb, lay.lb), c = readNum(s, cb, lay.lc)
  return a < 0 || b < 0 || c < 0 || (o !== 1 && o !== 3) ? null : { a, o, b, c }
}
const ok = (lay: Layout, s: boolean[]) => {
  const p = parse(lay, s)
  return !!p && (p.o === 3 ? p.a + p.b : p.a - p.b) === p.c
}

const layoutFor = (n: number): { lay: Layout; moves: number } => {
  const moves = n >= 7 ? 2 : 1
  const two = n >= 11 || (n >= 4 && n <= 6) || (n >= 7 && Math.random() < 0.5)
  if (!two) return { lay: { la: 1, lb: 1, lc: 1 }, moves }
  return { lay: pick([{ la: 2, lb: 1, lc: 2 }, { la: 1, lb: 2, lc: 2 }, { la: 2, lb: 2, lc: 2 }, { la: 2, lb: 1, lc: 1 }]), moves }
}

const lenOk = (v: number, len: number) => (len === 1 ? v >= 0 && v <= 9 : v >= 10 && v <= 99)

// All one-stick moves from s that keep the equation readable.
const oneMoves = (lay: Layout, s: boolean[]) => {
  const out: boolean[][] = []
  s.forEach((x, i) => { if (x) s.forEach((y, j) => { if (!y) { const t = [...s]; t[i] = false; t[j] = true; if (parse(lay, t)) out.push(t) } }) })
  return out
}

// Start from a true equation and move `moves` sticks so it becomes false (but readable).
// For 2-move puzzles we make sure that no single move solves it.
function gen(n: number): Puzzle {
  for (let tries = 0; ; tries++) {
    const { lay, moves } = layoutFor(n)
    const o = pick([1, 3]), a = lay.la === 1 ? rnd(0, 9) : rnd(10, 99), b = lay.lb === 1 ? rnd(0, 9) : rnd(10, 99)
    const c = o === 3 ? a + b : a - b
    if (!lenOk(c, lay.lc)) continue
    const goal = build(lay, a, o, b, c)
    let s = goal
    for (let m = 0; m < moves; m++) { const opts = oneMoves(lay, s); if (!opts.length) break; s = pick(opts) }
    if (ok(lay, s) || s.every((v, i) => v === goal[i])) continue
    if (moves === 2 && oneMoves(lay, s).some(t => ok(lay, t))) continue
    return { lay, start: s, goal, moves }
  }
}

// Positions (in drawing units) of every segment, plus the fixed '=' sign.
const geometry = (lay: Layout) => {
  const segs: { x: number; y: number; w: number; h: number }[] = []
  let col = 0
  const glyph = (rects: number[][]) => { rects.forEach(r => segs.push({ x: col * W + r[0], y: r[1], w: r[2], h: r[3] })); col++ }
  for (let k = 0; k < lay.la; k++) glyph(G)
  glyph(O)
  for (let k = 0; k < lay.lb; k++) glyph(G)
  const eq = col++
  for (let k = 0; k < lay.lc; k++) glyph(G)
  return { segs, eq, cols: col }
}

function Game({ lang, onComplete, onExit, again }: P) {
  const t = tr(lang)
  const [n, setN] = useState(1), [pz, setPz] = useState(() => gen(1))
  const [st, setSt] = useState(pz.start), [held, setHeld] = useState<number | null>(null), [used, setUsed] = useState(0)
  const [lives, setLives] = useState(3), [hints, setHints] = useState(3), [score, setScore] = useState(0), [hinted, setHinted] = useState(0)
  const [msg, setMsg] = useState(''), [tip, setTip] = useState<number | null>(null), [won, setWon] = useState(false)
  const { segs, eq, cols } = geometry(pz.lay)

  const load = (next: Puzzle) => { setPz(next); setSt(next.start); setHeld(null); setUsed(0); setMsg(''); setTip(null); setWon(false); setHinted(0) }
  const reset = () => { setSt(pz.start); setHeld(null); setUsed(0); setMsg(''); setTip(null) }

  const useHint = () => {
    if (hints <= 0 || won) return
    // Guide towards the original equation: pick up a stick that isn't part of it, then drop it where one is missing.
    let cur = st
    if (held !== null) {
      const to = pz.goal[held] ? held : cur.findIndex((v, i) => !v && pz.goal[i])
      if (to < 0) return
      setTip(to)
    } else {
      const extra = cur.filter((v, i) => v && !pz.goal[i]).length
      if (extra > pz.moves - used) { cur = pz.start; setSt(cur); setUsed(0); setMsg('') } // too far off: start again
      const from = cur.findIndex((v, i) => v && !pz.goal[i])
      if (from < 0) return
      setTip(from)
    }
    setHints(hints - 1); setHinted(hinted + 1)
  }

  const click = (i: number) => {
    if (won || lives <= 0) return
    const s = [...st]
    setTip(null); setMsg('')
    if (held === null) {
      if (s[i] && used < pz.moves) { s[i] = false; setSt(s); setHeld(i) }
      return
    }
    if (s[i]) return
    s[i] = true; setSt(s); setHeld(null)
    if (i === held) return // put back where it was: not a move
    const u = used + 1
    setUsed(u)
    if (ok(pz.lay, s)) {
      setWon(true); setMsg(t.solved)
      setScore(x => x + Math.max(5, 10 + n * 3 - hinted * 5))
      setTimeout(() => { setN(n + 1); load(gen(n + 1)) }, 1000)
    } else if (u >= pz.moves) {
      const left = lives - 1
      setLives(left); setMsg(t.wrong)
      if (left > 0) setTimeout(() => { setSt(pz.start); setUsed(0); setMsg('') }, 1100)
    }
  }

  return (
    <Shell lang={lang} title={t.mchT} hint={pz.moves === 2 ? t.mchH2 : t.mchH} stats={`${t.level} ${n} · ${t.score} ${score}`} onExit={onExit}>
      {lives <= 0 ? (
        <End lang={lang} score={score} onComplete={onComplete} again={again} onExit={onExit} />
      ) : (
        <>
          <div className="mf-top">
            <span className="mf-lives">{'♥'.repeat(lives)}<i>{'♥'.repeat(3 - lives)}</i></span>
            <span className="mx-moves">{Array.from({ length: pz.moves }, (_, k) => <i key={k} className={k < used ? 'used' : ''} />)}</span>
          </div>
          <div className={'mx-board' + (won ? ' won' : '')}>
            <svg viewBox={`-4 -6 ${cols * W + 4} 86`} className="mx-svg">
              <defs>
                <filter id="mx-glow" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="2.2" /></filter>
              </defs>
              {segs.map((r, i) => !st[i] && (
                <rect key={'e' + i} x={r.x} y={r.y} width={r.w} height={r.h} rx="3"
                  className={'mx-slot' + (tip === i ? ' hint' : '') + (held !== null ? ' open' : '')} />
              ))}
              {segs.map((r, i) => st[i] && (
                <g key={'s' + i} className={tip === i ? 'mx-on hint' : 'mx-on'}>
                  <rect x={r.x} y={r.y} width={r.w} height={r.h} rx="3" className="mx-glow" filter="url(#mx-glow)" />
                  <rect x={r.x} y={r.y} width={r.w} height={r.h} rx="3" className="mx-core" />
                </g>
              ))}
              {held !== null && (() => { const r = segs[held]; return (
                <g className="mx-held">
                  <rect x={r.x} y={r.y} width={r.w} height={r.h} rx="3" className="mx-glow" filter="url(#mx-glow)" />
                  <rect x={r.x} y={r.y} width={r.w} height={r.h} rx="3" className="mx-core" />
                </g>) })()}
              {[22, 43].map(y => (
                <g key={y} className="mx-on fixed">
                  <rect x={eq * W + 8} y={y} width="24" height="7" rx="3" className="mx-glow" filter="url(#mx-glow)" />
                  <rect x={eq * W + 8} y={y} width="24" height="7" rx="3" className="mx-core" />
                </g>
              ))}
              {/* generous invisible touch areas on top of everything */}
              {segs.map((r, i) => (
                <rect key={'h' + i} x={r.x - 4} y={r.y - 4} width={r.w + 8} height={r.h + 8} className="mx-hit" onClick={() => click(i)} />
              ))}
            </svg>
          </div>
          <div className="mg-msg">{msg || (held !== null ? t.mchPlace : '')}</div>
          <div className="mg-btns">
            <HintBtn lang={lang} left={hints} onClick={useHint} />
            <button className="mg-btn" onClick={reset} disabled={won}>{t.reset}</button>
          </div>
        </>
      )}
    </Shell>
  )
}
export default withReplay(Game)
