import { useState } from 'react'
import { FavStar } from '../features/FavStar'
import { ONLINE_GAMES } from '../features/Sections'
import { asLang } from '../features/legalMeta'
import { img } from '../design/parts'
import { DESC, pageText, CAT_ORDER, type Cat } from './pageText'

// One game card, used everywhere on Home and Games so every game looks the same.
// Everything shown here is real: the game's category, whether it is played online, today's challenge, and the player's own best score.
export type Daily = 'solo' | 'online' | null

export const catOf = (tag: string): Cat => (CAT_ORDER as readonly string[]).includes(tag) ? (tag as Cat) : 'LOGIC'

// Cover picture: public/games/<id>.webp. If it is missing, the dark card behind stays (no broken-image icon).
export function Cover({ id }: { id: string }) {
  const [ok, setOk] = useState(true)
  if (!ok) return null
  return <img src={img(`games/${id}.webp`)} alt="" loading="lazy" decoding="async" draggable={false} onError={() => setOk(false)} />
}

type Props = {
  g: { id: string; name: string; tag: string }
  lang: string; best: number; daily?: Daily; fav: boolean
  onOpen: () => void; onFav: () => void
}

export function GameTile({ g, lang, best, daily = null, fav, onOpen, onFav }: Props) {
  const L = asLang(lang), pt = pageText(lang)
  const online = ONLINE_GAMES.includes(g.id)
  return (
    <div className="pg-tile">
      <button type="button" className="cx-game pg-game" onClick={onOpen} data-game={g.id}>
        <span className="cx-game__cover">
          <Cover id={g.id} />
          <span className="pg-badges">
            <span className="cx-badge cx-badge--glass">{pt.cat[catOf(g.tag)]}</span>
            {daily && <span className="cx-badge cx-badge--solid">{daily === 'solo' ? pt.dailySolo : pt.dailyOnline}</span>}
            {online && !daily && <span className="cx-badge cx-badge--cyan">{pt.online}</span>}
          </span>
        </span>
        <span className="cx-game__body">
          <span className="cx-game__title">{g.name}</span>
          <span className="pg-desc">{DESC[g.id]?.[L] ?? ''}</span>
          <span className="cx-game__meta">
            {best > 0
              ? <span>{pt.best} <b className="cx-num pg-best">{best.toLocaleString('en-US')}</b></span>
              : <span className="pg-new">{pt.neverPlayed}</span>}
          </span>
        </span>
      </button>
      <FavStar className="fav-cover pg-fav" lang={lang} on={fav} onToggle={onFav} />
    </div>
  )
}
