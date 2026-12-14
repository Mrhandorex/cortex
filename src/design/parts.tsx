import type { CSSProperties, ReactNode } from 'react'
import { GAMES, type Tx, type CatId } from './data'

// Small shared pieces of the design-system preview page.

export const BASE = (import.meta.env.BASE_URL as string | undefined) ?? '/'
export const img = (p: string) => `${BASE}${p}`
export const cssv = (o: Record<string, string | number>) => o as unknown as CSSProperties

/* ---------- icons that are not in the Lucide set (or are simpler drawn by hand) ---------- */
export const Svg = ({ children, size = 20 }: { children: ReactNode; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
)
export const StarIcon = ({ filled = false, size = 20 }: { filled?: boolean; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true"><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" /></svg>
)
export const HeartIcon = ({ filled = true, size = 22, className }: { filled?: boolean; size?: number; className?: string }) => (
  <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-9.2-9.4C1.6 7.5 3.7 4.5 6.9 4.5c2 0 3.6 1 5.1 3 1.5-2 3.1-3 5.1-3 3.2 0 5.3 3 4.1 6.6-1.7 4.8-9.2 9.4-9.2 9.4z" /></svg>
)
export const LockIcon = ({ size = 16 }: { size?: number }) => <Svg size={size}><rect x="5" y="11" width="14" height="9" rx="2.5" /><path d="M8 11V8a4 4 0 018 0v3" /></Svg>
export const SearchIcon = () => <Svg><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></Svg>
export const CheckIcon = ({ size = 16 }: { size?: number }) => <Svg size={size}><path d="M5 12.5l4.5 4.5L19 7.5" /></Svg>
export const ChevronIcon = ({ dir, size = 20 }: { dir: 'l' | 'r'; size?: number }) => <Svg size={size}><path d={dir === 'r' ? 'M9 6l6 6-6 6' : 'M15 6l-6 6 6 6'} /></Svg>
export const ArrowIcon = ({ up, size = 12 }: { up: boolean; size?: number }) => <Svg size={size}><path d={up ? 'M12 19V5M5 12l7-7 7 7' : 'M12 5v14M5 12l7 7 7-7'} /></Svg>
export const CrownIcon = ({ size = 24 }: { size?: number }) => <Svg size={size}><path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z" /></Svg>
export const BoltIcon = ({ size = 24 }: { size?: number }) => <Svg size={size}><path d="M13 2L4 14h7l-1 8 9-12h-7z" /></Svg>
export const FlameIcon = ({ size = 24 }: { size?: number }) => <Svg size={size}><path d="M12 22c4 0 7-2.8 7-7 0-3.4-2-5.6-3.5-7.5-.4 1.6-1.3 2.6-2.5 3 .4-3.4-1-6.6-4-8.5.3 3.2-1.4 5.2-3 7.2C4.7 11.4 5 13 5 15c0 4.2 3 7 7 7z" /></Svg>
export const TargetIcon = ({ size = 24 }: { size?: number }) => <Svg size={size}><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1" /></Svg>
export const PauseIcon = ({ size = 18 }: { size?: number }) => <Svg size={size}><path d="M8 5v14M16 5v14" /></Svg>

/* ---------- brand: the approved wordmark image, and the brain cut out of it ---------- */
export const Logo = ({ h = 26 }: { h?: number }) => (
  <span className="cx-logo" style={cssv({ '--h': `${h}px` })}><img src={img('brand/cortex-wordmark.png')} alt="CORTEX" width={Math.round(h * 4.386)} height={h} /></span>
)
export const Mark = ({ w = 32 }: { w?: number }) => (
  <span className="cx-mark" style={cssv({ '--w': `${w}px` })} aria-hidden="true"><img src={img('brand/cortex-wordmark.png')} alt="" /></span>
)
export const Tile = ({ size = 56 }: { size?: number }) => <span className="cx-tile" style={cssv({ '--tile': `${size}px` })}><Mark /></span>

/* ---------- avatar, with or without a frame ---------- */
export type FrameRef = { src: string; hole: number }
export function Avatar({ src, frame, size = 'md', px, bare, status, ring, skeleton }: { src?: string; frame?: FrameRef; size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'; px?: number; bare?: boolean; status?: boolean; ring?: boolean; skeleton?: boolean }) {
  const cls = ['cx-avatar', size !== 'md' && `cx-avatar--${size}`, bare && 'cx-avatar--bare', ring && !frame && 'cx-avatar--ring', skeleton && 'cx-avatar--skeleton'].filter(Boolean).join(' ')
  const style: Record<string, string | number> = { '--hole': frame ? frame.hole : 1 }
  if (px) style['--s'] = `${px}px`
  return (
    <span className={cls} style={cssv(style)}>
      <span className="cx-avatar__disc">{src && !skeleton && <img src={src} alt="" loading="lazy" draggable={false} />}</span>
      {frame && <img className="cx-avatar__frame" src={frame.src} alt="" loading="lazy" draggable={false} />}
      {status && <span className="cx-avatar__status" />}
    </span>
  )
}

/* ---------- page furniture ---------- */
export function Section({ n, id, kicker, title, lead, children }: { n: string; id: string; kicker: string; title: string; lead?: string; children: ReactNode }) {
  return (
    <section className="sc-sec" id={id}>
      <header dir="ltr"><span className="cx-overline">{n} / {kicker}</span><h2 className="cx-h2">{title}</h2>{lead && <p>{lead}</p>}</header>
      {children}
    </section>
  )
}

/* ---------- WCAG ratio, computed live so the numbers shown are always true ---------- */
const lum = (hex: string) => {
  const n = parseInt(hex.slice(1), 16)
  const c = [n >> 16, (n >> 8) & 255, n & 255].map(v => { const s = v / 255; return s <= .03928 ? s / 12.92 : Math.pow((s + .055) / 1.055, 2.4) })
  return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]
}
export const ratio = (a: string, b: string) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05) }

/* ---------- game card (real cover art) ---------- */
export function GameCard({ g, t, fav, onFav }: { g: typeof GAMES[number]; t: Tx; fav: boolean; onFav: (id: string) => void }) {
  const catLabel = (c: CatId) => t[c]
  return (
    <div style={{ position: 'relative', display: 'flex' }}>
      <button className="cx-game" type="button">
        <div className="cx-game__cover">
          <img src={img(`games/${g.id}.webp`)} alt="" loading="lazy" />
          <span className="cx-game__tag"><span className={'cx-badge cx-badge--glass' + (g.live ? ' cx-badge--live' : '')}>{g.live ? t.live : catLabel(g.cat)}</span></span>
        </div>
        <div className="cx-game__body">
          <h3 className="cx-game__title">{g.name}</h3>
          <div className="cx-game__meta"><span>{t.best} <b className="cx-num" style={{ color: 'var(--cx-text)' }}>{g.best.toLocaleString('en-US')}</b></span></div>
        </div>
      </button>
      <button className="cx-game__fav" type="button" aria-pressed={fav} aria-label="favourite" onClick={() => onFav(g.id)}><StarIcon filled={fav} size={19} /></button>
    </div>
  )
}
