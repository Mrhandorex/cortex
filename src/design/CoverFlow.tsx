import { useEffect, useRef, useState } from 'react'
import type { KeyboardEvent, PointerEvent, ReactNode } from 'react'
import { ChevronIcon, cssv } from './parts'

// 3D cover flow (design-system preview component).
// Every item is placed from its distance to the centre, as a decimal: while a finger drags, the distance changes
// continuously, so the whole row turns smoothly and snaps to the nearest item on release.
//   swipe or drag   move through the items          arrow keys   one item left or right (visual direction)
//   tap a side item bring it to the centre          tap the centre item   open it (onOpen)
//   Home / End      first / last                    Enter / Space   open the centre item
// In Arabic (rtl) the row mirrors itself: the next item is on the left, and the arrow keys follow what is on screen.

export type FlowItem = { id: string; face: ReactNode; label: string; locked?: boolean }
type Props = {
  items: FlowItem[]; rtl: boolean; label: string
  w?: number; h?: number; start?: number; loading?: boolean; compact?: boolean; dots?: boolean
  caption?: (item: FlowItem, index: number) => ReactNode
  onOpen?: (item: FlowItem, index: number) => void
  onChange?: (index: number) => void
}

const ROT = 48            // degrees the side items turn toward the centre
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))

export function CoverFlow({ items, rtl, label, w = 210, h = 132, start = 0, loading, compact, dots = true, caption, onOpen, onChange }: Props) {
  const n = items.length
  const [active, setActive] = useState(clamp(start, 0, Math.max(0, n - 1)))
  const [drag, setDrag] = useState(0)          // pixels dragged right now (positive = to the right on screen)
  const [dragging, setDragging] = useState(false)
  const down = useRef<{ x: number; y: number; id: number; moved: boolean } | null>(null)
  const justDragged = useRef(false)
  const stage = useRef<HTMLDivElement | null>(null)

  const step = w * 0.5                           // pixels of drag per item
  const base = w * 0.62, gap = w * 0.2           // distance of the first and next side items from the centre
  // a drag to the left brings the next item in (LTR); in Arabic the next item sits on the left, so a drag to the right does
  const dragIdx = (rtl ? 1 : -1) * drag / step
  const pos = clamp(active + dragIdx, -0.35, n - 0.65)

  useEffect(() => { onChange?.(active) }, [active]) // eslint-disable-line react-hooks/exhaustive-deps

  const go = (i: number) => setActive(clamp(i, 0, n - 1))
  const stepVisual = (v: -1 | 1) => go(active + (rtl ? -v : v))

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (loading) return
    if (e.key === 'ArrowRight') { e.preventDefault(); stepVisual(1) }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); stepVisual(-1) }
    else if (e.key === 'Home') { e.preventDefault(); go(0) }
    else if (e.key === 'End') { e.preventDefault(); go(n - 1) }
    else if ((e.key === 'Enter' || e.key === ' ') && !items[active]?.locked) { e.preventDefault(); onOpen?.(items[active], active) }
  }

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (loading || (e.pointerType === 'mouse' && e.button !== 0)) return
    down.current = { x: e.clientX, y: e.clientY, id: e.pointerId, moved: false }
  }
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = down.current
    if (!d || d.id !== e.pointerId) return
    const dx = e.clientX - d.x, dy = e.clientY - d.y
    if (!d.moved) {
      if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) { d.moved = true; try { stage.current?.setPointerCapture(e.pointerId) } catch { /* not supported */ } setDragging(true) }
      else return
    }
    setDrag(dx)
  }
  const onUp = () => {
    const d = down.current
    down.current = null
    if (!d || !d.moved) return
    justDragged.current = true
    window.setTimeout(() => { justDragged.current = false }, 60)
    setActive(clamp(Math.round(pos), 0, n - 1))
    setDrag(0); setDragging(false)
  }

  const place = (i: number) => {
    const o = i - pos, a = Math.abs(o)
    const vis = rtl ? -o : o                      // visual side: positive = right of centre
    const s = Math.sign(vis)
    const x = s * (a <= 1 ? a * base : base + (a - 1) * gap)
    const z = a <= 1 ? -a * 120 : -120 - (a - 1) * 70
    return { '--x': x.toFixed(1), '--z': z.toFixed(1), '--ry': (s * Math.min(a, 1) * ROT).toFixed(1), '--op': a <= 2 ? 1 : Math.max(0, 3 - a).toFixed(2), '--b': (1 - Math.min(a, 1) * 0.42).toFixed(2), '--zi': Math.round(100 - a * 10), a }
  }

  const list: FlowItem[] = loading ? Array.from({ length: 5 }, (_, i) => ({ id: 'sk' + i, label: '', face: <div className="cx-skeleton" style={{ height: '100%', borderRadius: 0 }} /> })) : items
  const cur = loading ? 2 : active

  return (
    <div className={'cx-flow' + (dragging ? ' is-drag' : '') + (loading ? ' cx-flow--loading' : '') + (compact ? ' cx-flow--compact' : '')}
      style={cssv({ '--cf-w': `${w}px`, '--cf-h': `${h}px` })} role="group" aria-roledescription="carousel" aria-label={label}
      tabIndex={loading ? -1 : 0} onKeyDown={onKey} aria-busy={loading || undefined}>
      <div className="cx-flow__stage" ref={stage} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
        {list.map((it, i) => {
          const p = loading ? (() => { const o = i - 2, a = Math.abs(o); return { '--x': String(Math.sign(o) * (a <= 1 ? a * base : base + (a - 1) * gap)), '--z': String(a <= 1 ? -a * 120 : -120 - (a - 1) * 70), '--ry': String(Math.sign(o) * Math.min(a, 1) * ROT), '--op': a <= 2 ? 1 : 0, '--b': (1 - Math.min(a, 1) * 0.42).toFixed(2), '--zi': 100 - a * 10, a } })() : place(i)
          const { a, ...vars } = p
          const isCur = !loading && i === cur
          return (
            <button key={it.id} type="button" className="cx-flow__item" style={cssv(vars)} tabIndex={-1}
              aria-label={loading ? undefined : `${it.label}, ${i + 1} / ${n}`} aria-current={isCur ? 'true' : undefined} aria-hidden={loading || a >= 3 ? true : undefined}
              aria-disabled={it.locked || undefined}
              onClick={() => { if (justDragged.current || loading) return; if (i === active) { if (!it.locked) onOpen?.(it, i) } else go(i) }}>
              {it.face}
            </button>
          )
        })}
      </div>
      {!loading && (
        <>
          <button type="button" className="cx-flow__nav cx-flow__nav--l cx-glass" aria-label="previous" tabIndex={-1} disabled={(rtl ? active >= n - 1 : active <= 0)} onClick={() => stepVisual(-1)}><ChevronIcon dir="l" /></button>
          <button type="button" className="cx-flow__nav cx-flow__nav--r cx-glass" aria-label="next" tabIndex={-1} disabled={(rtl ? active <= 0 : active >= n - 1)} onClick={() => stepVisual(1)}><ChevronIcon dir="r" /></button>
          {dots && n <= 14 && (
            <div className="cx-flow__dots">
              {items.map((it, i) => <button key={it.id} type="button" className="cx-flow__dot" tabIndex={-1} aria-label={`${it.label}, ${i + 1} / ${n}`} aria-current={i === active ? 'true' : undefined} onClick={() => go(i)} />)}
            </div>
          )}
        </>
      )}
      {caption && <div className="cx-flow__caption" aria-live="polite">{loading ? <><div className="cx-skeleton" style={{ height: 20, width: 150 }} /><div className="cx-skeleton" style={{ height: 14, width: 100 }} /></> : caption(items[active], active)}</div>}
    </div>
  )
}
