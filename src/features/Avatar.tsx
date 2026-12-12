import type { CSSProperties } from 'react'
import { supabaseUrl } from '../lib/supabase'

// Avatars = 12 zodiac artworks + 12 gods of Egypt, frames = 12 glowing rings (transparent WebP in /public).
// A frame image is centred on its hole, so the avatar is simply drawn inside it at hole * size (hole is measured per frame).
const BASE = (import.meta.env.BASE_URL as string | undefined) ?? '/'

export type AvatarDef = { id: string; price: number; src: string }
export type FrameDef = AvatarDef & { hole: number } // hole = diameter of the empty middle / image size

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
  if (id.startsWith('f-')) { const i = FRAME_LIST.findIndex(x => x[0] === id.slice(2)); return i < 0 ? '' : (FRAME_NAMES[lang] ?? FRAME_NAMES.EN)[i] }
  return ''
}

// Shown in the usual zodiac order. The artwork behind the last three ids is shifted by one sign
// (z-aquarius shows the goat, z-pisces the water bearer, z-capricorn the fish), so the ids are listed to match the pictures.
const ZODIAC_ORDER = ['aries', 'taurus', 'gemini', 'cancer', 'leo', 'virgo', 'libra', 'scorpio', 'sagittarius', 'aquarius', 'pisces', 'capricorn']
export const ZODIAC_AVATARS: AvatarDef[] = ZODIAC_ORDER.map(s => ({ id: 'z-' + s, price: 60, src: `${BASE}avatars/${s}.webp` }))
export const GOD_AVATARS: AvatarDef[] = GODS.map(g => ({ id: 'e-' + g, price: 90, src: `${BASE}avatars/gods/${g}.webp?v=2` }))
export const AVATARS: AvatarDef[] = [...ZODIAC_AVATARS, ...GOD_AVATARS]
const FRAME_LIST: [string, number][] = [['etheric', 0.47], ['emotional', 0.49], ['mental', 0.45], ['astral', 0.32], ['etheric-template', 0.45], ['celestial', 0.42], ['ketheric', 0.39], ['golden', 0.47], ['rainbow', 0.47], ['white', 0.44], ['indigo', 0.46], ['pranic', 0.44]]
export const FRAMES: FrameDef[] = FRAME_LIST.map(([n, hole]) => ({ id: 'f-' + n, price: 120, src: `${BASE}frames/${n}.webp?v=2`, hole }))
const FRAME_NAMES: Record<string, string[]> = {
  EN: ['Etheric', 'Emotional', 'Mental', 'Astral', 'Etheric Template', 'Celestial', 'Ketheric', 'Golden', 'Rainbow', 'White', 'Indigo', 'Pranic'],
  FR: ['Éthérique', 'Émotionnel', 'Mental', 'Astral', 'Gabarit éthérique', 'Céleste', 'Kéthérique', 'Doré', 'Arc-en-ciel', 'Blanc', 'Indigo', 'Pranique'],
  ES: ['Etérico', 'Emocional', 'Mental', 'Astral', 'Plantilla etérica', 'Celestial', 'Ketérico', 'Dorado', 'Arcoíris', 'Blanco', 'Índigo', 'Pránico'],
  AR: ['الأثيرية', 'العاطفية', 'العقلية', 'النجمية', 'الأثيرية القالبية', 'السماوية', 'الكيتيرية', 'الذهبية', 'قوس قزح', 'البيضاء', 'النيلية', 'البرانية'],
}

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

type Props = { avatar?: string; frame?: string; size?: number; bare?: boolean; empty?: boolean }

// size = the whole picture including the frame ornaments. bare = icon in a simple round badge (small spots).
// empty = frame only, nothing drawn inside (store frame previews).
export function Avatar({ avatar, frame, size = 120, bare = false, empty = false }: Props) {
  const a = AVATARS.find(x => x.id === avatar)
  const f = FRAMES.find(x => x.id === frame)
  const ring = frame?.startsWith('#') ? frame : undefined
  const photo = avatar && isPhoto(avatar) ? photoSrc(avatar) : ''
  // Old emoji avatars are drawn as text; ids of removed items (like "m-…" or "a-…") fall back to "M".
  const text = avatar && !isPhoto(avatar) && !/^[a-z]-/.test(avatar) ? avatar : 'M'
  const god = !!a && /^[ez]-/.test(a.id)   // transparent cut-outs: no disc behind them, drawn at full size
  const hole = bare ? size : Math.round(size * (f ? f.hole : god ? 1 : 0.8))
  const disc = { width: hole, height: hole } as CSSProperties
  const showFrame = !bare && !!f
  return (
    <span className={'av' + (bare ? ' bare' : '') + (god ? ' god' : '')} style={{ width: size, height: size, '--ac': ring, '--s': `${size}px` } as CSSProperties}>
      {!empty && <span className="av-bg" style={{ ...disc, ...(!bare && !f && ring ? { border: `3px solid ${ring}` } : {}) }} />}
      {empty ? null : photo ? <img className="av-ph" style={disc} src={photo} alt="" draggable={false} />
        : a ? <img className="av-ic" style={{ width: hole * (bare || (god && !f) ? 1 : 1.04), height: hole * (bare || (god && !f) ? 1 : 1.04) }} src={a.src} alt="" loading="lazy" decoding="async" draggable={false} />
        : <span className="av-txt" style={{ ...disc, fontSize: hole * 0.5 }}>{text}</span>}
      {showFrame && <img className="av-frame" src={f!.src} alt="" loading="lazy" decoding="async" draggable={false} />}
    </span>
  )
}

// What a canvas needs to paint the same picture as <Avatar> (used by the shareable score card).
export function avatarLayers(avatar?: string, frame?: string) {
  const a = AVATARS.find(x => x.id === avatar)
  const f = FRAMES.find(x => x.id === frame)
  const photo = avatar && isPhoto(avatar) ? photoSrc(avatar) : ''
  const text = avatar && !isPhoto(avatar) && !/^[a-z]-/.test(avatar) ? avatar : 'M'
  const god = !!a && /^[ez]-/.test(a.id)
  return { photo, icon: a?.src ?? '', text, god, hole: f ? f.hole : god ? 1 : 0.8, frameSrc: f?.src ?? '', hasFrame: !!f, ring: frame?.startsWith('#') ? frame : '' }
}
