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
  return next
}
