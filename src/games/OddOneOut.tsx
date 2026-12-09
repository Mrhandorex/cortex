import { useEffect, useId, useState } from 'react'
import { End, HintBtn, type P, Shell, pick, rnd, tr, withReplay } from './shared'

// Odd One Out with geometric figures: every card shows the same coloured figure except one,
// where a single piece has a different colour or two neighbouring pieces swapped colours.
// The further you go, the more cards, pieces and colours, and the subtler the difference.

// Crystal colours like the game cover: translucent icy tints with bright glowing edges.
// PALETTE = glass fill, EDGE = light rim of the same hue. Ice blue and lavender first, more unlock with the level.
const PALETTE = ['#5fd0f5', '#ab8cff', '#ffc65c', '#55e6b6', '#f483d6', '#5b86ff', '#ff9466']
const EDGE = ['#d4f6ff', '#e7deff', '#ffe9bf', '#ccffee', '#ffd6f3', '#d0dcff', '#ffd9c7']

type Piece = { d: string; c: number }
type Fig = Piece[]

const f = (x: number) => x.toFixed(2)
const polar = (r: number, a: number) => [50 + r * Math.cos(a), 50 + r * Math.sin(a)]

// Colours for a ring of pieces, never the same colour twice in a row.
const colours = (count: number, nc: number, loop: boolean) => {
  const out: number[] = []
  for (let i = 0; i < count; i++) {
    let c = rnd(0, nc - 1), guard = 0
    while (guard++ < 20 && (c === out[i - 1] || (loop && i === count - 1 && c === out[0]))) c = rnd(0, nc - 1)
    out.push(c)
  }
  return out
}

// Polygon split into triangles from the centre (like a colour wheel).
const wheel = (s: number, nc: number): Fig => {
  const cs = colours(s, nc, true), a0 = -Math.PI / 2 - Math.PI / s
  return cs.map((c, i) => {
    const [x1, y1] = polar(46, a0 + (i * 2 * Math.PI) / s), [x2, y2] = polar(46, a0 + ((i + 1) * 2 * Math.PI) / s)
    return { d: `M50 50L${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}Z`, c }
  })
}

// Concentric rings cut into segments (like a target).
const rings = (rc: number, s: number, nc: number): Fig => {
  const out: Fig = [], step = 44 / (rc + 1)
  for (let k = 0; k < rc; k++) {
    const r1 = step * (k + 1), r2 = step * (k + 2), off = k % 2 ? Math.PI / s : 0
    colours(s, nc, true).forEach((c, i) => {
      const a = off + (i * 2 * Math.PI) / s - Math.PI / 2, b = a + (2 * Math.PI) / s
      const [ax, ay] = polar(r2, a), [bx, by] = polar(r2, b), [cx, cy] = polar(r1, b), [dx, dy] = polar(r1, a)
      out.push({ d: `M${f(ax)} ${f(ay)}A${f(r2)} ${f(r2)} 0 0 1 ${f(bx)} ${f(by)}L${f(cx)} ${f(cy)}A${f(r1)} ${f(r1)} 0 0 0 ${f(dx)} ${f(dy)}Z`, c })
    })
  }
  out.push({ d: `M50 ${f(50 - step)}A${f(step)} ${f(step)} 0 1 1 49.99 ${f(50 - step)}Z`, c: rnd(0, nc - 1) })
  return out
}

// Square made of tiles split along a diagonal, with a two-colour disc in the middle (like a quilt).
const mosaic = (g: number, nc: number): Fig => {
  const out: Fig = [], t = 90 / g
  for (let r = 0; r < g; r++) for (let c = 0; c < g; c++) {
    const x = 5 + c * t, y = 5 + r * t, X = x + t, Y = y + t
    const [c1, c2] = colours(2, nc, false)
    if ((r + c) % 2) {
      out.push({ d: `M${f(x)} ${f(y)}L${f(X)} ${f(y)}L${f(X)} ${f(Y)}Z`, c: c1 }, { d: `M${f(x)} ${f(y)}L${f(x)} ${f(Y)}L${f(X)} ${f(Y)}Z`, c: c2 })
    } else {
      out.push({ d: `M${f(X)} ${f(y)}L${f(x)} ${f(y)}L${f(x)} ${f(Y)}Z`, c: c1 }, { d: `M${f(X)} ${f(y)}L${f(X)} ${f(Y)}L${f(x)} ${f(Y)}Z`, c: c2 })
    }
  }
  if (g >= 3) {
    const [l, r] = colours(2, nc, false)
    out.push({ d: 'M50 32A18 18 0 0 0 50 68Z', c: l }, { d: 'M50 32A18 18 0 0 1 50 68Z', c: r })
  }
  return out
}

// One small change: recolour a piece, or swap the colours of two neighbouring pieces.
const change = (fig: Fig, nc: number, swap: boolean): Fig => {
  const out = fig.map(p => ({ ...p }))
  for (let tries = 0; swap && tries < 40; tries++) {
    const i = rnd(0, out.length - 2)
    if (out[i].c !== out[i + 1].c) { [out[i].c, out[i + 1].c] = [out[i + 1].c, out[i].c]; return out }
  }
  const i = rnd(0, out.length - 1)
  let c = rnd(0, nc - 1)
  while (c === out[i].c) c = rnd(0, nc - 1)
  out[i].c = c
  return out
}

// Round n -> grid, figure and kind of difference.
const make = (n: number) => {
  const cols = n < 3 ? 2 : n < 12 ? 3 : 4
  const rows = n < 3 ? 2 : n < 7 ? 2 : n < 20 ? 3 : 4
  const nc = Math.min(PALETTE.length, 3 + Math.floor(n / 4))
  const kinds = ['wheel', ...(n >= 3 ? ['rings'] : []), ...(n >= 6 ? ['mosaic'] : [])]
  const kind = n < 3 ? 'wheel' : pick(kinds)
  const base = kind === 'wheel' ? wheel(Math.min(18, 6 + 2 * Math.floor(n / 3)), nc)
    : kind === 'rings' ? rings(Math.min(4, 2 + Math.floor(n / 10)), Math.min(12, 4 + Math.floor(n / 3)), nc)
    : mosaic(Math.min(5, 2 + Math.floor(n / 8)), nc)
  const swap = n >= 10 || (n >= 4 && Math.random() < 0.5)
  return { cols, rows, base, odd: change(base, nc, swap), at: rnd(0, cols * rows - 1) }
}

function Figure({ fig }: { fig: Fig }) {
  const id = useId().replace(/:/g, '')
  return (
    <svg viewBox="0 0 100 100" className="oo-fig" aria-hidden="true">
      <defs>
        <linearGradient id={`sh${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".4" />
          <stop offset=".45" stopColor="#fff" stopOpacity=".08" />
          <stop offset=".55" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#fff" stopOpacity=".12" />
        </linearGradient>
        <clipPath id={`cl${id}`}>{fig.map((p, i) => <path key={i} d={p.d} />)}</clipPath>
      </defs>
      {fig.map((p, i) => <path key={i} d={p.d} fill={PALETTE[p.c]} fillOpacity={0.82} />)}
      <rect x="0" y="0" width="100" height="100" fill={`url(#sh${id})`} clipPath={`url(#cl${id})`} />
      {fig.map((p, i) => <path key={i} d={p.d} fill="none" stroke={EDGE[p.c]} strokeOpacity={0.9} strokeWidth={0.8} strokeLinejoin="round" />)}
    </svg>
  )
}

function Game({ lang, onComplete, onExit, again }: P) {
  const t = tr(lang)
  const [n, setN] = useState(0), [time, setTime] = useState(30), [q, setQ] = useState(() => make(0))
  const [hints, setHints] = useState(3), [shown, setShown] = useState(false), [miss, setMiss] = useState(-1)
  const over = time <= 0
  useEffect(() => {
    if (over) return
    const i = setInterval(() => setTime(x => Math.max(0, x - 1)), 1000)
    return () => clearInterval(i)
  }, [over])
  const tap = (i: number) => {
    if (over) return
    if (i === q.at) { setN(n + 1); setTime(x => Math.min(40, x + 3)); setQ(make(n + 1)); setShown(false); setMiss(-1) }
    else { setTime(x => Math.max(0, x - 3)); setMiss(i); setTimeout(() => setMiss(-1), 400) }
  }
  const useHint = () => { if (hints > 0 && !over) { setHints(hints - 1); setTime(x => Math.max(1, x - 3)); setShown(true) } }
  return (
    <Shell lang={lang} title={t.oddT} hint={t.oddH} stats={`${t.level} ${n + 1} · ${t.time} ${time}`} onExit={onExit}>
      {over ? (
        <End lang={lang} score={n * 10} onComplete={onComplete} again={again} onExit={onExit} />
      ) : (
        <>
          <div className="oo-time"><i style={{ width: `${(time / 40) * 100}%` }} /></div>
          <div className="mg-grid oo-grid" style={{ gridTemplateColumns: `repeat(${q.cols},1fr)` }}>
            {Array.from({ length: q.cols * q.rows }, (_, i) => (
              <button key={i} className={'mg-cell oo-cell' + (shown && i === q.at ? ' hint' : '') + (miss === i ? ' miss' : '')} onClick={() => tap(i)}>
                <Figure fig={i === q.at ? q.odd : q.base} />
              </button>
            ))}
          </div>
          <div className="mg-msg">{t.score}: {n * 10}</div>
          <div className="mg-btns"><HintBtn lang={lang} left={hints} onClick={useHint} /></div>
        </>
      )}
    </Shell>
  )
}
export default withReplay(Game)
