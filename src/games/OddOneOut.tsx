import { useEffect, useState } from 'react'
import { End, HintBtn, type P, Shell, pick, rnd, tr, withReplay } from './shared'

// Odd One Out with glossy 3D shapes (same look and colours as Cube Fold): every card shows the same shape
// except one. Early levels: the odd one is another shape or colour. Later: a look-alike shape, a close
// colour, a small tilt, a mirror image, a slightly different size, and cards in mixed colours.
// The pictures come from one atlas, public/games/shapes.webp: 11 shapes (rows) x 6 colours (columns).

const BASE = (import.meta.env.BASE_URL as string | undefined) ?? '/'
const ATLAS = `${BASE}games/shapes.webp`
// cube, sphere, cone, cylinder, pyramid, torus, octahedron, hexagonal prism, capsule, star, heart
const SHAPES = 11, COLORS = 6
// colours: cyan, purple, orange, coral, green, blue
const CLOSE_COLOR: number[][] = [[5, 4], [5], [3], [2, 1], [0], [0, 1]]
const CLOSE_SHAPE: number[][] = [[7, 3], [5], [4], [7, 8, 0], [2, 6], [1], [4, 0], [0, 3], [3], [10], [9]]
type Card = { shape: number; color: number; rot: number; mirror: boolean; size: number }
const card = (shape: number, color: number): Card => ({ shape, color, rot: 0, mirror: false, size: 1 })
const others = (n: number, not: number[]) => Array.from({ length: n }, (_, i) => i).filter(i => !not.includes(i))

// Round n -> grid, the cards and the kind of difference.
const make = (n: number) => {
  const cols = n < 3 ? 2 : n < 12 ? 3 : 4
  const rows = n < 7 ? 2 : n < 20 ? 3 : 4
  const count = cols * rows
  const shape = rnd(0, Math.min(SHAPES - 1, 3 + Math.floor(n / 2)))
  const color = rnd(0, Math.min(COLORS - 1, 1 + Math.floor(n / 3)))
  const diff = n < 3 ? 'shape' : n < 6 ? pick(['shape', 'color']) : n < 10 ? pick(['color', 'shape2']) : n < 15 ? pick(['color2', 'shape2', 'tilt', 'mix']) : pick(['color2', 'shape2', 'tilt2', 'mirror', 'size', 'mix'])
  const base = card(shape, color), odd = { ...base }
  if (diff === 'shape') odd.shape = pick(others(SHAPES, [shape, ...CLOSE_SHAPE[shape]]))
  else if (diff === 'shape2' || diff === 'mix') odd.shape = pick(CLOSE_SHAPE[shape])
  else if (diff === 'color') odd.color = pick(others(COLORS, [color, ...CLOSE_COLOR[color]]))
  else if (diff === 'color2') odd.color = pick(CLOSE_COLOR[color])
  else if (diff === 'tilt') odd.rot = pick([-1, 1]) * 16
  else if (diff === 'tilt2') odd.rot = pick([-1, 1]) * 9
  else if (diff === 'mirror') odd.mirror = true
  else odd.size = pick([0.8, 1.18])
  const at = rnd(0, count - 1)
  // "mix": the other cards wear all kinds of colours, so only the shape gives the odd one away
  const cards = Array.from({ length: count }, (_, i) => {
    if (i === at) return diff === 'mix' ? { ...odd, color: rnd(0, COLORS - 1) } : odd
    return diff === 'mix' ? { ...base, color: rnd(0, COLORS - 1) } : base
  })
  return { cols, rows, cards, at }
}

function Shape({ c }: { c: Card }) {
  return (
    <div className="oo-fig oo-spr" aria-hidden="true" style={{
      backgroundImage: `url(${ATLAS})`, backgroundSize: `${COLORS * 100}% ${SHAPES * 100}%`,
      backgroundPosition: `${(c.color / (COLORS - 1)) * 100}% ${(c.shape / (SHAPES - 1)) * 100}%`,
      transform: `rotate(${c.rot}deg) scale(${c.mirror ? -c.size : c.size}, ${c.size})`,
    }} />
  )
}

function Game({ lang, onComplete, onExit, again }: P) {
  const t = tr(lang)
  const [n, setN] = useState(0), [time, setTime] = useState(30), [q, setQ] = useState(() => make(0))
  const [hints, setHints] = useState(3), [shown, setShown] = useState(false), [miss, setMiss] = useState(-1)
  const over = time <= 0
  useEffect(() => { const im = new Image(); im.src = ATLAS }, [])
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
            {q.cards.map((c, i) => (
              <button key={i} className={'mg-cell oo-cell' + (shown && i === q.at ? ' hint' : '') + (miss === i ? ' miss' : '')} onClick={() => tap(i)}>
                <Shape c={c} />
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
