// Rules and computer opponents for the head-to-head games (Drop Four, Dots and Boxes, Memory Duel).
// Pure functions only, so they can be tested without a screen. Levels: 0 easy, 1 medium, 2 hard.
export type Level = 0 | 1 | 2
export type Rand = () => number

const pick = <T,>(r: Rand, a: T[]): T => a[Math.floor(r() * a.length)]

// ===================== Drop Four (Connect 4): 7 columns x 6 rows =====================
export const C4R = 6, C4C = 7
export type C4Board = number[] // index = row * 7 + col, row 0 is the top; 0 empty, 1 / 2 = player
export const c4New = (): C4Board => new Array(C4R * C4C).fill(0)
export const c4Row = (b: C4Board, col: number): number => { for (let r = C4R - 1; r >= 0; r--) if (b[r * C4C + col] === 0) return r; return -1 }
export const c4Full = (b: C4Board) => b.every(v => v !== 0)
const DIRS: [number, number][] = [[0, 1], [1, 0], [1, 1], [1, -1]]
// the four cells (or more) that make a line through the piece just placed at (r,c), or null
export function c4Line(b: C4Board, r: number, c: number): number[] | null {
  const p = b[r * C4C + c]
  if (!p) return null
  for (const [dr, dc] of DIRS) {
    const cells = [r * C4C + c]
    for (const s of [1, -1]) for (let k = 1; k < 4; k++) { const rr = r + dr * k * s, cc = c + dc * k * s; if (rr < 0 || rr >= C4R || cc < 0 || cc >= C4C || b[rr * C4C + cc] !== p) break; cells.push(rr * C4C + cc) }
    if (cells.length >= 4) return cells
  }
  return null
}
const ORDER = [3, 2, 4, 1, 5, 0, 6]
const WINDOWS: number[][] = (() => {
  const w: number[][] = []
  for (let r = 0; r < C4R; r++) for (let c = 0; c < C4C; c++) for (const [dr, dc] of DIRS) {
    const er = r + dr * 3, ec = c + dc * 3
    if (er < 0 || er >= C4R || ec < 0 || ec >= C4C) continue
    w.push([0, 1, 2, 3].map(k => (r + dr * k) * C4C + c + dc * k))
  }
  return w
})()
function c4Eval(b: C4Board, me: number): number {
  const op = 3 - me
  let s = 0
  for (let r = 0; r < C4R; r++) if (b[r * C4C + 3] === me) s += 3; else if (b[r * C4C + 3] === op) s -= 3
  for (const w of WINDOWS) {
    let m = 0, o = 0
    for (const i of w) { const v = b[i]; if (v === me) m++; else if (v === op) o++ }
    if (m && o) continue
    if (m === 3) s += 6; else if (m === 2) s += 2
    if (o === 3) s -= 7; else if (o === 2) s -= 2
  }
  return s
}
// value of the position for the player who is about to move (negamax with alpha-beta)
function c4Nega(b: C4Board, depth: number, alpha: number, beta: number, p: number, last: [number, number]): number {
  if (c4Line(b, last[0], last[1])) return -100000 - depth // the player before has just won
  if (depth === 0 || c4Full(b)) return c4Eval(b, p)
  let best = -Infinity
  for (const col of ORDER) {
    const r = c4Row(b, col)
    if (r < 0) continue
    b[r * C4C + col] = p
    const v = -c4Nega(b, depth - 1, -beta, -alpha, 3 - p, [r, col])
    b[r * C4C + col] = 0
    if (v > best) best = v
    if (best > alpha) alpha = best
    if (alpha >= beta) break
  }
  return best
}
export function c4Choose(board: C4Board, p: number, level: Level, r: Rand): number {
  const b = board.slice(), open = ORDER.filter(c => c4Row(b, c) >= 0)
  const wins = (who: number) => open.filter(c => { const row = c4Row(b, c); b[row * C4C + c] = who; const w = !!c4Line(b, row, c); b[row * C4C + c] = 0; return w })
  const mine = wins(p); if (mine.length && (level > 0 || r() < 0.8)) return mine[0]
  const theirs = wins(3 - p); if (theirs.length && (level > 0 || r() < 0.75)) return theirs[0]
  if (level === 0 && r() < 0.5) return pick(r, open)
  const depth = level === 0 ? 2 : level === 1 ? 4 : 7
  let bestV = -Infinity, bestCols: number[] = []
  for (const col of open) {
    const row = c4Row(b, col); b[row * C4C + col] = p
    const v = -c4Nega(b, depth - 1, -Infinity, Infinity, 3 - p, [row, col])
    b[row * C4C + col] = 0
    if (v > bestV + (level === 2 ? 0 : 1)) { bestV = v; bestCols = [col] } else if (Math.abs(v - bestV) <= (level === 2 ? 0 : 1)) bestCols.push(col)
  }
  return pick(r, bestCols.length ? bestCols : open)
}

// ===================== Dots and Boxes: 4 x 4 boxes =====================
export const DB_R = 4, DB_C = 4
export const DB_H = (DB_R + 1) * DB_C, DB_E = DB_H + DB_R * (DB_C + 1) // horizontal edges first, then vertical ones
export type DBState = { edges: number[]; boxes: number[] } // 0 free, otherwise player number (1..4)
export const dbNew = (): DBState => ({ edges: new Array(DB_E).fill(0), boxes: new Array(DB_R * DB_C).fill(0) })
const hE = (r: number, c: number) => r * DB_C + c
const vE = (r: number, c: number) => DB_H + r * (DB_C + 1) + c
export const dbSides = (box: number): number[] => { const r = Math.floor(box / DB_C), c = box % DB_C; return [hE(r, c), hE(r + 1, c), vE(r, c), vE(r, c + 1)] }
export const dbEdgeBoxes = (e: number): number[] => {
  const out: number[] = []
  if (e < DB_H) { const r = Math.floor(e / DB_C), c = e % DB_C; if (r > 0) out.push((r - 1) * DB_C + c); if (r < DB_R) out.push(r * DB_C + c) }
  else { const k = e - DB_H, r = Math.floor(k / (DB_C + 1)), c = k % (DB_C + 1); if (c > 0) out.push(r * DB_C + c - 1); if (c < DB_C) out.push(r * DB_C + c) }
  return out
}
export const dbDrawn = (s: DBState, box: number) => dbSides(box).filter(e => s.edges[e]).length
// draw an edge for player p: returns the new state and how many boxes it completed (the player then plays again)
export function dbPlay(s: DBState, e: number, p: number): { s: DBState; got: number } {
  const edges = s.edges.slice(), boxes = s.boxes.slice()
  edges[e] = p
  let got = 0
  for (const bx of dbEdgeBoxes(e)) if (!boxes[bx] && dbSides(bx).every(x => edges[x])) { boxes[bx] = p; got++ }
  return { s: { edges, boxes }, got }
}
export const dbFree = (s: DBState) => { const o: number[] = []; for (let e = 0; e < DB_E; e++) if (!s.edges[e]) o.push(e); return o }
const dbCompleting = (s: DBState) => dbFree(s).filter(e => dbEdgeBoxes(e).some(b => !s.boxes[b] && dbDrawn(s, b) === 3))
const dbSafe = (s: DBState) => dbFree(s).filter(e => dbEdgeBoxes(e).every(b => s.boxes[b] || dbDrawn(s, b) < 2))
// boxes the opponent could grab in a row if the board is left as it is (greedy count)
function dbGrabbable(s0: DBState): number {
  let s = s0, n = 0
  for (;;) {
    const e = dbCompleting(s)[0]
    if (e === undefined) return n
    const m = dbPlay(s, e, 9); s = m.s; n += m.got
  }
}
export function dbChoose(s: DBState, level: Level, r: Rand): number {
  const free = dbFree(s), take = dbCompleting(s)
  if (take.length && (level > 0 || r() < 0.65)) return pick(r, take)
  if (level === 0) return pick(r, free)
  const safe = dbSafe(s)
  if (safe.length) return pick(r, safe)
  if (level === 1) return pick(r, free)
  // nothing is safe: give away as little as possible
  let best = Infinity, picks: number[] = []
  for (const e of free) { const g = dbGrabbable(dbPlay(s, e, 1).s); if (g < best) { best = g; picks = [e] } else if (g === best) picks.push(e) }
  return pick(r, picks)
}

// ===================== Memory Duel =====================
export type Mem = { known: Map<number, number>[] } // for each computer player: card index -> symbol it remembers seeing
export const memNew = (bots: number): Mem => ({ known: Array.from({ length: bots }, () => new Map<number, number>()) })
const RECALL: Record<Level, number> = { 0: 0.3, 1: 0.6, 2: 0.92 }
// every computer player sees each flipped card, and keeps it in mind with a chance that depends on the level
export function memSee(m: Mem, idx: number, sym: number, level: Level, r: Rand) { for (const k of m.known) if (r() < RECALL[level]) k.set(idx, sym) }
export function memForget(m: Mem, idxs: number[]) { for (const k of m.known) for (const i of idxs) k.delete(i) }
const unrevealed = (taken: boolean[], skip: number[]) => taken.map((t, i) => (t || skip.includes(i) ? -1 : i)).filter(i => i >= 0)
// first card of a turn
export function memFirst(m: Mem, bot: number, symbols: number[], taken: boolean[], r: Rand): number {
  const k = m.known[bot], seen = new Map<number, number>()
  for (const [i, s] of k) {
    if (taken[i]) continue
    if (seen.has(s)) return seen.get(s)! // a pair is known: start with one of its cards, the second completes it
    seen.set(s, i)
  }
  void symbols
  const fresh = unrevealed(taken, []).filter(i => !k.has(i))
  return pick(r, fresh.length ? fresh : unrevealed(taken, []))
}
// second card, after the first one (index `first`, symbol `sym`) has been shown
export function memSecond(m: Mem, bot: number, first: number, sym: number, taken: boolean[], r: Rand): number {
  const k = m.known[bot]
  for (const [i, s] of k) if (i !== first && !taken[i] && s === sym) return i // the mate of the first card is remembered
  const fresh = unrevealed(taken, [first]).filter(i => !k.has(i))
  return pick(r, fresh.length ? fresh : unrevealed(taken, [first]))
}
