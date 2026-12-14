import { lazy } from 'react'
// The game styles stay in the main bundle (loaded in the same order as before), so a game never appears unstyled while its code loads.
import './games.css'
import './surround.css'

export type { GameProps, Lang } from './shared'

// Registry: game id -> component. Each game's code loads on demand (the first time it is opened, or in the background once the app is idle),
// so the first page of the app does not carry all 12 games. Nothing inside a game changed.
const loaders = {
  connect: () => import('./ConnectLogic'),
  'odd-one-out': () => import('./OddOneOut'),
  'pattern-master': () => import('./PatternMaster'),
  'memory-flash': () => import('./MemoryFlash'),
  matchstick: () => import('./Matchstick'),
  'water-pour': () => import('./WaterPour'),
  'riddle-lab': () => import('./RiddleLab'),
  'mini-sudoku': () => import('./MiniSudoku'),
  'drop-four': () => import('./DropFour'),
  'dots-boxes': () => import('./DotsBoxes'),
  'memory-duel': () => import('./MemoryDuel'),
  'cube-net': () => import('./CubeNet'),
}

export const GAMES = {
  connect: lazy(loaders.connect),
  'odd-one-out': lazy(loaders['odd-one-out']),
  'pattern-master': lazy(loaders['pattern-master']),
  'memory-flash': lazy(loaders['memory-flash']),
  matchstick: lazy(loaders.matchstick),
  'water-pour': lazy(loaders['water-pour']),
  'riddle-lab': lazy(loaders['riddle-lab']),
  'mini-sudoku': lazy(loaders['mini-sudoku']),
  'drop-four': lazy(loaders['drop-four']),
  'dots-boxes': lazy(loaders['dots-boxes']),
  'memory-duel': lazy(loaders['memory-duel']),
  'cube-net': lazy(loaders['cube-net']),
}

// Fetches every game in the background, one after the other, so that a game opens at once and still works offline
// (the service worker keeps what was fetched). Called once, when the app is idle.
export function preloadGames() {
  const all: (() => Promise<unknown>)[] = Object.values(loaders)
  let i = 0
  const next = () => { if (i < all.length) all[i++]().catch(() => { /* retried when the game is opened */ }).then(() => setTimeout(next, 150)) }
  next()
}
