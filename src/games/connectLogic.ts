// Pure game logic for Connect Logic (no React): level generator + drawing rules.
// Every level is built from a full set of valid paths, so it always has a solution.

export type Pair = { a: number; b: number }
export type Level = { size: number; pairs: Pair[]; solution: number[][] }
export type State = { paths: number[][]; active: number | null; moves: number; hinted: boolean }

const rng = (seed: number) => {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export const config = (n: number): { size: number; pairs: number } => {
  if (n <= 3) return { size: 4, pairs: 3 }
  if (n <= 8) return { size: 5, pairs: n <= 5 ? 3 : 4 }
  if (n <= 16) return { size: 6, pairs: n <= 12 ? 4 : 5 }
  if (n <= 28) return { size: 7, pairs: n <= 22 ? 5 : 6 }
  return { size: 8, pairs: n <= 40 ? 6 : 7 }
}

export const adjacent = (size: number, a: number, b: number) =>
  Math.abs(((a / size) | 0) - ((b / size) | 0)) + Math.abs((a % size) - (b % size)) === 1

const neighbours = (size: number, i: number) => {
  const r = (i / size) | 0, c = i % size, out: number[] = []
  if (r > 0) out.push(i - size)
  if (r < size - 1) out.push(i + size)
  if (c > 0) out.push(i - 1)
  if (c < size - 1) out.push(i + 1)
  return out
}

// A random path that visits every cell once: start from a snake, then "backbite" it into a random shape.
const hamiltonian = (size: number, rand: () => number) => {
  const p: number[] = []
  for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) p.push(r * size + (r % 2 ? size - 1 - c : c))
  for (let it = 0; it < size * size * 12; it++) {
    if (rand() < 0.5) p.reverse()
    const nb = neighbours(size, p[0]).filter(x => x !== p[1])
    const q = nb[Math.floor(rand() * nb.length)]
    if (q === undefined) continue
    const j = p.indexOf(q)
    p.splice(0, j, ...p.slice(0, j).reverse())
  }
  return p
}

export const makeLevel = (n: number): Level => {
  const { size, pairs: k } = config(n)
  const rand = rng(n * 7919 + 13)
  const path = hamiltonian(size, rand)
  const len = Array(k).fill(3)
  for (let r = size * size - 3 * k; r > 0; r--) len[Math.floor(rand() * k)]++
  const solution: number[][] = []
  let at = 0
  for (const l of len) { solution.push(path.slice(at, at + l)); at += l }
  return { size, solution, pairs: solution.map(s => ({ a: s[0], b: s[s.length - 1] })) }
}

export const initState = (lv: Level): State => ({ paths: lv.pairs.map(() => []), active: null, moves: 0, hinted: false })

const endpointOf = (lv: Level, cell: number) => lv.pairs.findIndex(p => p.a === cell || p.b === cell)
const otherEnd = (lv: Level, k: number, cell: number) => (lv.pairs[k].a === cell ? lv.pairs[k].b : lv.pairs[k].a)

export const isDone = (lv: Level, st: State, k: number) => {
  const p = st.paths[k]
  return p.length > 1 && endpointOf(lv, p[0]) === k && p[p.length - 1] === otherEnd(lv, k, p[0])
}
export const doneCount = (lv: Level, st: State) => lv.pairs.filter((_, k) => isDone(lv, st, k)).length
export const solved = (lv: Level, st: State) => doneCount(lv, st) === lv.pairs.length
export const filled = (lv: Level, st: State) => st.paths.reduce((s, p) => s + p.length, 0) === lv.size * lv.size

// Finger/mouse goes down on a cell.
export const press = (lv: Level, st: State, cell: number): State => {
  const k = endpointOf(lv, cell)
  if (k >= 0) {
    const paths = st.paths.map(p => [...p])
    paths[k] = [cell]
    return { ...st, paths, active: k }
  }
  const owner = st.paths.findIndex(p => p.includes(cell))
  if (owner >= 0) {
    const paths = st.paths.map(p => [...p])
    paths[owner] = paths[owner].slice(0, paths[owner].indexOf(cell) + 1)
    return { ...st, paths, active: owner }
  }
  return enter(lv, st, cell)
}

// Finger/mouse moves onto a cell (or the player taps a neighbouring cell).
export const enter = (lv: Level, st: State, cell: number): State => {
  if (st.active === null) return st
  const k = st.active, p = st.paths[k], last = p[p.length - 1]
  if (cell === last || !adjacent(lv.size, last, cell)) return st
  const paths = st.paths.map(q => [...q])
  const i = p.indexOf(cell)
  if (i >= 0) { paths[k] = p.slice(0, i + 1); return { ...st, paths } } // walking back
  const e = endpointOf(lv, cell)
  if (e >= 0 && e !== k) return st
  if (st.paths.some((q, j) => j !== k && q.includes(cell))) return st
  paths[k] = [...p, cell]
  return { ...st, paths, moves: st.moves + 1, active: e === k ? null : k }
}

export const release = (st: State): State => st

// Shows the solution of the first unfinished pair; other paths in the way are cut back.
export const hint = (lv: Level, st: State): State => {
  const k = lv.pairs.findIndex((_, j) => !isDone(lv, st, j))
  if (k < 0) return st
  const sol = lv.solution[k]
  const paths = st.paths.map((p, j) => {
    if (j === k) return [...sol]
    const cut = p.findIndex(c => sol.includes(c))
    return cut >= 0 ? p.slice(0, Math.max(cut, 1)) : p
  })
  return { ...st, paths, active: null, hinted: true, moves: st.moves + 1 }
}

export const score = (lv: Level, st: State) => 10 + (filled(lv, st) ? 10 : 0) + (st.hinted ? 0 : 10)
