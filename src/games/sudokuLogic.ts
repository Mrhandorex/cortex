// Mini Sudoku logic: 4x4 (2x2 boxes) and 6x6 (2x3 boxes) grids, generated with a unique solution.
import { shuffle } from './shared'

export type Spec = { n: number; br: number; bc: number } // size, rows per box, columns per box
export type Puzzle = { spec: Spec; puzzle: number[]; solution: number[] }

const SPEC4: Spec = { n: 4, br: 2, bc: 2 }
const SPEC6: Spec = { n: 6, br: 2, bc: 3 }

export const MAX_LEVEL = 10

// Levels 1-4: 4x4 with fewer and fewer given numbers. Levels 5-10: 6x6, the same idea.
export const levelSpec = (lv: number): { spec: Spec; clues: number } =>
  lv <= 4 ? { spec: SPEC4, clues: [9, 8, 7, 6][lv - 1] }
  : { spec: SPEC6, clues: [20, 18, 16, 15, 14, 13][Math.min(lv, MAX_LEVEL) - 5] }

// Seconds in which a puzzle earns the full time bonus (the bonus shrinks to zero at this time).
export const parSecs = (spec: Spec) => (spec.n === 4 ? 90 : 300)

const fits = (g: number[], s: Spec, i: number, v: number): boolean => {
  const r = Math.floor(i / s.n), c = i % s.n
  for (let k = 0; k < s.n; k++) if (g[r * s.n + k] === v || g[k * s.n + c] === v) return false
  const r0 = r - (r % s.br), c0 = c - (c % s.bc)
  for (let a = 0; a < s.br; a++) for (let b = 0; b < s.bc; b++) if (g[(r0 + a) * s.n + c0 + b] === v) return false
  return true
}

const candidates = (g: number[], s: Spec, i: number): number[] => {
  const out: number[] = []
  for (let v = 1; v <= s.n; v++) if (fits(g, s, i, v)) out.push(v)
  return out
}

// Number of solutions of a grid, counted up to `limit` (the cell with the fewest options is tried first).
const countSolutions = (g: number[], s: Spec, limit: number): number => {
  let best = -1, opts: number[] = []
  for (let i = 0; i < g.length; i++) {
    if (g[i] !== 0) continue
    const o = candidates(g, s, i)
    if (best === -1 || o.length < opts.length) { best = i; opts = o; if (o.length <= 1) break }
  }
  if (best === -1) return 1
  let total = 0
  for (const v of opts) {
    g[best] = v
    total += countSolutions(g, s, limit - total)
    g[best] = 0
    if (total >= limit) break
  }
  return total
}

// A complete valid grid, filled cell by cell in random order of numbers.
const fillGrid = (g: number[], s: Spec, i: number): boolean => {
  if (i === g.length) return true
  for (const v of shuffle(candidates(g, s, i))) {
    g[i] = v
    if (fillGrid(g, s, i + 1)) return true
  }
  g[i] = 0
  return false
}

export const makePuzzle = (lv: number): Puzzle => {
  const { spec, clues } = levelSpec(lv)
  const solution: number[] = new Array(spec.n * spec.n).fill(0)
  fillGrid(solution, spec, 0)
  const puzzle = [...solution]
  let filled = puzzle.length
  for (const i of shuffle(puzzle.map((_, k) => k))) {
    if (filled <= clues) break
    const keep = puzzle[i]
    puzzle[i] = 0
    if (countSolutions([...puzzle], spec, 2) === 1) filled--
    else puzzle[i] = keep // removing it would allow a second solution
  }
  return { spec, puzzle, solution }
}

// Time bonus for a puzzle solved in `secs` seconds (0 to 60).
export const timeBonus = (spec: Spec, secs: number): number => Math.max(0, Math.round(60 * (1 - secs / parSecs(spec))))

export const puzzleScore = (lv: number, spec: Spec, secs: number): number => 100 + 25 * lv + timeBonus(spec, secs)
