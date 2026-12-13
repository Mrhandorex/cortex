import { pick, rnd, shuffle } from './shared'

// Cube Fold: a flat net of six squares is shown; the player picks the cube it makes when folded.
// The net is folded in code (every face gets an outward normal n, a "right" r and an "up" u, all in cube space and
// right-handed: r x u = n). The 24 ways to look at that cube from a corner are every correct picture; anything else is wrong.

export type V3 = [number, number, number]
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
const neg = (a: V3): V3 => [-a[0] || 0, -a[1] || 0, -a[2] || 0]
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const eq = (a: V3, b: V3) => a[0] === b[0] && a[1] === b[1] && a[2] === b[2]
const key3 = (a: V3) => `${a[0]},${a[1]},${a[2]}`

export type Cell = [number, number] // [row, col]
export interface Folded { cell: Cell; n: V3; r: V3; u: V3 }

// Folds the net. Returns null when it is not a cube net (two squares land on the same side).
export function fold(cells: Cell[]): Folded[] | null {
  if (cells.length !== 6) return null
  const at = new Map(cells.map((c, i) => [`${c[0]},${c[1]}`, i]))
  const out: (Folded | null)[] = cells.map(() => null)
  out[0] = { cell: cells[0], n: [0, 0, 1], r: [1, 0, 0], u: [0, 1, 0] }
  const queue = [0]
  while (queue.length) {
    const i = queue.shift()!, p = out[i]!
    const [r0, c0] = cells[i]
    const nb: [number, number, (f: Folded) => Omit<Folded, 'cell'>][] = [
      [r0, c0 + 1, f => ({ n: f.r, r: neg(f.n), u: f.u })],   // right neighbour folds down around the right edge
      [r0, c0 - 1, f => ({ n: neg(f.r), r: f.n, u: f.u })],
      [r0 - 1, c0, f => ({ n: f.u, r: f.r, u: neg(f.n) })],   // the one above
      [r0 + 1, c0, f => ({ n: neg(f.u), r: f.r, u: f.n })],
    ]
    for (const [r, c, mk] of nb) {
      const j = at.get(`${r},${c}`)
      if (j === undefined || out[j]) continue
      out[j] = { cell: cells[j], ...mk(p) }
      queue.push(j)
    }
  }
  if (out.some(f => !f)) return null // not one connected piece
  const f = out as Folded[]
  if (new Set(f.map(x => key3(x.n))).size !== 6) return null
  return f
}

// ---------- nets ----------
// Every connected arrangement of six squares that folds into a cube (the 11 classic nets, in every position).
function allHexominoes(): Cell[][] {
  const seen = new Set<string>(), res: Cell[][] = []
  const norm = (cs: Cell[]) => {
    const mr = Math.min(...cs.map(c => c[0])), mc = Math.min(...cs.map(c => c[1]))
    return cs.map(c => [c[0] - mr, c[1] - mc] as Cell).sort((a, b) => a[0] - b[0] || a[1] - b[1])
  }
  const grow = (cs: Cell[]) => {
    if (cs.length === 6) {
      const n = norm(cs), k = n.map(c => c.join(',')).join(';')
      if (!seen.has(k)) { seen.add(k); res.push(n) }
      return
    }
    const have = new Set(cs.map(c => c.join(',')))
    for (const [r, c] of cs) for (const [dr, dc] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
      const x: Cell = [r + dr, c + dc]
      if (!have.has(x.join(','))) grow(norm([...cs, x]))
    }
  }
  grow([[0, 0]])
  return res
}
let NETS: Cell[][] | null = null
export const nets = () => (NETS ??= allHexominoes().filter(n => fold(n)))

// A net turned / mirrored at random (the 8 symmetries of the square grid), moved back to the corner.
export function randomSymmetry(cells: Cell[]): Cell[] {
  const t = rnd(0, 7)
  const m = cells.map(([r, c]) => {
    let a = r, b = c
    if (t & 1) { const x = a; a = b; b = -x }
    if (t & 2) { a = -a }
    if (t & 4) { b = -b }
    return [a, b] as Cell
  })
  const mr = Math.min(...m.map(c => c[0])), mc = Math.min(...m.map(c => c[1]))
  return m.map(c => [c[0] - mr, c[1] - mc] as Cell)
}

// ---------- the cube seen from a corner ----------
// Slots: 0 = top (+z), 1 = left side (+x), 2 = right side (+y). A face shows its picture turned k quarter turns.
export const SLOT_N: V3[] = [[0, 0, 1], [1, 0, 0], [0, 1, 0]]
const SLOT_R: V3[] = [[1, 0, 0], [0, 1, 0], [0, 0, 1]]
const SLOT_U: V3[] = [[0, 1, 0], [0, 0, 1], [1, 0, 0]]
export interface Seen { face: number; k: number }
export type View = [Seen, Seen, Seen]

// Right vector of a face in a slot when its picture is turned k quarter turns.
export function slotFrame(slot: number, k: number): { n: V3; r: V3; u: V3 } {
  const n = SLOT_N[slot], rs = SLOT_R[slot], us = SLOT_U[slot]
  const r = [rs, us, neg(rs), neg(us)][k % 4]
  return { n, r, u: cross(n, r) }
}

function rotations(): ((v: V3) => V3)[] {
  const res: ((v: V3) => V3)[] = []
  const perms = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]]
  for (const p of perms) for (let s = 0; s < 8; s++) {
    const sg = [s & 1 ? -1 : 1, s & 2 ? -1 : 1, s & 4 ? -1 : 1]
    const M = [0, 1, 2].map(i => { const row = [0, 0, 0]; row[p[i]] = sg[i]; return row })
    const det = M[0][0] * (M[1][1] * M[2][2] - M[1][2] * M[2][1]) - M[0][1] * (M[1][0] * M[2][2] - M[1][2] * M[2][0]) + M[0][2] * (M[1][0] * M[2][1] - M[1][1] * M[2][0])
    if (det !== 1) continue
    res.push(v => [M[0][0] * v[0] + M[0][1] * v[1] + M[0][2] * v[2], M[1][0] * v[0] + M[1][1] * v[1] + M[1][2] * v[2], M[2][0] * v[0] + M[2][1] * v[1] + M[2][2] * v[2]])
  }
  return res
}
const ROTS = rotations()

// All 24 correct views of a folded cube.
export function allViews(f: Folded[]): View[] {
  return ROTS.map(rot => {
    const v: Seen[] = [{ face: 0, k: 0 }, { face: 0, k: 0 }, { face: 0, k: 0 }]
    f.forEach((face, id) => {
      const n = rot(face.n), slot = SLOT_N.findIndex(s => eq(s, n))
      if (slot < 0) return
      const r = rot(face.r), rs = SLOT_R[slot], us = SLOT_U[slot]
      const k = [rs, us, neg(rs), neg(us)].findIndex(x => eq(x, r))
      v[slot] = { face: id, k }
    })
    return v as View
  })
}
export const viewKey = (v: View, glyphs: boolean) => v.map(s => (glyphs ? `${s.face}.${s.k}` : `${s.face}`)).join('|')

// ---------- one round ----------
export const NCOLORS = ['#18c8ee', '#a23ccf', '#ffa31f', '#ff6479', '#2fe08f', '#2f58f0'] // cyan, purple, orange, coral, green, blue (as on the cover)
export interface Round {
  cells: { r: number; c: number; face: number }[]
  rows: number; cols: number
  glyphs: boolean
  options: View[]
  answer: number
  looks: { color: number; glyph: number }[] // how each face looks (face id -> colour and picture)
  top: { face: number; k: number } // the face on top of the right picture and how far its picture is turned (true value, also in colour-only rounds)
}

export function makeRound(level: number): Round {
  const glyphs = level >= 5
  const cells = randomSymmetry(pick(nets()))
  const f = fold(cells)!
  // face id = index in `cells`; its colour and picture are shuffled
  const cs = shuffle([0, 1, 2, 3, 4, 5]), gs = shuffle([0, 1, 2, 3, 4, 5])
  const looks = cells.map((_, i) => ({ color: cs[i], glyph: gs[i] }))
  const views = allViews(f)
  const valid = new Set(views.map(v => viewKey(v, glyphs)))
  const good = pick(views)
  const norm = (v: View): View => (glyphs ? v : (v.map(s => ({ face: s.face, k: 0 })) as View))
  const correct = norm(good)

  const out: View[] = []
  const seen = new Set<string>([viewKey(correct, glyphs)])
  const hidden = (v: View) => [0, 1, 2, 3, 4, 5].filter(x => !v.some(s => s.face === x))
  const kinds = glyphs ? (level >= 8 ? ['rot', 'rot', 'rot', 'swap', 'replace'] : ['rot', 'swap', 'replace', 'rot']) : ['swap', 'replace', 'swap']
  for (let guard = 0; out.length < 3 && guard < 400; guard++) {
    const v = correct.map(s => ({ ...s })) as View
    const kind = pick(kinds), i = rnd(0, 2)
    if (kind === 'rot') v[i].k = (v[i].k + rnd(1, 3)) % 4
    else if (kind === 'swap') { const j = (i + rnd(1, 2)) % 3; const a = v[i].face, ka = v[i].k; v[i].face = v[j].face; v[i].k = v[j].k; v[j].face = a; v[j].k = ka }
    else { v[i].face = pick(hidden(correct)); if (glyphs) v[i].k = rnd(0, 3) }
    const k = viewKey(v, glyphs)
    if (valid.has(k) || seen.has(k)) continue
    seen.add(k); out.push(v)
  }
  // (very unlikely) not enough wrong pictures: fill with random invalid ones
  for (let guard = 0; out.length < 3 && guard < 2000; guard++) {
    const v = shuffle([0, 1, 2, 3, 4, 5]).slice(0, 3).map(face => ({ face, k: glyphs ? rnd(0, 3) : 0 })) as View
    const k = viewKey(v, glyphs)
    if (valid.has(k) || seen.has(k)) continue
    seen.add(k); out.push(v)
  }
  const options = shuffle([correct, ...out])
  return {
    cells: cells.map(([r, c], i) => ({ r, c, face: i })),
    rows: Math.max(...cells.map(c => c[0])) + 1, cols: Math.max(...cells.map(c => c[1])) + 1,
    glyphs, options, answer: options.indexOf(correct), looks, top: { face: good[0].face, k: good[0].k },
  }
}

export const MAX_LEVEL = 10
// 60 + 15 per level, plus up to 30 for speed (the full game can never go over 2000).
export const roundScore = (level: number, secs: number) => 60 + 15 * level + Math.max(0, Math.round(30 - secs))

// ---------- drawing helpers (isometric) ----------
const C30 = Math.cos(Math.PI / 6)
export const proj = (p: V3): [number, number] => [(p[1] - p[0]) * C30, (p[0] + p[1]) * 0.5 - p[2]]
export { add, neg }

// pictures in a 100x100 box, none of them looks the same turned by a quarter turn
export const GLYPHS: string[] = [
  'M50 8 L84 48 H62 V92 H38 V48 H16 Z',                  // arrow
  'M24 8 H46 V68 H82 V92 H24 Z',                          // L
  'M24 8 H80 V28 H46 V42 H70 V60 H46 V92 H24 Z',          // F
  'M20 8 H34 V40 L82 24 V62 L34 78 V92 H20 Z',            // flag
  'M20 92 V30 A30 30 0 0 1 80 30 V50 H52 V92 Z',          // hook
  'M10 78 A40 40 0 0 1 90 78 Z M45 30 H55 V44 H45 Z',     // dome
]
