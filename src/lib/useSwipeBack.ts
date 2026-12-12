import { useEffect, useRef } from 'react'

// Swipe right anywhere on the screen = go back. back() does the navigation.
// Ignored when the finger starts on something that already uses horizontal movement or typing
// (a text field, a row that scrolls sideways, anything marked data-noswipe such as a drag-to-draw board or a live online match).
const blocked = (start: EventTarget | null): boolean => {
  for (let el = start instanceof Element ? start : null; el && el !== document.body; el = el.parentElement) {
    if (el.matches('input, textarea, select, [contenteditable="true"], [data-noswipe]')) return true
    const o = getComputedStyle(el).overflowX
    if ((o === 'auto' || o === 'scroll') && el.scrollWidth > el.clientWidth + 1) return true
  }
  return false
}

export function useSwipeBack(back: () => void) {
  const cb = useRef(back)
  cb.current = back
  useEffect(() => {
    let sx = 0, sy = 0, t0 = 0, live = false
    const start = (e: TouchEvent) => {
      live = e.touches.length === 1 && !blocked(e.target)
      if (!live) return
      sx = e.touches[0].clientX; sy = e.touches[0].clientY; t0 = Date.now()
    }
    const move = (e: TouchEvent) => { if (e.touches.length > 1) live = false }
    const end = (e: TouchEvent) => {
      if (!live) return
      live = false
      const t = e.changedTouches[0], dx = t.clientX - sx, dy = Math.abs(t.clientY - sy)
      // a clear, quick, mostly horizontal swipe to the right
      if (dx > 90 && dy < 80 && dy < dx * 0.5 && Date.now() - t0 < 700) cb.current()
    }
    const cancel = () => { live = false }
    document.addEventListener('touchstart', start, { passive: true })
    document.addEventListener('touchmove', move, { passive: true })
    document.addEventListener('touchend', end, { passive: true })
    document.addEventListener('touchcancel', cancel, { passive: true })
    return () => {
      document.removeEventListener('touchstart', start)
      document.removeEventListener('touchmove', move)
      document.removeEventListener('touchend', end)
      document.removeEventListener('touchcancel', cancel)
    }
  }, [])
}
