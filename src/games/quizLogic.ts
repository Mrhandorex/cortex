import { VERBAL } from './quizBank'
import { type Lang, pick, rnd, shuffle } from './shared'

// Logic Quiz: 10 questions, from easy to hard, four answers each and exactly one of them correct.
export type Head = 'next' | 'solve' | 'calc' | 'letter' | 'map' | 'verbal'
export type Question = { head: Head; body: string; opts: string[]; correct: number }

const wrap = (head: Head, body: string, ans: string, wrong: string[]): Question => {
  const opts = shuffle([ans, ...wrong])
  return { head, body, opts, correct: opts.indexOf(ans) }
}

// Three wrong numbers that look plausible: the `near` hints first, then values close to the answer.
const numWrong = (ans: number, near: number[]): string[] => {
  const ok = (v: number) => Number.isInteger(v) && v !== ans && (v >= 0 || ans < 0)
  const out: number[] = []
  for (const v of shuffle(near)) if (ok(v) && !out.includes(v) && out.length < 3) out.push(v)
  for (const v of shuffle([ans + 1, ans - 1, ans + 2, ans - 2, ans + 10, ans - 10, ans + 3, ans - 3, ans + 5])) if (ok(v) && !out.includes(v) && out.length < 3) out.push(v)
  for (let k = 11; out.length < 3; k++) if (!out.includes(ans + k)) out.push(ans + k)
  return out.map(String)
}
const numQ = (head: Head, body: string, ans: number, near: number[] = []) => wrap(head, body, String(ans), numWrong(ans, near))

const series = (terms: number[], ans: number, near: number[] = []) => numQ('next', `${terms.join(', ')}, ?`, ans, near)

export const seqArith = (): Question => {
  const down = Math.random() < 0.25, d = rnd(2, 9) * (down ? -1 : 1), a = down ? rnd(30, 60) : rnd(1, 25)
  return series([0, 1, 2, 3].map(i => a + i * d), a + 4 * d, [a + 4 * d + d, a + 3 * d])
}

export const seqMedium = (): Question => {
  const t = rnd(0, 2)
  if (t === 0) { const a = rnd(1, 4), r = pick([2, 3]); return series([0, 1, 2, 3].map(i => a * r ** i), a * r ** 4, [a * r ** 3 + r, a * r ** 4 + a]) }
  if (t === 1) { const s = rnd(1, 6); return series([0, 1, 2, 3].map(i => (s + i) ** 2), (s + 4) ** 2, [(s + 3) ** 2 + 1, (s + 4) ** 2 - 1]) }
  const x = rnd(1, 12), a = rnd(2, 6), b = rnd(7, 12), v = [x]
  for (let i = 0; i < 5; i++) v.push(v[i] + (i % 2 === 0 ? a : b))
  return series(v.slice(0, 5), v[5], [v[4] + b, v[4] + a + 1])
}

export const seqHard = (): Question => {
  const t = rnd(0, 3)
  if (t === 0) { // differences grow by 1
    const x = rnd(1, 10), d = rnd(1, 3), v = [x]
    for (let i = 0; i < 5; i++) v.push(v[i] + d + i)
    return series(v.slice(0, 5), v[5], [v[4] + d + 3, v[4] + d + 5])
  }
  if (t === 1) { // each term is the sum of the two before it
    const a = rnd(1, 4), b = rnd(a + 1, 6), v = [a, b]
    for (let i = 2; i < 6; i++) v.push(v[i - 1] + v[i - 2])
    return series(v.slice(0, 5), v[5], [v[4] + v[3] + 1, v[4] * 2])
  }
  if (t === 2) { // two sequences taking turns
    const u = rnd(1, 9), d1 = rnd(2, 5), w = rnd(10, 30), d2 = rnd(3, 9)
    return series([u, w, u + d1, w + d2, u + 2 * d1], w + 2 * d2, [u + 3 * d1, w + d2 + d1])
  }
  const k = pick([2, 3]), c = pick([-1, 1, 2]), v = [rnd(2, 5)]
  for (let i = 0; i < 4; i++) v.push(v[i] * k + c)
  return series(v.slice(0, 4), v[4], [v[3] * k, v[3] * k + c + 1])
}

export const missing = (level: 1 | 2 | 3): Question => {
  if (level === 1) {
    const t = rnd(0, 3), b = rnd(2, 15)
    if (t === 0) { const x = rnd(2, 20); return numQ('solve', `? + ${b} = ${x + b}`, x, [x + b, x - b]) }
    if (t === 1) { const c = rnd(3, 20); return numQ('solve', `? − ${b} = ${c}`, c + b, [c - b, c]) }
    const a = rnd(2, 9), x = rnd(2, 12)
    return t === 2 ? numQ('solve', `${a} × ? = ${a * x}`, x, [a * x, a + x]) : numQ('solve', `? ÷ ${a} = ${x}`, a * x, [a + x, x])
  }
  if (level === 2) {
    const a = rnd(2, 9), x = rnd(2, 9), b = rnd(1, 15)
    return Math.random() < 0.5 ? numQ('solve', `${a} × ? + ${b} = ${a * x + b}`, x, [a * x, x + b]) : numQ('solve', `${a} × ? − ${b} = ${a * x - b}`, x, [a * x, x - b < 0 ? x + b : x - b])
  }
  const t = rnd(0, 2)
  if (t === 0) { const a = rnd(2, 6), x = rnd(2, 9), b = rnd(1, 9); return numQ('solve', `${a} × (? + ${b}) = ${a * (x + b)}`, x, [x + b, a * x]) }
  if (t === 1) { const a = rnd(2, 6), m = rnd(2, 9), b = rnd(1, 12); return numQ('solve', `? ÷ ${a} + ${b} = ${m + b}`, a * m, [m, m + b]) }
  const r = rnd(3, 12); return numQ('solve', `? × ? = ${r * r}`, r, [r + 1, r - 1, r * 2])
}

export const calc = (): Question => {
  const t = rnd(0, 3)
  if (t === 0) { const a = rnd(5, 40), b = rnd(2, 9), c = rnd(2, 9); return numQ('calc', `${a} + ${b} × ${c}`, a + b * c, [(a + b) * c, a + b + c]) }
  if (t === 1) { const a = rnd(2, 9), b = rnd(2, 9), c = rnd(2, 9); return numQ('calc', `(${a} + ${b}) × ${c}`, (a + b) * c, [a + b * c, a * c + b]) }
  if (t === 2) { const a = rnd(3, 12), b = rnd(3, 12), c = rnd(2, a * b - 1); return numQ('calc', `${a} × ${b} − ${c}`, a * b - c, [a * b + c, a * (b - c)]) }
  const a = rnd(2, 9), b = rnd(2, 9), c = rnd(2, 9), d = rnd(2, 9); return numQ('calc', `${a} × ${b} + ${c} × ${d}`, a * b + c * d, [(a * b + c) * d, a * (b + c) * d])
}

export const percent = (): Question => {
  const p = pick([5, 10, 20, 25, 50, 75]), unit = { 5: 20, 10: 10, 20: 5, 25: 4, 50: 2, 75: 4 }[p as 5 | 10 | 20 | 25 | 50 | 75]
  const base = unit * rnd(2, 12), ans = (base * p) / 100
  return numQ('calc', `${p}% × ${base}`, ans, [base - ans, ans * 2, p])
}

export const letters = (): Question => {
  const step = rnd(1, 3), s = rnd(0, 22 - 4 * step), L = (i: number) => String.fromCharCode(65 + i)
  const ans = s + 4 * step
  const near = shuffle([ans - 1, ans + 1, ans - 2, ans + 2, ans + step, ans - step, ans - 3, ans + 3]).filter(i => i >= 0 && i <= 25 && i !== ans)
  return wrap('letter', [0, 1, 2, 3].map(i => L(s + i * step)).join(', ') + ', ?', L(ans), [...new Set(near)].slice(0, 3).map(L))
}

// "2 → 5 | 5 → 11 | 8 → 17 | 10 → ?": find the rule, apply it to the last number.
export const mapping = (): Question => {
  const quad = Math.random() < 0.4
  const a = rnd(2, 5), b = rnd(-1, 5), k = rnd(1, 6)
  const f = (n: number) => (quad ? n * n + k : a * n + b)
  const ins = shuffle([1, 2, 3, 4, 5, 6, 7, 8]).slice(0, 4).sort((x, y) => x - y), q = ins[3]
  const body = ins.slice(0, 3).map(n => `${n} → ${f(n)}`).join('  |  ') + `  |  ${q} → ?`
  return numQ('map', body, f(q), quad ? [a * q + b, f(q) + k, q * q] : [f(q) + a, f(q) - a, q * a])
}

export const verbal = (lang: Lang, easy: boolean, used: Set<number>): Question => {
  const pool = VERBAL.map((v, i) => ({ v, i })).filter(x => x.v.easy === easy && !used.has(x.i))
  const { v, i } = pick(pool.length ? pool : VERBAL.map((v, i) => ({ v, i })))
  used.add(i)
  const t = v.t[lang] ?? v.t.en, opts = shuffle([...t.o])
  return { head: 'verbal', body: t.q, opts, correct: opts.indexOf(t.o[0]) }
}

export const makeRound = (lang: Lang): Question[] => {
  const used = new Set<number>()
  return [
    seqArith(),
    missing(1),
    verbal(lang, true, used),
    Math.random() < 0.6 ? calc() : letters(),
    seqMedium(),
    Math.random() < 0.5 ? percent() : missing(2),
    verbal(lang, false, used),
    mapping(),
    Math.random() < 0.5 ? seqHard() : missing(3),
    verbal(lang, false, used),
  ]
}
