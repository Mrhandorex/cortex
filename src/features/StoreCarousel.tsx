import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'

// Store shelf as a swipeable cover-flow: the middle card is big, the ones next to it are smaller and paler,
// and dots under it show where you are. Swipe (or use the arrows on a computer), tap the middle card to open it.
export interface CfItem { id: string; art: ReactNode; name?: string; tag: ReactNode; on: boolean; aria: string; open: () => void }

export function StoreCarousel({ items, tone, start = 0 }: { items: CfItem[]; tone: 'zodiac' | 'gods' | 'frames'; start?: number }) {
  const track = useRef<HTMLDivElement | null>(null)
  const cards = useRef<(HTMLDivElement | null)[]>([])
  const [active, setActive] = useState(Math.max(0, Math.min(items.length - 1, start)))
  const activeRef = useRef(active)
  const frame = useRef(0)

  // size/fade of every card by how far it is from the middle, and which card is the middle one
  const update = useCallback(() => {
    const t = track.current
    if (!t) return
    const box = t.getBoundingClientRect(), mid = box.left + box.width / 2
    let best = 0, bestD = Infinity
    cards.current.forEach((c, i) => {
      if (!c) return
      const r = c.getBoundingClientRect(), d = Math.abs(r.left + r.width / 2 - mid)
      if (d < bestD) { bestD = d; best = i }
      c.style.setProperty('--d', String(Math.min(1, d / (r.width + 10))))
    })
    if (best !== activeRef.current) { activeRef.current = best; setActive(best) }
  }, [])
  const onScroll = () => { cancelAnimationFrame(frame.current); frame.current = requestAnimationFrame(update) }

  const goTo = useCallback((i: number, smooth = true) => {
    const t = track.current, c = cards.current[Math.max(0, Math.min(items.length - 1, i))]
    if (!t || !c) return
    const b = t.getBoundingClientRect(), r = c.getBoundingClientRect()
    t.scrollBy({ left: r.left + r.width / 2 - (b.left + b.width / 2), behavior: smooth ? 'smooth' : 'auto' })
  }, [items.length])

  useEffect(() => {
    goTo(start, false); update()
    window.addEventListener('resize', update)
    return () => { window.removeEventListener('resize', update); cancelAnimationFrame(frame.current) }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // the left/right arrows move one card to the left/right, whatever the reading direction
  const step = (visual: -1 | 1) => {
    const rtl = !!track.current && getComputedStyle(track.current).direction === 'rtl'
    goTo(activeRef.current + (rtl ? -visual : visual))
  }
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1) }
    else if (e.key === 'ArrowRight') { e.preventDefault(); step(1) }
  }

  return (
    <div className={'cf cf-' + tone} role="group" aria-roledescription="carousel" onKeyDown={onKey}>
      <div className="cf-track" ref={track} onScroll={onScroll}>
        {items.map((it, i) => (
          <div key={it.id} ref={el => { cards.current[i] = el }} className={'cf-card' + (it.on ? ' on' : '') + (i === active ? ' mid' : '')}
            role="button" tabIndex={i === active ? 0 : -1} aria-label={it.aria}
            onClick={() => { if (i === activeRef.current) { if (!it.on) it.open() } else goTo(i) }}
            onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (i === activeRef.current) { if (!it.on) it.open() } else goTo(i) } }}>
            <div className="cf-art">{it.art}</div>
            {it.name && <div className="cf-name">{it.name}</div>}
            <div className="cf-foot"><span>{i + 1} / {items.length}</span><span className="cf-tag">{it.tag}</span></div>
          </div>
        ))}
      </div>
      <button type="button" className="cf-nav cf-prev" aria-label="previous" tabIndex={-1} onClick={() => step(-1)}>‹</button>
      <button type="button" className="cf-nav cf-next" aria-label="next" tabIndex={-1} onClick={() => step(1)}>›</button>
      <div className="cf-dots" aria-hidden="true">
        {items.map((it, i) => <i key={it.id} className={i === active ? 'on' : ''} onClick={() => goTo(i)} />)}
      </div>
    </div>
  )
}
