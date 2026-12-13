import { type Cell, type V3, slotFrame } from './cubeLogic'

// The folding of a net, as a picture that can be played: every square swings down around its hinge, one ring of squares after the other.
// The animation ends exactly on the right-hand picture: the face that is on top there is the first one, turned the same way.
type M3 = number[][]
const mul = (a: M3, b: M3): M3 => [0, 1, 2].map(i => [0, 1, 2].map(j => a[i][0] * b[0][j] + a[i][1] * b[1][j] + a[i][2] * b[2][j]))
const app = (m: M3, v: V3): V3 => [0, 1, 2].map(i => m[i][0] * v[0] + m[i][1] * v[1] + m[i][2] * v[2]) as V3
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const I3: M3 = [[1, 0, 0], [0, 1, 0], [0, 0, 1]]
function rod(ax: V3, ang: number): M3 {
  const [x, y, z] = ax, c = Math.cos(ang), s = Math.sin(ang), t = 1 - c
  return [[t * x * x + c, t * x * y - s * z, t * x * z + s * y], [t * x * y + s * z, t * y * y + c, t * y * z - s * x], [t * x * z - s * y, t * y * z + s * x, t * z * z + c]]
}

export interface Hinge { parent: number; mid: V3; axis: V3; depth: number }
export interface Plan { cells: Cell[]; root: number; hinges: (Hinge | null)[]; depth: number; B: M3 }

export function plan(cells: Cell[], root: number, k: number): Plan {
  const P = (i: number): V3 => [cells[i][1], -cells[i][0], 0]
  const C0 = P(root)
  const hinges: (Hinge | null)[] = cells.map(() => null)
  const seen = new Set([root]), queue = [root]
  let depth = 0
  while (queue.length) {
    const i = queue.shift()!
    for (let j = 0; j < cells.length; j++) {
      if (seen.has(j)) continue
      const d = sub(P(j), P(i))
      if (Math.abs(d[0]) + Math.abs(d[1]) !== 1) continue
      const mid = sub([(P(i)[0] + P(j)[0]) / 2, (P(i)[1] + P(j)[1]) / 2, 0], C0)
      let axis: V3 = [Math.abs(d[1]), Math.abs(d[0]), 0]
      const t = app(rod(axis, Math.PI / 2), d)
      if (t[2] > -0.5) axis = [-axis[0], -axis[1], 0] // swing away from the viewer, under the paper
      const dp = (hinges[i]?.depth ?? 0) + 1
      hinges[j] = { parent: i, mid, axis, depth: dp }
      depth = Math.max(depth, dp)
      seen.add(j); queue.push(j)
    }
  }
  // the first square lies like the top of the right picture (turned k quarter turns)
  const { r, u, n } = slotFrame(0, k)
  const B: M3 = [[r[0], u[0], n[0]], [r[1], u[1], n[1]], [r[2], u[2], n[2]]]
  return { cells, root, hinges, depth, B }
}

export interface DrawnFace {
  i: number; pts: [number, number][]; facing: boolean; depth: number
  shade: number // how dark the face is when lit from the side (0 to .5)
  n: V3; rv: V3 // world normal of the printed side and the face's right direction (for checks)
  glyph: [number, number, number, number, number, number] // matrix of a 100x100 picture drawn on the face (before the scale)
}

const dot = (a: number[], b: number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const NORM = Math.SQRT2 * Math.cos(Math.PI / 6) // length of the isometric axes in proj()
const tr3 = (m: M3): M3 => [0, 1, 2].map(i => [0, 1, 2].map(j => m[j][i]))
// camera: it starts straight above the flat net (the picture of the net in the game: columns to the right, rows downward)
// and turns, while the net folds, into the isometric view of the right-hand cube.
const TOP: M3 = [[1, 0, 0], [0, -1, 0], [0, 0, -1]] // rows: screen right, screen down, into the screen (model coordinates)
function camera(B: M3, s: number): M3 {
  const c = Math.cos(Math.PI / 6)
  const R: V3 = [-c / NORM, c / NORM, 0], D: V3 = [0.5 / NORM, 0.5 / NORM, -1 / NORM]
  const W: V3 = [R[1] * D[2] - R[2] * D[1], R[2] * D[0] - R[0] * D[2], R[0] * D[1] - R[1] * D[0]]
  const iso: M3 = [R, D, W]
  const V1 = mul(iso, B)                 // final view, in model coordinates
  const Q = mul(V1, tr3(TOP))            // the turn from the first view to the last
  // axis and angle of Q (through a quaternion, so a half turn is fine too)
  const t = Q[0][0] + Q[1][1] + Q[2][2]
  let w: number, x: number, y: number, z: number
  if (t > 0) { const k = Math.sqrt(t + 1) * 2; w = k / 4; x = (Q[2][1] - Q[1][2]) / k; y = (Q[0][2] - Q[2][0]) / k; z = (Q[1][0] - Q[0][1]) / k }
  else if (Q[0][0] > Q[1][1] && Q[0][0] > Q[2][2]) { const k = Math.sqrt(1 + Q[0][0] - Q[1][1] - Q[2][2]) * 2; w = (Q[2][1] - Q[1][2]) / k; x = k / 4; y = (Q[0][1] + Q[1][0]) / k; z = (Q[0][2] + Q[2][0]) / k }
  else if (Q[1][1] > Q[2][2]) { const k = Math.sqrt(1 + Q[1][1] - Q[0][0] - Q[2][2]) * 2; w = (Q[0][2] - Q[2][0]) / k; x = (Q[0][1] + Q[1][0]) / k; y = k / 4; z = (Q[1][2] + Q[2][1]) / k }
  else { const k = Math.sqrt(1 + Q[2][2] - Q[0][0] - Q[1][1]) * 2; w = (Q[1][0] - Q[0][1]) / k; x = (Q[0][2] + Q[2][0]) / k; y = (Q[1][2] + Q[2][1]) / k; z = k / 4 }
  if (w < 0) { w = -w; x = -x; y = -y; z = -z }
  const sn = Math.hypot(x, y, z)
  if (sn < 1e-9) return TOP
  return mul(rod([x / sn, y / sn, z / sn], s * 2 * Math.atan2(sn, w)), TOP)
}

// progress p from 0 (flat, seen from above exactly as in the game) to 1 (folded, isometric view of the right cube)
export function pose(pl: Plan, p: number, scale: number): DrawnFace[] {
  const { cells, hinges, depth, B } = pl
  const aff: { R: M3; b: V3 }[] = cells.map(() => ({ R: I3, b: [0, 0, 0] as V3 }))
  const order = cells.map((_, i) => i).sort((a, b) => (hinges[a]?.depth ?? 0) - (hinges[b]?.depth ?? 0))
  for (const j of order) {
    const h = hinges[j]
    if (!h) continue
    const t = Math.max(0, Math.min(1, p * depth - (h.depth - 1)))
    const ease = t * t * (3 - 2 * t)
    const Rh = rod(h.axis, ease * (Math.PI / 2))
    const m = h.mid, Rm = app(Rh, m)
    const par = aff[h.parent]
    // x -> parent( Rh (x - mid) + mid )
    const inner: V3 = [m[0] - Rm[0], m[1] - Rm[1], m[2] - Rm[2]]
    aff[j] = { R: mul(par.R, Rh), b: [0, 1, 2].map(k => par.R[k][0] * inner[0] + par.R[k][1] * inner[1] + par.R[k][2] * inner[2] + par.b[k]) as V3 }
  }
  const s = p * p * (3 - 2 * p)
  const V = camera(B, s), f = (1 + (NORM - 1) * s) * scale
  const toward: V3 = [-V[2][0], -V[2][1], -V[2][2]] // direction to the viewer, in model coordinates
  const scr = (q: V3): [number, number] => [dot(V[0], q) * f, dot(V[1], q) * f]
  // a point of square j, in model coordinates (the folded cube is centred on the origin)
  const model = (j: number, q: V3): V3 => {
    const a = app(aff[j].R, q)
    return [a[0] + aff[j].b[0], a[1] + aff[j].b[1], a[2] + aff[j].b[2] + 0.5]
  }
  const C0: V3 = [cells[pl.root][1], -cells[pl.root][0], 0]
  const out: DrawnFace[] = cells.map((c, j) => {
    const ctr = sub([c[1], -c[0], 0], C0)
    const pt = (dx: number, dy: number): V3 => model(j, [ctr[0] + dx, ctr[1] + dy, 0])
    const corners = [pt(-0.5, 0.5), pt(0.5, 0.5), pt(0.5, -0.5), pt(-0.5, -0.5)]
    const O = corners[0], X = corners[1], Y = corners[3]
    const ex = sub(X, O), ey = sub(Y, O)
    const nm: V3 = [-(ex[1] * ey[2] - ex[2] * ey[1]), -(ex[2] * ey[0] - ex[0] * ey[2]), -(ex[0] * ey[1] - ex[1] * ey[0])]
    const nrm = app(B, nm) // world normal of the printed side
    const cen: V3 = [(O[0] + X[0] + corners[2][0] + Y[0]) / 4, (O[1] + X[1] + corners[2][1] + Y[1]) / 4, (O[2] + X[2] + corners[2][2] + Y[2]) / 4]
    const po = scr(model(j, [ctr[0] - 0.3, ctr[1] + 0.3, 0])), px = scr(model(j, [ctr[0] + 0.3, ctr[1] + 0.3, 0])), py = scr(model(j, [ctr[0] - 0.3, ctr[1] - 0.3, 0]))
    const k = 1 / 100 // the glyph box covers 0.6 of the face: (px - po) is already 0.6 long
    return {
      shade: (() => { const l = Math.hypot(nrm[0], nrm[1], nrm[2]) || 1; return 0.18 * Math.max(0, nrm[0] / l) + 0.34 * Math.max(0, nrm[1] / l) })(),
      i: j, facing: dot(nm, toward) > 1e-6, depth: dot(cen, toward), n: nrm.map(v => Math.round(v)) as V3, rv: app(B, ex).map(v => Math.round(v)) as V3,
      pts: corners.map(q => scr(q)),
      glyph: [(px[0] - po[0]) * k, (px[1] - po[1]) * k, (py[0] - po[0]) * k, (py[1] - po[1]) * k, po[0], po[1]],
    }
  })
  return out.sort((a, b) => a.depth - b.depth)
}
