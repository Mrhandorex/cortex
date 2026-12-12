import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { supabaseUrl } from '../lib/supabase'

// Avatars = 12 zodiac artworks + 12 gods of Egypt, frames = 12 matching ornate rings (transparent WebP in /public).
// A frame image is centred on its hole, so the avatar is simply drawn inside it at HOLE * size.
const BASE = (import.meta.env.BASE_URL as string | undefined) ?? '/'
const SIGNS = ['aries', 'taurus', 'gemini', 'cancer', 'leo', 'virgo', 'libra', 'scorpio', 'sagittarius', 'capricorn', 'aquarius', 'pisces']
const ACCENT = ['#f97316', '#22c55e', '#7dd3fc', '#60a5fa', '#f5b94c', '#84cc16', '#a855f7', '#dc2626', '#3b82f6', '#14b8a6', '#22d3ee', '#818cf8']
const HOLE = 0.566 // hole diameter / frame image size

export type AvatarDef = { id: string; price: number; src: string }
export type FrameDef = AvatarDef & { accent: string }

// Gods of Egypt: transparent cut-out portraits (no disc, no frame) in /public/avatars/gods, shown in this order.
const GODS = ['khnum', 'anubis', 'thoth', 'bastet', 'horus', 'set', 'ra', 'osiris', 'isis', 'tefnut', 'bes', 'ptah']
const GOD_NAMES: Record<string, string[]> = {
  EN: ['Khnum', 'Anubis', 'Thoth', 'Bastet', 'Horus', 'Seth', 'Ra', 'Osiris', 'Isis', 'Tefnut', 'Bes', 'Ptah'],
  FR: ['Khnoum', 'Anubis', 'Thot', 'Bastet', 'Horus', 'Seth', 'Rê', 'Osiris', 'Isis', 'Tefnout', 'Bès', 'Ptah'],
  ES: ['Jnum', 'Anubis', 'Toth', 'Bastet', 'Horus', 'Set', 'Ra', 'Osiris', 'Isis', 'Tefnut', 'Bes', 'Ptah'],
  AR: ['خنوم', 'أنوبيس', 'تحوت', 'باستت', 'حورس', 'ست', 'رع', 'أوزيريس', 'إيزيس', 'تفنوت', 'بس', 'بتاح'],
}
// Zodiac names follow the same order as the pictures (ZODIAC_ORDER below), not the raw id.
const SIGN_NAMES: Record<string, string[]> = {
  EN: ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'],
  FR: ['Bélier', 'Taureau', 'Gémeaux', 'Cancer', 'Lion', 'Vierge', 'Balance', 'Scorpion', 'Sagittaire', 'Capricorne', 'Verseau', 'Poissons'],
  ES: ['Aries', 'Tauro', 'Géminis', 'Cáncer', 'Leo', 'Virgo', 'Libra', 'Escorpio', 'Sagitario', 'Capricornio', 'Acuario', 'Piscis'],
  AR: ['الحمل', 'الثور', 'الجوزاء', 'السرطان', 'الأسد', 'العذراء', 'الميزان', 'العقرب', 'القوس', 'الجدي', 'الدلو', 'الحوت'],
}
export const avatarName = (id: string, lang: string) => {
  if (id.startsWith('e-')) { const i = GODS.indexOf(id.slice(2)); return i < 0 ? '' : (GOD_NAMES[lang] ?? GOD_NAMES.EN)[i] }
  if (id.startsWith('z-')) { const i = ZODIAC_ORDER.indexOf(id.slice(2)); return i < 0 ? '' : (SIGN_NAMES[lang] ?? SIGN_NAMES.EN)[i] }
  return ''
}

// Shown in the usual zodiac order. The artwork behind the last three ids is shifted by one sign
// (z-aquarius shows the goat, z-pisces the water bearer, z-capricorn the fish), so the ids are listed to match the pictures.
const ZODIAC_ORDER = ['aries', 'taurus', 'gemini', 'cancer', 'leo', 'virgo', 'libra', 'scorpio', 'sagittarius', 'aquarius', 'pisces', 'capricorn']
export const ZODIAC_AVATARS: AvatarDef[] = ZODIAC_ORDER.map(s => ({ id: 'z-' + s, price: 60, src: `${BASE}avatars/${s}.webp` }))
export const GOD_AVATARS: AvatarDef[] = GODS.map(g => ({ id: 'e-' + g, price: 90, src: `${BASE}avatars/gods/${g}.webp?v=2` }))
export const AVATARS: AvatarDef[] = [...ZODIAC_AVATARS, ...GOD_AVATARS]
export const FRAMES: FrameDef[] = SIGNS.map((s, i) => ({ id: 'f-' + s, price: 120, src: `${BASE}frames/${s}.webp`, accent: ACCENT[i] }))

// Items from the very first version of the store (emoji avatars, plain colour rings).
export const LEGACY_AVATARS = ['🦊', '🐙', '🚀', '🧠', '🐉', '🦉']
export const LEGACY_FRAMES = ['#35d6e8', '#a78bfa', '#f5b94c', '#48d6a0']

export const priceOf = (kind: 'avatar' | 'frame', id: string) =>
  (kind === 'avatar' ? AVATARS : FRAMES).find(x => x.id === id)?.price ?? (kind === 'avatar' ? 50 : 80)

// A private photo is stored as 'photo:<user id>:<version>' (signed in) or 'photo:local' (this browser only).
export const isPhoto = (a?: string) => !!a && a.startsWith('photo:')
const photoSrc = (a: string) => {
  if (a === 'photo:local') { try { return localStorage.getItem('cortex-photo') || '' } catch { return '' } }
  const [, uid, v] = a.split(':')
  return supabaseUrl && uid ? `${supabaseUrl}/storage/v1/object/public/avatars/${uid}/avatar.jpg?v=${v}` : ''
}

type Props = { avatar?: string; frame?: string; size?: number; bare?: boolean; empty?: boolean; fire?: boolean }

// Burning ring: a soft glow under the frame plus flame tongues that lick out of it, tinted with the frame's colour.
// Pure CSS animation (transform + opacity), so it stays smooth; it is switched off for people who asked for less motion.
const rnd = (i: number, k: number) => { const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x) }
function Fire({ src, size }: { src: string; size: number }) {
  const n = size >= 180 ? 26 : size >= 110 ? 16 : 12
  const r = size * 0.35, step = (2 * Math.PI * r) / n
  return (
    <>
      <img className="av-glow" src={src} alt="" aria-hidden draggable={false} />
      <span className="av-fire" aria-hidden>
        {Array.from({ length: n }, (_, i) => {
          const a = (i * 360) / n + (rnd(i, 1) - 0.5) * 6, t = 2.4 + rnd(i, 3) * 2.5
          const norm = a > 180 ? a - 360 : a                       // -180..180, 0 = straight up
          const st = { '--a': `${a}deg`, '--k': `${-0.2 * norm}deg`, '--w': `${step * 1.6}px`, '--h': `${size * (0.07 + 0.09 * rnd(i, 2))}px`, '--r': `${r}px`, '--t': `${t}s`, '--d': `${-rnd(i, 4) * t}s` } as CSSProperties
          return <span key={i} className="fl" style={st}><i /><b /></span>
        })}
      </span>
    </>
  )
}

// size = the whole picture including the frame ornaments. bare = icon in a simple round badge (small spots).
// empty = frame only, nothing drawn inside (store frame previews).
// Flames are only built while the avatar is (nearly) on screen: the store lists 12 burning frames at once, and
// hundreds of masked, animated layers made iPhone Safari glitch (stray magenta lines, frozen flames).
function useOnScreen(on: boolean) {
  const ref = useRef<HTMLSpanElement>(null)
  const [seen, setSeen] = useState(true)
  useEffect(() => {
    const el = ref.current
    if (!on || !el || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { rootMargin: '120px' })
    io.observe(el)
    return () => io.disconnect()
  }, [on])
  return [ref, seen] as const
}

export function Avatar({ avatar, frame, size = 120, bare = false, empty = false, fire = true }: Props) {
  const a = AVATARS.find(x => x.id === avatar)
  const f = FRAMES.find(x => x.id === frame)
  const ring = f ? f.accent : frame?.startsWith('#') ? frame : undefined
  const photo = avatar && isPhoto(avatar) ? photoSrc(avatar) : ''
  // Old emoji avatars are drawn as text; ids of removed items (like "m-…" or "a-…") fall back to "M".
  const text = avatar && !isPhoto(avatar) && !/^[a-z]-/.test(avatar) ? avatar : 'M'
  const god = !!a && /^[ez]-/.test(a.id)   // transparent cut-outs: no disc behind them, drawn at full size
  const hole = bare ? size : Math.round(size * (f ? HOLE : god ? 1 : 0.8))
  const disc = { width: hole, height: hole } as CSSProperties
  const showFrame = !bare && !!f
  const [fireRef, seen] = useOnScreen(showFrame && fire)
  return (
    <span ref={fireRef} className={'av' + (bare ? ' bare' : '') + (god ? ' god' : '') + (showFrame && fire && seen ? ' fire' : '')} style={{ width: size, height: size, '--ac': ring, '--s': `${size}px` } as CSSProperties}>
      {showFrame && fire && seen && <Fire src={f!.src} size={size} />}
      <span className="av-bg" style={{ ...disc, ...(!bare && !f && ring ? { border: `3px solid ${ring}` } : {}) }} />
      {empty ? null : photo ? <img className="av-ph" style={disc} src={photo} alt="" draggable={false} />
        : a ? <img className="av-ic" style={{ width: hole * (bare || (god && !f) ? 1 : 1.04), height: hole * (bare || (god && !f) ? 1 : 1.04) }} src={a.src} alt="" loading="lazy" decoding="async" draggable={false} />
        : <span className="av-txt" style={{ ...disc, fontSize: hole * 0.5 }}>{text}</span>}
      {showFrame && <img className="av-frame" src={f!.src} alt="" loading="lazy" decoding="async" draggable={false} />}
    </span>
  )
}
