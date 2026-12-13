import { avatarLayers } from './Avatar'
import { coinAmount, coinName } from './Coin'
import { asLang } from './Legal'
import { LOCALE } from './info'

// The shareable score card: one 1080 x 1920 picture (profile photo, AKA, coins, the Score branch) on a cosmic background.
type Lang4 = ReturnType<typeof asLang>

const L: Record<Lang4, { score: string; played: string; best: string; streakNow: string; streakBest: string; days: string; tagline: string }> = {
  EN: { score: 'Score', played: 'Games played', best: 'Best', streakNow: 'Current streak', streakBest: 'Best streak', days: 'Days played', tagline: 'Think. Solve. Compete.' },
  FR: { score: 'Score', played: 'Parties jouées', best: 'Meilleur', streakNow: 'Série en cours', streakBest: 'Meilleure série', days: 'Jours joués', tagline: 'Réfléchis. Résous. Affronte.' },
  ES: { score: 'Puntos', played: 'Partidas jugadas', best: 'Mejor', streakNow: 'Racha actual', streakBest: 'Mejor racha', days: 'Días jugados', tagline: 'Piensa. Resuelve. Compite.' },
  AR: { score: 'النقاط', played: 'الألعاب الملعوبة', best: 'الأفضل', streakNow: 'السلسلة الحالية', streakBest: 'أطول سلسلة', days: 'أيام اللعب', tagline: 'فكّر. حُلّ. نافس.' },
}

export type CardInput = {
  lang: string; aka: string; flag: string; region: string; avatar: string; frame: string; coins: number
  played: number; best: number; streakNow: number; streakBest: number; days: number
  week: { day: string; xp: number }[]; weekTitle: string
  rankTitle: string; ranks: { label: string; value: string }[]
}

const W = 1080, H = 1920
const BASE = (import.meta.env.BASE_URL as string | undefined) ?? '/'
const SERIF = `"Cinzel","Cormorant Garamond",Georgia,"Noto Naskh Arabic","Segoe UI",Tahoma,serif`
const SANS = `"Space Grotesk","DM Sans","Segoe UI","Noto Sans Arabic",Tahoma,sans-serif`
type Ctx = CanvasRenderingContext2D

const loadImg = (src: string, cors = false) => new Promise<HTMLImageElement | null>(res => {
  if (!src) return res(null)
  const im = new Image()
  if (cors) im.crossOrigin = 'anonymous'
  im.onload = () => res(im)
  im.onerror = () => res(null)
  im.src = src
})

const rng = (seed: number) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
const isArabic = (t: string) => /[؀-ۿ]/.test(t)

function background(c: Ctx) {
  const g = c.createLinearGradient(0, 0, 0, H)
  g.addColorStop(0, '#02030b'); g.addColorStop(.35, '#0a0d2c'); g.addColorStop(.7, '#16093a'); g.addColorStop(1, '#03040c')
  c.fillStyle = g; c.fillRect(0, 0, W, H)
  const blob = (x: number, y: number, r: number, col: string) => {
    const b = c.createRadialGradient(x, y, 0, x, y, r)
    b.addColorStop(0, col); b.addColorStop(1, 'rgba(0,0,0,0)')
    c.fillStyle = b; c.fillRect(0, 0, W, H)
  }
  blob(180, 260, 620, 'rgba(109,40,217,.42)')
  blob(960, 640, 560, 'rgba(14,165,233,.30)')
  blob(220, 1420, 640, 'rgba(190,24,93,.26)')
  blob(900, 1700, 560, 'rgba(67,56,202,.34)')
  blob(540, 470, 520, 'rgba(245,185,76,.20)')
  // a faint galactic band
  c.save(); c.translate(W / 2, H / 2); c.rotate(-.55)
  const band = c.createLinearGradient(0, -260, 0, 260)
  band.addColorStop(0, 'rgba(160,170,255,0)'); band.addColorStop(.5, 'rgba(190,200,255,.10)'); band.addColorStop(1, 'rgba(160,170,255,0)')
  c.fillStyle = band; c.fillRect(-1700, -260, 3400, 520); c.restore()
  // stars
  const r = rng(20261212)
  for (let i = 0; i < 520; i++) {
    const x = r() * W, y = r() * H, s = r()
    const rad = s > .985 ? 2.6 : s > .9 ? 1.6 : .8 + r() * .5
    c.globalAlpha = .25 + r() * .75
    c.fillStyle = r() > .85 ? '#ffd9a0' : r() > .7 ? '#a9c8ff' : '#ffffff'
    c.beginPath(); c.arc(x, y, rad, 0, Math.PI * 2); c.fill()
    if (s > .985) {
      c.globalAlpha = .55; c.strokeStyle = '#ffffff'; c.lineWidth = 1.4
      c.beginPath(); c.moveTo(x - 16, y); c.lineTo(x + 16, y); c.moveTo(x, y - 16); c.lineTo(x, y + 16); c.stroke()
    }
  }
  c.globalAlpha = 1
  const v = c.createRadialGradient(W / 2, H / 2, 520, W / 2, H / 2, 1250)
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.62)')
  c.fillStyle = v; c.fillRect(0, 0, W, H)
}

// a thin golden double border with corner diamonds
function border(c: Ctx) {
  c.save(); c.strokeStyle = 'rgba(245,200,110,.55)'; c.lineWidth = 3
  c.strokeRect(34, 34, W - 68, H - 68)
  c.strokeStyle = 'rgba(245,200,110,.25)'; c.lineWidth = 1.5
  c.strokeRect(50, 50, W - 100, H - 100)
  c.fillStyle = '#f5c86e'
  for (const [x, y] of [[34, 34], [W - 34, 34], [34, H - 34], [W - 34, H - 34]]) { c.save(); c.translate(x, y); c.rotate(Math.PI / 4); c.fillRect(-11, -11, 22, 22); c.restore() }
  c.restore()
}

function raysAndRings(c: Ctx, cx: number, cy: number) {
  c.save(); c.translate(cx, cy)
  for (let i = 0; i < 28; i++) {
    c.save(); c.rotate((i / 28) * Math.PI * 2)
    const len = i % 2 ? 560 : 760
    const g = c.createLinearGradient(0, 0, len, 0)
    g.addColorStop(0, 'rgba(255,220,150,.16)'); g.addColorStop(1, 'rgba(255,220,150,0)')
    c.fillStyle = g; c.beginPath(); c.moveTo(0, 0); c.lineTo(len, -16); c.lineTo(len, 16); c.closePath(); c.fill(); c.restore()
  }
  for (const [rad, a] of [[330, .35], [372, .2], [420, .12]] as [number, number][]) {
    c.strokeStyle = `rgba(245,200,110,${a})`; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, rad, 0, Math.PI * 2); c.stroke()
  }
  c.fillStyle = 'rgba(245,200,110,.55)'
  for (let i = 0; i < 72; i++) { c.save(); c.rotate((i / 72) * Math.PI * 2); c.fillRect(331, -1.5, i % 6 === 0 ? 24 : 10, 3); c.restore() }
  c.restore()
}

async function drawAvatar(c: Ctx, cx: number, cy: number, size: number, avatar: string, frame: string) {
  const a = avatarLayers(avatar, frame)
  const [photo, icon, fr] = await Promise.all([loadImg(a.photo, true), loadImg(a.icon), loadImg(a.frameSrc)])
  const hole = size * a.hole
  const halo = c.createRadialGradient(cx, cy, 0, cx, cy, size * .62)
  halo.addColorStop(0, 'rgba(90,200,255,.32)'); halo.addColorStop(.6, 'rgba(120,80,255,.16)'); halo.addColorStop(1, 'rgba(0,0,0,0)')
  c.fillStyle = halo; c.fillRect(cx - size, cy - size, size * 2, size * 2)
  if (!a.god || photo) {
    const d = c.createRadialGradient(cx, cy - hole * .12, 0, cx, cy, hole / 2)
    d.addColorStop(0, '#18284f'); d.addColorStop(.78, '#070d20'); d.addColorStop(1, '#070d20')
    c.fillStyle = d; c.beginPath(); c.arc(cx, cy, hole / 2, 0, Math.PI * 2); c.fill()
  }
  if (photo) {
    c.save(); c.beginPath(); c.arc(cx, cy, hole / 2, 0, Math.PI * 2); c.clip()
    const s = Math.max(hole / photo.width, hole / photo.height)
    c.drawImage(photo, cx - (photo.width * s) / 2, cy - (photo.height * s) / 2, photo.width * s, photo.height * s); c.restore()
  } else if (icon) {
    const s = hole * (a.god && !a.hasFrame ? 1 : 1.04)
    c.drawImage(icon, cx - s / 2, cy - s / 2, s, s)
  } else {
    c.font = `${Math.round(hole * .5)}px ${SANS}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'
    c.fillText(a.text, cx, cy + hole * .03); c.textBaseline = 'alphabetic'
  }
  if (fr) c.drawImage(fr, cx - size / 2, cy - size / 2, size, size)
  else if (a.ring) { c.strokeStyle = a.ring; c.lineWidth = 8; c.beginPath(); c.arc(cx, cy, hole / 2 + 4, 0, Math.PI * 2); c.stroke() }
}

// The flag as a clean picture. It is painted on its own canvas with an explicit white fill (Safari tints or hides emoji that are
// drawn with whatever paint the main canvas had left over), then checked for real colour; if nothing colourful came out
// (no flag emoji on this system) the flag picture is fetched instead. Returns null when neither works.
async function flagPicture(code: string, emoji: string): Promise<CanvasImageSource | null> {
  try {
    const cv = document.createElement('canvas'); cv.width = 220; cv.height = 160
    const g = cv.getContext('2d', { willReadFrequently: true })!
    g.globalAlpha = 1; g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle'
    g.font = `120px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`
    g.fillText(emoji, 110, 84)
    const px = g.getImageData(0, 0, cv.width, cv.height).data
    let colour = 0, x0 = cv.width, x1 = 0, y0 = cv.height, y1 = 0
    for (let i = 0; i < px.length; i += 4) {
      if (px[i + 3] < 40) continue
      const k = i / 4, x = k % cv.width, y = (k / cv.width) | 0
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y
      if (px[i + 3] > 200 && Math.max(px[i], px[i + 1], px[i + 2]) - Math.min(px[i], px[i + 1], px[i + 2]) > 40) colour++
    }
    if (colour > 1500 && x1 > x0 && y1 > y0) {
      const out = document.createElement('canvas'); out.width = x1 - x0 + 1; out.height = y1 - y0 + 1
      out.getContext('2d')!.drawImage(cv, x0, y0, out.width, out.height, 0, 0, out.width, out.height)
      return out
    }
  } catch { /* fall through to the picture */ }
  return /^[A-Z]{2}$/.test(code) ? loadImg(`https://flagcdn.com/w160/${code.toLowerCase()}.png`, true) : null
}

function text(c: Ctx, t: string, x: number, y: number, opt: { font: string; px: number; weight?: number; fill: string | CanvasGradient; gap?: number; glow?: string; maxW?: number; align?: CanvasTextAlign }) {
  let px = opt.px
  const set = () => { c.font = `${opt.weight ?? 700} ${px}px ${opt.font}` }
  set()
  const ar = isArabic(t)
  const gap = ar ? 0 : opt.gap ?? 0
  const measure = () => (gap ? [...t].reduce((a, ch) => a + c.measureText(ch).width + gap, -gap) : c.measureText(t).width)
  while (opt.maxW && measure() > opt.maxW && px > 18) { px -= 2; set() }
  c.direction = ar ? 'rtl' : 'ltr'
  c.save()
  if (opt.glow) { c.shadowColor = opt.glow; c.shadowBlur = 24 }
  c.fillStyle = opt.fill
  if (gap) {
    let cur = x - measure() / 2; c.textAlign = 'left'
    for (const ch of [...t]) { c.fillText(ch, cur, y); cur += c.measureText(ch).width + gap }
  } else { c.textAlign = opt.align ?? 'center'; c.fillText(t, x, y) }
  c.restore()
}

// rounded rectangle path (roundRect is missing on older phones)
function rr(c: Ctx, x: number, y: number, w: number, h: number, r: number) {
  const k = Math.min(r, w / 2, h / 2)
  c.beginPath(); c.moveTo(x + k, y); c.arcTo(x + w, y, x + w, y + h, k); c.arcTo(x + w, y + h, x, y + h, k); c.arcTo(x, y + h, x, y, k); c.arcTo(x, y, x + w, y, k); c.closePath()
}

const gold = (c: Ctx, x: number, w: number, y: number, h: number) => {
  const g = c.createLinearGradient(x - w / 2, y - h, x + w / 2, y + h * .2)
  g.addColorStop(0, '#fff3c4'); g.addColorStop(.45, '#f5c86e'); g.addColorStop(1, '#c98a2b')
  return g
}

function divider(c: Ctx, y: number) {
  c.save(); c.strokeStyle = 'rgba(245,200,110,.6)'; c.lineWidth = 2
  c.beginPath(); c.moveTo(150, y); c.lineTo(500, y); c.moveTo(580, y); c.lineTo(930, y); c.stroke()
  c.fillStyle = '#f5c86e'; c.translate(540, y); c.rotate(Math.PI / 4); c.fillRect(-9, -9, 18, 18); c.restore()
}

export async function renderScoreCard(d: CardInput): Promise<Blob> {
  const lang = asLang(d.lang), t = L[lang]
  try { await Promise.race([Promise.all([document.fonts.load(`700 60px "Cinzel"`), document.fonts.load(`700 40px "Space Grotesk"`)]), new Promise(r => setTimeout(r, 1500))]) } catch { /* fonts are optional */ }
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H
  const c = cv.getContext('2d')!
  background(c); border(c)

  text(c, 'CORTEX', W / 2, 142, { font: SERIF, px: 84, weight: 800, fill: gold(c, W / 2, 520, 142, 84), gap: 22, glow: 'rgba(245,185,76,.55)' })

  raysAndRings(c, 540, 440)
  await drawAvatar(c, 540, 440, 520, d.avatar, d.frame)

  // the user's flag, centred between the picture and the AKA (the flag only, no country name)
  const flag = d.flag ? await flagPicture(d.region, d.flag) : null
  if (flag) {
    const fw = (flag as HTMLCanvasElement | HTMLImageElement).width, fh = (flag as HTMLCanvasElement | HTMLImageElement).height
    const k = Math.min(96 / fw, 56 / fh), dw = fw * k, dh = fh * k
    // a dark plate with a gold edge, so the flag never gets lost in the rays and rings behind it
    c.save(); rr(c, W / 2 - dw / 2 - 16, 738 - dh / 2 - 12, dw + 32, dh + 24, 18)
    c.fillStyle = 'rgba(5,8,22,.82)'; c.fill(); c.strokeStyle = 'rgba(245,200,110,.75)'; c.lineWidth = 2.5; c.stroke(); c.restore()
    c.save(); c.globalAlpha = 1; c.drawImage(flag, W / 2 - dw / 2, 738 - dh / 2, dw, dh); c.restore()
  }

  const aka = d.aka.trim()
  if (aka) text(c, aka, W / 2, 836, { font: SERIF, px: 78, fill: gold(c, W / 2, 800, 836, 78), glow: 'rgba(245,185,76,.5)', maxW: 860, gap: isArabic(aka) ? 0 : 3 })

  // coins pill
  const ca = coinAmount(d.coins)
  const coinImg = await loadImg(`${BASE}coins/${ca.tier}.webp`)
  const label = `${ca.text} ${coinName(lang, ca.tier)}`
  c.font = `700 56px ${SANS}`
  const tw = c.measureText(label).width, pw = tw + 64 + 56 + 36, px0 = W / 2 - pw / 2, py = 870
  c.save(); rr(c, px0, py, pw, 92, 46)
  c.fillStyle = 'rgba(255,255,255,.07)'; c.fill(); c.strokeStyle = 'rgba(245,200,110,.55)'; c.lineWidth = 2.5; c.stroke(); c.restore()
  if (coinImg) c.drawImage(coinImg, px0 + 24, py + 14, 64, 64)
  c.direction = 'ltr'; c.textAlign = 'left'; c.fillStyle = '#fff'; c.font = `700 56px ${SANS}`
  c.fillText(label, px0 + 24 + 64 + 16, py + 65)

  divider(c, 1004)
  text(c, t.score.toUpperCase(), W / 2, 1056, { font: SERIF, px: 40, fill: '#f5c86e', gap: 14 })

  // the Score branch: bare figures, no frames
  const stat = (n: number | string, lab: string, x: number, y: number) => {
    text(c, String(n), x, y, { font: SANS, px: 70, weight: 700, fill: '#ffffff', glow: 'rgba(120,200,255,.55)' })
    text(c, lab.toUpperCase(), x, y + 44, { font: SANS, px: 25, weight: 600, fill: '#aab6d6', gap: isArabic(lab) ? 0 : 3, maxW: 300 })
  }
  stat(d.played, t.played, 210, 1140); stat(d.best, t.best, 540, 1140); stat(d.streakNow, t.streakNow, 870, 1140)
  stat(d.streakBest, t.streakBest, 375, 1270); stat(d.days, t.days, 705, 1270)

  // last 7 days
  const hasRank = d.ranks.length > 0
  const chartTop = 1410, base = hasRank ? 1528 : 1650, maxXp = Math.max(1, ...d.week.map(w => w.xp))
  text(c, d.weekTitle.toUpperCase(), W / 2, chartTop - 16, { font: SERIF, px: 30, fill: '#f5c86e', gap: 8 })
  const colW = 118, x0 = W / 2 - (colW * 7) / 2
  d.week.forEach((w, i) => {
    const x = x0 + i * colW + colW / 2, bh = w.xp > 0 ? Math.max(14, Math.round(((base - chartTop - 40) * w.xp) / maxXp)) : 8
    const g = c.createLinearGradient(0, base - bh, 0, base)
    g.addColorStop(0, w.xp > 0 ? '#5eead4' : 'rgba(255,255,255,.18)'); g.addColorStop(1, w.xp > 0 ? '#7c5cff' : 'rgba(255,255,255,.08)')
    c.save(); if (w.xp > 0) { c.shadowColor = 'rgba(94,234,212,.5)'; c.shadowBlur = 18 }
    c.fillStyle = g; rr(c, x - 26, base - bh, 52, bh, 12); c.fill(); c.restore()
    if (w.xp > 0) text(c, String(w.xp), x, base - bh - 12, { font: SANS, px: 24, weight: 700, fill: '#ffffff' })
    let wd = w.day.slice(8)
    try { wd = new Date(w.day + 'T00:00:00Z').toLocaleDateString(LOCALE[lang], { weekday: 'short', timeZone: 'UTC' }) } catch { /* keep the day number */ }
    text(c, wd, x, base + 40, { font: SANS, px: 24, weight: 600, fill: '#aab6d6' })
  })

  if (hasRank) {
    text(c, d.rankTitle.toUpperCase(), W / 2, 1632, { font: SERIF, px: 30, fill: '#f5c86e', gap: 8, maxW: 860 })
    d.ranks.slice(0, 3).forEach((r, i) => {
      const y = 1680 + i * 42
      text(c, r.label, 140, y, { font: SANS, px: 30, weight: 600, fill: '#e6eefc', align: 'left', maxW: 640 })
      text(c, r.value, W - 140, y, { font: SANS, px: 32, weight: 700, fill: '#5eead4', align: 'right' })
    })
  }

  divider(c, 1806)
  text(c, [t.tagline, location.host].filter(Boolean).join('  ·  '), W / 2, 1846, { font: SANS, px: 24, weight: 600, fill: '#8e9bc0', maxW: 900 })

  return new Promise((res, rej) => cv.toBlob(b => (b ? res(b) : rej(new Error('canvas'))), 'image/png'))
}
