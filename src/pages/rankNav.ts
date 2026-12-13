// Compete -> Ranking: a shortcut on Compete opens Ranking already on the right board. Read once, then cleared.
export type RankId = 'solo' | 'online' | 'allSolo' | 'allOnline'
let pending: RankId | null = null
export const askRankingTab = (t: RankId) => { pending = t }
export const takeRankingTab = (): RankId | null => { const t = pending; pending = null; return t }
