import { useEffect, useState } from 'react'
import type { Cloud } from './cloud'
import './features.css'

export type Save = {
  coins: number; xp: number; played: number
  best: Record<string, number>; owned: string[]
  avatar: string; frame: string; daily: { date: string; score: number }
  days: number; lastDay: string // number of different days with at least one finished game
  streak: number; bestStreak: number // consecutive days with at least one finished game
  favs: string[]; time: Record<string, number> // favourite games, seconds spent in each game (this device)
  progress?: Record<string, number> // levels cleared in games that have levels (also kept on the account)
}
export type Ctx = {
  save: Save; setSave: (f: (s: Save) => Save) => void
  t: (k: string) => string; lang: string; setLang: (l: string) => void
  notify: (m: string) => void; open: (id: string) => void; go: (tab: string) => void; cloud: Cloud
}

const KEY = 'cortex-save-v1'
export const EMPTY: Save = { coins: 120, xp: 0, played: 0, best: {}, owned: [], avatar: '', frame: '', daily: { date: '', score: 0 }, days: 0, lastDay: '', streak: 0, bestStreak: 0, favs: [], time: {} }

export function useSave(): [Save, Ctx['setSave']] {
  const [s, set] = useState<Save>(() => {
    try { return { ...EMPTY, ...JSON.parse(localStorage.getItem(KEY) || '{}') } } catch { return EMPTY }
  })
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(s)) } catch { /* storage unavailable */ } }, [s])
  return [s, f => set(f)]
}

export const META = [
  { id: 'connect', name: 'Connect Logic', desc: 'Link matching colors', tag: 'LOGIC', icon: '◉', art: 'connect-art' },
  { id: 'odd-one-out', name: 'Odd One Out', desc: 'Spot the difference', tag: 'VISUAL', icon: '◈', art: 'visual-art' },
  { id: 'pattern-master', name: 'Pattern Master', desc: 'Find the hidden rule', tag: 'PATTERN', icon: '⌁', art: 'pattern-art' },
  { id: 'memory-flash', name: 'Memory Flash', desc: 'Remember the sequence', tag: 'MEMORY', icon: '▦', art: 'memory-art' },
  { id: 'matchstick', name: 'Matchstick', desc: 'Move. Think. Solve.', tag: 'LOGIC', icon: '╱', art: 'match-art' },
  { id: 'water-pour', name: 'Water Pour', desc: 'Sort the colours', tag: 'LOGIC', icon: '◍', art: 'water-art' },
  { id: 'riddle-lab', name: 'Riddle Lab', desc: '30 levels of riddles', tag: 'LOGIC', icon: '?', art: 'riddle-art' },
  { id: 'mini-sudoku', name: 'Mini Sudoku', desc: 'Fill the grid, 4x4 and 6x6', tag: 'LOGIC', icon: '⊞', art: 'sudoku-art' },
  { id: 'cube-net', name: 'Cube Fold', desc: 'Fold the net in your mind', tag: 'SPATIAL', icon: '⬡', art: 'cube-art' },
  { id: 'drop-four', name: 'Drop Four', desc: 'Line up four, vs computer or friend', tag: 'VERSUS', icon: '●', art: 'drop-art' },
  { id: 'dots-boxes', name: 'Dots & Boxes', desc: 'Close boxes, online or 2 to 4 players', tag: 'VERSUS', icon: '▦', art: 'dots-art' },
  { id: 'memory-duel', name: 'Memory Duel', desc: 'Match pairs, online or 2 to 4 players', tag: 'VERSUS', icon: '◈', art: 'duel-art' },
]
const DAILY = META.slice(1)
export const dayKey = () => new Date().toISOString().slice(0, 10)
const yesterdayKey = () => new Date(Date.now() - 864e5).toISOString().slice(0, 10)

// Daily streak: days in a row with at least one finished game (UTC days, same as the server).
// Bonus MIND coins the first time a streak reaches these lengths on a new day.
export const STREAK_BONUS: Record<number, number> = { 3: 20, 7: 50, 14: 100, 30: 200 }
export const nextStreak = (s: Save) => (s.lastDay === dayKey() ? s.streak : s.lastDay === yesterdayKey() ? s.streak + 1 : 1)
export const liveStreak = (s: Save) => (s.lastDay === dayKey() || s.lastDay === yesterdayKey() ? s.streak : 0)
export const streakBonus = (s: Save) => (s.lastDay === dayKey() ? 0 : STREAK_BONUS[nextStreak(s)] ?? 0)

// Games that can be played against another person online (the pool of the online daily challenge). Add an id here when a game gets online play.
export const ONLINE_GAMES = ['drop-four', 'dots-boxes', 'memory-duel']
// Two daily challenges, picked by the day (UTC, the same for everyone): one solo game and one online game.
// A game is never picked two days in a row when the pool has a choice.
const dayHash = (s: string) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7)
const pickFor = (pool: typeof META, key: string, day: Date) => {
  const at = (d: Date) => (Math.imul(dayHash(key + d.toISOString().slice(0, 10)), 2654435761) >>> 8) % pool.length
  const prev = at(new Date(day.getTime() - 864e5)), now = at(day)
  return pool[pool.length > 1 && now === prev ? (now + 1) % pool.length : now]
}
const SOLO_POOL = DAILY.filter(m => m.tag !== 'VERSUS')
const ONLINE_POOL = META.filter(m => ONLINE_GAMES.includes(m.id))
export const todaySolo = (day = new Date()) => pickFor(SOLO_POOL, 'solo', day)
export const todayOnline = (day = new Date()) => pickFor(ONLINE_POOL, 'online', day)
export const todayGame = todaySolo

export const applyResult = (s: Save, id: string, score: number, coins: number): Save => ({
  ...s, coins: s.coins + coins + streakBonus(s), xp: s.xp + score, played: s.played + 1,
  days: s.lastDay === dayKey() ? s.days : s.days + 1, lastDay: dayKey(),
  streak: nextStreak(s), bestStreak: Math.max(s.bestStreak ?? 0, nextStreak(s)),
  best: { ...s.best, [id]: Math.max(s.best[id] ?? 0, score) },
  daily: id === todayGame().id ? { date: dayKey(), score: Math.max(s.daily.date === dayKey() ? s.daily.score : 0, score) } : s.daily,
})
