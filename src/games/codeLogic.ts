// Code Breaker logic: secret codes of coloured pegs and Mastermind-style feedback.
import { rnd, shuffle } from './shared'

export type Cfg = { len: number; colors: number; repeats: boolean; tries: number }
export type Feedback = { exact: number; partial: number }

export const MAX_LEVEL = 12

// Difficulty by level: a longer code, more colours, repeated colours allowed, and a few more tries to keep it fair.
export const cfgFor = (n: number): Cfg =>
  n <= 2 ? { len: 4, colors: 5, repeats: false, tries: 8 }
  : n <= 5 ? { len: 4, colors: 6, repeats: true, tries: 9 }
  : n <= 8 ? { len: 5, colors: 7, repeats: true, tries: 10 }
  : { len: 5, colors: 8, repeats: true, tries: 11 }

export const makeCode = (c: Cfg): number[] =>
  c.repeats
    ? Array.from({ length: c.len }, () => rnd(0, c.colors - 1))
    : shuffle(Array.from({ length: c.colors }, (_, i) => i)).slice(0, c.len)

// exact = right colour in the right place, partial = right colour in the wrong place (each peg counted once).
export const feedback = (secret: number[], guess: number[]): Feedback => {
  let exact = 0
  const left: number[] = new Array(16).fill(0)
  const loose: number[] = []
  for (let i = 0; i < secret.length; i++) {
    if (secret[i] === guess[i]) exact++
    else { left[secret[i]]++; loose.push(guess[i]) }
  }
  let partial = 0
  for (const g of loose) if (left[g] > 0) { left[g]--; partial++ }
  return { exact, partial }
}

// Points for cracking a code: a base, a bonus for every unused try and a bonus for the level.
export const codeScore = (level: number, used: number): number => {
  const c = cfgFor(level)
  return 100 + 20 * (c.tries - used) + 10 * level
}
