import type { Cat } from './pageText'

// Home -> Games: a category tile on Home opens the Games page already filtered on that category.
// Kept in a tiny module variable (not in the save, not in the URL): it is read once and cleared.
let pending: Cat | null = null
export const askGamesCategory = (c: Cat) => { pending = c }
export const takeGamesCategory = (): Cat | null => { const c = pending; pending = null; return c }
