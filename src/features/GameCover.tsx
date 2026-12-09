import { useState } from 'react'

// Cover art for a game card: public/games/<id>.webp, drawn over the abstract icon.
// If the picture is missing or fails to load, the icon underneath stays visible.
const BASE = (import.meta.env.BASE_URL as string | undefined) ?? '/'

export function GameCover({ id }: { id: string }) {
  const [ok, setOk] = useState(true)
  if (!ok) return null
  return <img className="game-cover" src={`${BASE}games/${id}.webp`} alt="" loading="lazy" decoding="async" draggable={false} onError={() => setOk(false)} />
}
