// Small activity counters kept on this device: games finished today (daily goal) and brain score earned this week.
const KEY = 'cortex-activity-v1'
export const DAILY_GOAL = 3

export type Activity = { day: string; games: number; week: string; weekXp: number }

const today = () => new Date().toISOString().slice(0, 10)
// Monday of the current week (UTC), used as the week's key.
const weekStart = () => {
  const d = new Date(); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7))
  return d.toISOString().slice(0, 10)
}

export const readActivity = (): Activity => {
  let a: Activity = { day: '', games: 0, week: '', weekXp: 0 }
  try { a = { ...a, ...JSON.parse(localStorage.getItem(KEY) || '{}') } } catch { /* storage unavailable */ }
  return { day: today(), games: a.day === today() ? a.games : 0, week: weekStart(), weekXp: a.week === weekStart() ? a.weekXp : 0 }
}

export const recordActivity = (score: number): Activity => {
  const a = readActivity()
  const next = { ...a, games: a.games + 1, weekXp: a.weekXp + score }
  try { localStorage.setItem(KEY, JSON.stringify(next)) } catch { /* storage unavailable */ }
  recordDay(score)
  return next
}

// Per-day history of finished games and points, kept on this device (signed-in players read it from their account instead).
const DAYS_KEY = 'cortex-days-v1'
export type DayStat = { games: number; xp: number }
export const readDays = (): Record<string, DayStat> => {
  try { return JSON.parse(localStorage.getItem(DAYS_KEY) || '{}') } catch { return {} }
}
const recordDay = (score: number) => {
  const all = readDays(), d = today(), cur = all[d] ?? { games: 0, xp: 0 }
  all[d] = { games: cur.games + 1, xp: cur.xp + score }
  const keep = Object.keys(all).sort().slice(-14) // two weeks is plenty
  try { localStorage.setItem(DAYS_KEY, JSON.stringify(Object.fromEntries(keep.map(k => [k, all[k]])))) } catch { /* storage unavailable */ }
}
// The last 7 UTC days, oldest first (same day boundaries as the server).
export const last7 = (): string[] => Array.from({ length: 7 }, (_, i) => new Date(Date.now() - (6 - i) * 864e5).toISOString().slice(0, 10))

// "Member since": the date of the first visit on this device (signed-in players use their account's creation date).
const SINCE_KEY = 'cortex-since'
export const touchSince = () => { try { if (!localStorage.getItem(SINCE_KEY)) localStorage.setItem(SINCE_KEY, new Date().toISOString()) } catch { /* storage unavailable */ } }
export const readSince = (): string => { try { return localStorage.getItem(SINCE_KEY) || '' } catch { return '' } }
