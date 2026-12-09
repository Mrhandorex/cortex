// Pure game logic for Connect Logic (no React): level generator + drawing rules.
// Every level is cut from one path that visits every cell, so a full-board solution always exists.
// Rules: connect every pair AND fill every cell. From level 10, walls block some moves between cells.

export type Pair = { a: number; b: number }
export type Level = { n: number; size: number; pairs: Pair[]; solution: number[][]; walls: string[] }
export type State = { paths: number[][]; active: number | null; moves: number; hints: number }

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

// Board size, number of colour pairs and walls for level n. Fewer pairs on a big board = longer, harder paths.
export const config = (n: number): { size: number; pairs: number; walls: number } => {
  if (n <= 3) return { size: 5, pairs: n <= 1 ? 4 : 3, walls: 0 }
  if (n <= 8) return { size: 6, pairs: n <= 5 ? 5 : 4, walls: 0 }
  if (n <= 15) return { size: 7, pairs: n <= 11 ? 6 : 5, walls: n >= 10 ? 2 + (n - 10) : 0 }
  if (n <= 25) return { size: 8, pairs: n <= 20 ? 7 : 6, walls: 4 + Math.floor((n - 16) / 2) }
  if (n <= 40) return { size: 9, pairs: n <= 32 ? 8 : 7, walls: 6 + Math.floor((n - 26) / 3) }
  return { size: 10, pairs: n <= 60 ? 9 : 8, walls: Math.min(16, 10 + Math.floor((n - 41) / 5)) }
}

const edge = (a: number, b: number) => (a < b ? `${a}-${b}` : `${b}-${a}`)

export const adjacent = (size: number, a: number, b: number) =>
  Math.abs(((a / size) | 0) - ((b / size) | 0)) + Math.abs((a % size) - (b % size)) === 1

export const canStep = (lv: Level, a: number, b: number) => adjacent(lv.size, a, b) && !lv.walls.includes(edge(a, b))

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
  for (let it = 0; it < size * size * 20; it++) {
    if (rand() < 0.5) p.reverse()
    const nb = neighbours(size, p[0]).filter(x => x !== p[1])
    const q = nb[Math.floor(rand() * nb.length)]
    if (q === undefined) continue
    const j = p.indexOf(q)
    p.splice(0, j, ...p.slice(0, j).reverse())
  }
  return p
}

// How many corners a path has: straight runs make puzzles too easy.
const turns = (size: number, s: number[]) => {
  let t = 0
  for (let i = 2; i < s.length; i++) if (s[i] - s[i - 1] !== s[i - 1] - s[i - 2]) t++
  return t
}

const build = (n: number, attempt: number): Level => {
  const { size, pairs: k, walls: w } = config(n)
  const rand = rng(n * 7919 + 13 + attempt * 104729)
  const path = hamiltonian(size, rand)
  const total = size * size, min = Math.max(3, Math.floor((total / k) * 0.45))
  const len = Array(k).fill(min)
  for (let r = total - min * k; r > 0; r--) len[Math.floor(rand() * k)]++
  const solution: number[][] = []
  let at = 0
  for (const l of len) { solution.push(path.slice(at, at + l)); at += l }

  // Walls go only between cells that the solution never walks between, so the level stays solvable.
  const used = new Set<string>()
  solution.forEach(s => s.slice(1).forEach((c, i) => used.add(edge(s[i], c))))
  const free: string[] = []
  for (let i = 0; i < total; i++) for (const j of neighbours(size, i)) if (i < j && !used.has(edge(i, j))) free.push(edge(i, j))
  const walls: string[] = []
  while (walls.length < w && free.length) walls.push(free.splice(Math.floor(rand() * free.length), 1)[0])

  return { n, size, solution, walls, pairs: solution.map(s => ({ a: s[0], b: s[s.length - 1] })) }
}

// Try a few candidates and keep the one with the most winding paths.
export const makeLevel = (n: number): Level => {
  let best = build(n, 0), bestT = -1
  for (let a = 0; a < 6; a++) {
    const lv = a ? build(n, a) : best
    const t = Math.min(...lv.solution.map(s => turns(lv.size, s)))
    if (t > bestT) { best = lv; bestT = t }
  }
  return best
}

export const initState = (lv: Level): State => ({ paths: lv.pairs.map(() => []), active: null, moves: 0, hints: 0 })

const endpointOf = (lv: Level, cell: number) => lv.pairs.findIndex(p => p.a === cell || p.b === cell)
const otherEnd = (lv: Level, k: number, cell: number) => (lv.pairs[k].a === cell ? lv.pairs[k].b : lv.pairs[k].a)

export const isDone = (lv: Level, st: State, k: number) => {
  const p = st.paths[k]
  return p.length > 1 && endpointOf(lv, p[0]) === k && p[p.length - 1] === otherEnd(lv, k, p[0])
}
export const doneCount = (lv: Level, st: State) => lv.pairs.filter((_, k) => isDone(lv, st, k)).length
export const filledCount = (st: State) => st.paths.reduce((s, p) => s + p.length, 0)
export const filled = (lv: Level, st: State) => filledCount(st) === lv.size * lv.size
export const connected = (lv: Level, st: State) => doneCount(lv, st) === lv.pairs.length
export const solved = (lv: Level, st: State) => connected(lv, st) && filled(lv, st)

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

// Finger/mouse moves onto a cell. Crossing another colour cuts that path back (like the classic game).
export const enter = (lv: Level, st: State, cell: number): State => {
  if (st.active === null) return st
  const k = st.active, p = st.paths[k], last = p[p.length - 1]
  if (cell === last || !canStep(lv, last, cell)) return st
  const paths = st.paths.map(q => [...q])
  const i = p.indexOf(cell)
  if (i >= 0) { paths[k] = p.slice(0, i + 1); return { ...st, paths } } // walking back
  const e = endpointOf(lv, cell)
  if (e >= 0 && e !== k) return st
  const other = st.paths.findIndex((q, j) => j !== k && q.includes(cell))
  if (other >= 0) paths[other] = paths[other].slice(0, paths[other].indexOf(cell))
  paths[k] = [...p, cell]
  return { ...st, paths, moves: st.moves + 1, active: e === k ? null : k }
}

// Shows the solution of the first unfinished pair; other paths in the way are cut back.
export const hint = (lv: Level, st: State): State => {
  const same = (j: number) => [st.paths[j].join(), [...st.paths[j]].reverse().join()].includes(lv.solution[j].join())
  const k = lv.pairs.findIndex((_, j) => !same(j))
  if (k < 0) return st
  const sol = lv.solution[k]
  const paths = st.paths.map((p, j) => {
    if (j === k) return [...sol]
    const cut = p.findIndex(c => sol.includes(c))
    return cut >= 0 ? p.slice(0, cut) : p
  })
  return { ...st, paths, active: null, hints: st.hints + 1, moves: st.moves + 1 }
}

// Bigger boards pay more; every hint costs 10 points.
export const score = (lv: Level, st: State) => Math.max(10, 10 + lv.size * 4 + lv.walls.length - st.hints * 10)
