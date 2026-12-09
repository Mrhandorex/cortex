import { useEffect, useId, useState } from 'react'
import { End, HintBtn, type P, Shell, pick, rnd, tr, withReplay } from './shared'

// Odd One Out with crystal gems like the game cover: every card shows the same gem except one.
// Early levels: the odd gem has another shape or colour. Later: one facet more or less, a slightly
// different hue, a small tilt, or light coming from the other side. More cards as you go.

type Kind = 'crystal' | 'octa' | 'star' | 'brilliant' | 'emerald'
type Gem = { kind: Kind; faces: number; hue: number; rot: number; mirror: boolean }
type Facet = { pts: [number, number][]; shade: number }

// Ice blue and lavender first (the cover's colours), then rose, mint, amber, aqua.
const HUES = [198, 258, 330, 158, 40, 180]
const DEFAULT_FACES: Record<Kind, number> = { crystal: 3, octa: 3, star: 6, brilliant: 8, emerald: 3 }
const FACE_RANGE: Record<Kind, [number, number]> = { crystal: [2, 5], octa: [2, 5], star: [5, 8], brilliant: [6, 10], emerald: [2, 4] }

const lin = (a: number, b: number, k: number) => Array.from({ length: k + 1 }, (_, i) => a + ((b - a) * i) / k)
const centroid = (pts: [number, number][]) => [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length]
// Light comes from the top-left (or top-right when mirrored): facets facing it are brighter.
const lit = (pts: [number, number][], mirror: boolean, bias = 0) => {
  const [x, y] = centroid(pts)
  const a = Math.atan2(y - 50, (x - 50) * (mirror ? -1 : 1)), l = Math.atan2(-1, -1)
  return Math.max(0, Math.min(1, 0.5 + 0.42 * Math.cos(a - l) + bias))
}

// Tall prism crystal (the cover's gem): visible side faces with pointed top and bottom.
const crystal = (f: number, m: boolean): Facet[] => {
  const xs = lin(26, 74, f), T: [number, number] = [50, 5], B: [number, number] = [50, 95]
  const yt = (x: number) => 26 - 7 * (1 - Math.abs(x - 50) / 24), yb = (x: number) => 100 - yt(x)
  const out: Facet[] = []
  for (let i = 0; i < f; i++) {
    const a = xs[i], b = xs[i + 1], side = (m ? f - 1 - i : i) / Math.max(1, f - 1)
    out.push({ pts: [[a, yt(a)], [b, yt(b)], [b, yb(b)], [a, yb(a)]], shade: 0.78 - 0.45 * side })
    out.push({ pts: [T, [b, yt(b)], [a, yt(a)]], shade: 0.95 - 0.35 * side })
    out.push({ pts: [B, [a, yb(a)], [b, yb(b)]], shade: 0.5 - 0.3 * side })
  }
  return out
}
// Double pyramid (octahedron-like).
const octa = (f: number, m: boolean): Facet[] => {
  const xs = lin(18, 82, f), T: [number, number] = [50, 6], B: [number, number] = [50, 94]
  const y = (x: number) => 50 - 6 * (1 - Math.abs(x - 50) / 32)
  const out: Facet[] = []
  for (let i = 0; i < f; i++) {
    const a = xs[i], b = xs[i + 1], side = (m ? f - 1 - i : i) / Math.max(1, f - 1)
    out.push({ pts: [T, [b, y(b)], [a, y(a)]], shade: 0.92 - 0.45 * side })
    out.push({ pts: [B, [a, y(a)], [b, y(b)]], shade: 0.55 - 0.35 * side })
  }
  return out
}
// Faceted star (the cover's odd gem).
const star = (p: number, m: boolean): Facet[] => {
  const out: Facet[] = [], c: [number, number] = [50, 50]
  const pt = (r: number, k: number): [number, number] => [50 + r * Math.cos(-Math.PI / 2 + (k * Math.PI) / p), 50 + r * Math.sin(-Math.PI / 2 + (k * Math.PI) / p)]
  for (let k = 0; k < 2 * p; k += 2) {
    const o = pt(44, k), i1 = pt(21, k - 1), i2 = pt(21, k + 1)
    out.push({ pts: [c, i1, o], shade: lit([c, i1, o], m, 0.12) }, { pts: [c, o, i2], shade: lit([c, o, i2], m, -0.12) })
  }
  return out
}
// Round brilliant cut seen from above: a table in the middle, crown facets around it.
const brilliant = (n: number, m: boolean): Facet[] => {
  const ring = (r: number, off: number) => Array.from({ length: n }, (_, k): [number, number] => [50 + r * Math.cos(-Math.PI / 2 + off + (k * 2 * Math.PI) / n), 50 + r * Math.sin(-Math.PI / 2 + off + (k * 2 * Math.PI) / n)])
  const O = ring(44, 0), I = ring(22, Math.PI / n), out: Facet[] = [{ pts: I, shade: 0.8 }]
  for (let k = 0; k < n; k++) {
    const a = O[k], b = O[(k + 1) % n], i = I[k], j = I[(k + n - 1) % n]
    out.push({ pts: [a, i, j], shade: lit([a, i, j], m, 0.05) }, { pts: [a, b, i], shade: lit([a, b, i], m, -0.08) })
  }
  return out
}
// Emerald cut: rectangle with cut corners and stepped bands.
const emerald = (steps: number, m: boolean): Facet[] => {
  const rect = (k: number): [number, number][] => {
    const w = 30 - (k * 16) / steps, h = 42 - (k * 22) / steps, c = 9 - (k * 4) / steps
    return [[50 - w + c, 50 - h], [50 + w - c, 50 - h], [50 + w, 50 - h + c], [50 + w, 50 + h - c], [50 + w - c, 50 + h], [50 - w + c, 50 + h], [50 - w, 50 + h - c], [50 - w, 50 - h + c]]
  }
  const out: Facet[] = []
  for (let k = 0; k < steps; k++) {
    const a = rect(k), b = rect(k + 1)
    for (let e = 0; e < 8; e++) { const q: [number, number][] = [a[e], a[(e + 1) % 8], b[(e + 1) % 8], b[e]]; out.push({ pts: q, shade: lit(q, m, k * 0.05) }) }
  }
  out.push({ pts: rect(steps), shade: 0.82 })
  return out
}
const facets = (g: Gem): Facet[] =>
  g.kind === 'crystal' ? crystal(g.faces, g.mirror) : g.kind === 'octa' ? octa(g.faces, g.mirror)
    : g.kind === 'star' ? star(g.faces, g.mirror) : g.kind === 'brilliant' ? brilliant(g.faces, g.mirror) : emerald(g.faces, g.mirror)

const KINDS: Kind[] = ['crystal', 'star', 'octa', 'brilliant', 'emerald']

// Round n -> grid, gem and the kind of difference.
const make = (n: number) => {
  const cols = n < 3 ? 2 : n < 12 ? 3 : 4
  const rows = n < 7 ? 2 : n < 20 ? 3 : 4
  const kinds = KINDS.slice(0, Math.min(5, 2 + Math.floor(n / 3)))
  const kind = pick(kinds)
  const base: Gem = { kind, faces: DEFAULT_FACES[kind], hue: HUES[rnd(0, Math.min(5, 1 + Math.floor(n / 4)))], rot: 0, mirror: false }
  const odd: Gem = { ...base }
  const diff = n < 3 ? 'kind' : n < 6 ? pick(['kind', 'hue']) : n < 10 ? pick(['hue', 'faces']) : n < 15 ? pick(['faces', 'tilt', 'hue2']) : pick(['faces', 'tilt2', 'mirror', 'hue3'])
  if (diff === 'kind') odd.kind = pick(KINDS.filter(k => k !== kind)), odd.faces = DEFAULT_FACES[odd.kind]
  else if (diff === 'hue') odd.hue = pick(HUES.filter(h => h !== base.hue))
  else if (diff === 'hue2') odd.hue = (base.hue + pick([-1, 1]) * 30 + 360) % 360
  else if (diff === 'hue3') odd.hue = (base.hue + pick([-1, 1]) * 18 + 360) % 360
  else if (diff === 'tilt') odd.rot = pick([-1, 1]) * 14
  else if (diff === 'tilt2') odd.rot = pick([-1, 1]) * 8
  else if (diff === 'mirror' && kind !== 'brilliant') odd.mirror = true
  else {
    const [lo, hi] = FACE_RANGE[kind]
    odd.faces = base.faces + (base.faces >= hi ? -1 : base.faces <= lo ? 1 : pick([-1, 1]))
  }
  return { cols, rows, base, odd, at: rnd(0, cols * rows - 1) }
}

function Gem({ g }: { g: Gem }) {
  const id = useId().replace(/:/g, '')
  const fs = facets(g)
  const col = (l: number, a = 1) => `hsla(${g.hue},${70 + 15 * (1 - l)}%,${30 + 55 * l}%,${a})`
  return (
    <svg viewBox="0 0 100 100" className="oo-fig" aria-hidden="true">
      <defs>
        <linearGradient id={`sh${id}`} x1={g.mirror ? 1 : 0} y1="0" x2={g.mirror ? 0 : 1} y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".5" /><stop offset=".4" stopColor="#fff" stopOpacity=".05" />
          <stop offset=".5" stopColor="#fff" stopOpacity="0" /><stop offset=".6" stopColor="#fff" stopOpacity=".12" /><stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <clipPath id={`cl${id}`}>{fs.map((f, i) => <polygon key={i} points={f.pts.join(' ')} />)}</clipPath>
      </defs>
      <g transform={`rotate(${g.rot} 50 50)`}>
        {fs.map((f, i) => <polygon key={i} points={f.pts.join(' ')} fill={col(f.shade, 0.86)} stroke={col(0.97, 0.75)} strokeWidth={0.7} strokeLinejoin="round" />)}
        <rect x="0" y="0" width="100" height="100" fill={`url(#sh${id})`} clipPath={`url(#cl${id})`} />
      </g>
      <g fill="#fff"><circle cx="33" cy="20" r="1.2" opacity=".9" /><circle cx="70" cy="30" r=".8" opacity=".7" /></g>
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
                <Gem g={i === q.at ? q.odd : q.base} />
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
