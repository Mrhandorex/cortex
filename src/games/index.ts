import './games.css'
import ConnectLogic from './ConnectLogic'
import Matchstick from './Matchstick'
import MemoryFlash from './MemoryFlash'
import OddOneOut from './OddOneOut'
import RiddleLab from './RiddleLab'
import PatternMaster from './PatternMaster'
import WaterPour from './WaterPour'

export type { GameProps, Lang } from './shared'

// Registry: game id -> component. Connect Logic stays in the existing code.
export const GAMES = {
  connect: ConnectLogic,
  'odd-one-out': OddOneOut,
  'pattern-master': PatternMaster,
  'memory-flash': MemoryFlash,
  matchstick: Matchstick,
  'water-pour': WaterPour,
  'riddle-lab': RiddleLab,
}
