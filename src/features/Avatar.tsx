import type { CSSProperties } from 'react'
import { supabaseUrl } from '../lib/supabase'
import { achievementOf } from './achievements'

// Avatars = 12 zodiac artworks + 12 gods of Egypt, frames = 12 matching ornate rings (transparent WebP in /public).
// A frame image is centred on its hole, so the avatar is simply drawn inside it at HOLE * size.
const BASE = (import.meta.env.BASE_URL as string | undefined) ?? '/'
const SIGNS = ['aries', 'taurus', 'gemini', 'cancer', 'leo', 'virgo', 'libra', 'scorpio', 'sagittarius', 'capricorn', 'aquarius', 'pisces']
const ACCENT = ['#f97316', '#22c55e', '#7dd3fc', '#60a5fa', '#f5b94c', '#84cc16', '#a855f7', '#dc2626', '#3b82f6', '#14b8a6', '#22d3ee', '#818cf8']
const HOLE = 0.566 // hole diameter / frame image size

export type AvatarDef = { id: string; price: number; src: string }
export type FrameDef = AvatarDef & { accent: string }

// Gods of Egypt (animal head, human body): medallion icons in /public/avatars/gods.
const GODS = ['anubis', 'horus', 'ra', 'thoth', 'bastet', 'sekhmet', 'set', 'wepwawet', 'bennu', 'khonsu', 'montu', 'wadjet']

export const ZODIAC_AVATARS: AvatarDef[] = SIGNS.map(s => ({ id: 'z-' + s, price: 60, src: `${BASE}avatars/${s}.webp` }))
export const GOD_AVATARS: AvatarDef[] = GODS.map(g => ({ id: 'e-' + g, price: 90, src: `${BASE}avatars/gods/${g}.webp` }))
// Free avatar every player owns from the start (the MINDORA brain). Also shown when no avatar is chosen.
export const STARTER: AvatarDef = { id: 'm-mindora', price: 0, src: `${BASE}avatars/mindora.svg` }
export const AVATARS: AvatarDef[] = [STARTER, ...ZODIAC_AVATARS, ...GOD_AVATARS]
export const FRAMES: FrameDef[] = SIGNS.map((s, i) => ({ id: 'f-' + s, price: 120, src: `${BASE}frames/${s}.webp`, accent: ACCENT[i] }))

// Items from the very first version of the store (emoji avatars, plain colour rings).
export const LEGACY_AVATARS = ['🦊', '🐙', '🚀', '🧠', '🐉', '🦉']
export const LEGACY_FRAMES = ['#35d6e8', '#a78bfa', '#f5b94c', '#48d6a0']

export const priceOf = (kind: 'avatar' | 'frame', id: string) =>
  (kind === 'avatar' ? AVATARS : FRAMES).find(x => x.id === id)?.price ?? (kind === 'avatar' ? 50 : 80)

// A private photo is stored as 'photo:<user id>:<version>' (signed in) or 'photo:local' (this browser only).
export const isPhoto = (a?: string) => !!a && a.startsWith('photo:')
const photoSrc = (a: string) => {
  if (a === 'photo:local') { try { return localStorage.getItem('mindora-photo') || '' } catch { return '' } }
  const [, uid, v] = a.split(':')
  return supabaseUrl && uid ? `${supabaseUrl}/storage/v1/object/public/avatars/${uid}/avatar.jpg?v=${v}` : ''
}

type Props = { avatar?: string; frame?: string; size?: number; bare?: boolean; empty?: boolean }

// size = the whole picture including the frame ornaments. bare = icon in a simple round badge (small spots).
// empty = frame only, nothing drawn inside (store frame previews).
export function Avatar({ avatar, frame, size = 120, bare = false, empty = false }: Props) {
  const a = AVATARS.find(x => x.id === (avatar || STARTER.id))
  const f = FRAMES.find(x => x.id === frame)
  const ach = achievementOf(frame)
  const ring = f ? f.accent : ach ? ach.colors[0] : frame?.startsWith('#') ? frame : undefined
  const photo = avatar && isPhoto(avatar) ? photoSrc(avatar) : ''
  const hole = bare ? size : Math.round(size * (f ? HOLE : ach ? 0.74 : 0.8))
  const disc = { width: hole, height: hole } as CSSProperties
  const showFrame = !bare && !!f
  const showRing = !bare && !!ach
  return (
    <span className={'av' + (bare ? ' bare' : '')} style={{ width: size, height: size, '--ac': ring } as CSSProperties}>
      {showRing && <span className="av-glow" style={{ width: size * 0.9, height: size * 0.9, '--c0': ach!.colors[0], '--c2': ach!.colors[2] } as CSSProperties} />}
      <span className="av-bg" style={{ ...disc, ...(!bare && !f && !ach && ring ? { border: `3px solid ${ring}` } : {}) }} />
      {empty ? null : photo ? <img className="av-ph" style={disc} src={photo} alt="" draggable={false} />
        : a ? <img className="av-ic" style={{ width: hole * (bare ? 1 : 1.04), height: hole * (bare ? 1 : 1.04) }} src={a.src} alt="" loading="lazy" decoding="async" draggable={false} />
        : <span className="av-txt" style={{ ...disc, fontSize: hole * 0.5 }}>{avatar && !isPhoto(avatar) ? avatar : 'M'}</span>}
      {showFrame && <img className="av-frame" src={f!.src} alt="" loading="lazy" decoding="async" draggable={false} />}
      {showRing && (
        <span className="av-ach" style={{ width: size * 0.9, height: size * 0.9, '--t': `${Math.max(4, size * 0.075)}px`,
          background: `conic-gradient(from 200deg, ${ach!.colors[0]}, ${ach!.colors[1]}, ${ach!.colors[2]}, ${ach!.colors[1]}, ${ach!.colors[0]})` } as CSSProperties}>
        </span>
      )}
      {showRing && [0, 90, 180, 270].map(d => {
        const r = size * 0.45 - Math.max(4, size * 0.075) / 2, g = Math.max(6, size * 0.1)
        return <span key={d} className="av-gem" style={{ left: `calc(50% + ${r * Math.sin((d * Math.PI) / 180)}px)`, top: `calc(50% - ${r * Math.cos((d * Math.PI) / 180)}px)`, width: g, height: g, background: `linear-gradient(135deg, #fff, ${ach!.colors[1]} 45%, ${ach!.colors[2]})` }} />
      })}
    </span>
  )
}
