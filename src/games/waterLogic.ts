import { shuffle } from './shared'

// Water Pour rules and a small solver (used to make sure every level can be won, and for hints).
// A tube is a list of colour numbers from bottom to top; every tube holds up to CAP segments.
export const CAP = 4
export type Tubes = number[][]
export type Move = [number, number]

const topRun = (t: number[]) => { let n = 0; while (n < t.length && t[t.length - 1 - n] === t[t.length - 1]) n++; return n }
const uniform = (t: number[]) => t.length > 0 && t.every(c => c === t[0])

export const canPour = (ts: Tubes, a: number, b: number) => {
  const s = ts[a], d = ts[b]
  if (a === b || s.length === 0 || d.length >= CAP) return false
  return d.length === 0 || d[d.length - 1] === s[s.length - 1]
}

export const pour = (ts: Tubes, a: number, b: number): Tubes => {
  const n = ts.map(t => [...t])
  const k = Math.min(topRun(n[a]), CAP - n[b].length)
  for (let i = 0; i < k; i++) n[b].push(n[a].pop() as number)
  return n
}

export const isSolved = (ts: Tubes) => ts.every(t => t.length === 0 || (t.length === CAP && uniform(t)))

const key = (ts: Tubes) => ts.map(t => t.join('')).sort().join('|')

// Depth-first search with a node limit. Returns the list of moves, or null if none was found in time.
export const solve = (start: Tubes, limit = 40000): Move[] | null => {
  const seen = new Set<string>()
  let nodes = 0
  const go = (ts: Tubes, path: Move[]): Move[] | null => {
    if (isSolved(ts)) return path
    if (++nodes > limit) return null
    const k = key(ts)
    if (seen.has(k)) return null
    seen.add(k)
    const moves: { m: Move; score: number }[] = []
    for (let a = 0; a < ts.length; a++) {
      const s = ts[a]
      if (s.length === 0 || (s.length === CAP && uniform(s))) continue
      for (let b = 0; b < ts.length; b++) {
        if (!canPour(ts, a, b)) continue
        if (ts[b].length === 0 && uniform(s)) continue // moving a pure tube into an empty one changes nothing
        // prefer pouring onto the same colour, and moves that empty a tube
        const score = (ts[b].length > 0 ? 2 : 0) + (topRun(s) === s.length ? 1 : 0)
        moves.push({ m: [a, b], score })
      }
    }
    moves.sort((x, y) => y.score - x.score)
    for (const { m } of moves) {
      const r = go(pour(ts, m[0], m[1]), [...path, m])
      if (r) return r
      if (nodes > limit) return null
    }
    return null
  }
  return go(start, [])
}

export const colorsFor = (level: number) => Math.min(8, 2 + level) // level 1 = 3 colours ... level 6+ = 8

// A random level: `colors` colours x CAP segments mixed over `colors` tubes, plus two empty tubes. Only solvable boards are kept.
export const makeLevel = (level: number): Tubes => {
  const c = colorsFor(level)
  let last: Tubes = []
  for (let tries = 0; tries < 40; tries++) {
    const bag = shuffle(Array.from({ length: c * CAP }, (_, i) => Math.floor(i / CAP)))
    const ts: Tubes = Array.from({ length: c }, (_, i) => bag.slice(i * CAP, (i + 1) * CAP))
    ts.push([], [])
    last = ts
    if (ts.some(t => uniform(t))) continue // a ready-made tube makes the level too easy
    if (solve(ts)) return ts
  }
  return last
}
