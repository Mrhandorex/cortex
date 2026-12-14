import { useEffect, useState } from 'react'

// Manual verification checklist for the Phase 1.1 preview.
// Every box starts empty. Nothing is verified until a person has tested it on a real device and ticks it here.
// Ticks are kept in this browser only (localStorage) so they survive a reload.

export const CHECKS: { group: string; items: [string, string][] }[] = [
  { group: 'A. Arabic and right to left', items: [
    ['a1', 'Switching to Arabic mirrors every demo: sections, cards, tab bar order, sheet, modal, tables of demos'],
    ['a2', 'Arabic text is set in IBM Plex Sans Arabic, joined correctly, nothing clipped or overlapping'],
    ['a3', 'Numbers, times and scores stay left to right inside Arabic text'],
    ['a4', 'Chevrons and arrows point the right way; the cover flow row is mirrored'],
    ['a5', 'Cover flow in Arabic: drag right brings the next item, arrow keys follow the screen'],
    ['a6', 'Rank rows, shelf headers, result screen and HUD read correctly in Arabic'],
    ['a7', 'Skeleton shimmer and timer bar run toward the correct side'],
  ] },
  { group: 'B. Language switching', items: [
    ['b1', 'EN to AR and back keeps the scroll position and does not flash unstyled text'],
    ['b2', 'Fonts do not shift layout when the language changes'],
    ['b3', 'Language toggle is reachable and not covered by the Vercel preview button on a phone'],
  ] },
  { group: 'C. More sheet', items: [
    ['c1', 'Tap More: the sheet slides up and the page behind dims'],
    ['c2', 'Tap outside the sheet, and press Escape on a keyboard: it closes'],
    ['c3', 'Rows have a clear pressed state and 52 px touch height'],
    ['c4', 'Sheet looks right in Arabic and above the tab bar'],
  ] },
  { group: 'D. Modal', items: [
    ['d1', 'Replay modal: it pops in, Cancel and Confirm close it, tapping the dim area closes it, Escape closes it'],
    ['d2', 'Modal reads as the highest level: clear border, strong shadow, violet ambient light'],
    ['d3', 'Modal is correct in Arabic and on a narrow phone (360 px)'],
  ] },
  { group: 'E. Tap, hover and focus states', items: [
    ['e1', 'Buttons shrink slightly when pressed; disabled button looks neutral, not faded'],
    ['e2', 'Game cards, product cards and interactive cards respond to tap (and lift on hover with a mouse)'],
    ['e3', 'Favourite star toggles; chips, segmented tabs, line tabs and switches show their selected state'],
    ['e4', 'Keyboard Tab shows a cyan focus ring on every control'],
    ['e5', 'Rarity cards: hover or focus shows the light sweep on Epic and Legendary'],
  ] },
  { group: 'F. Cover flow', items: [
    ['f1', 'Swipe left and right on a phone moves the items smoothly and snaps to the nearest'],
    ['f2', 'Vertical page scrolling still works when the finger starts on a cover flow'],
    ['f3', 'Tap a side item brings it forward; tap the centre item registers in "Last tap"'],
    ['f4', 'Arrow buttons, Left and Right keys, Home and End work; keys follow the screen direction'],
    ['f5', 'Home, Categories, Mythos, Pantheon and Frames flows all look correct; frames show real frames around the avatar'],
    ['f6', 'Locked frames show the lock and a disabled button with a reason'],
    ['f7', 'No jank or tearing on a mid-range phone'],
  ] },
  { group: 'G. Brand, fonts and icons', items: [
    ['g1', 'Wordmark is sharp on a high-density phone and on desktop at its largest preview size'],
    ['g2', 'Brain symbol and app tile look clean at 16, 24 and 32 px'],
    ['g3', 'Space Grotesk, DM Sans and IBM Plex Sans Arabic all load (no fallback fonts visible)'],
    ['g4', 'Lucide icons (tab bar, sidebar, buttons) render with the correct shapes'],
  ] },
  { group: 'H. Layout', items: [
    ['h1', 'Phone 360 px and 390 px: no sideways scroll, nothing clipped, contrast table readable'],
    ['h2', 'Tablet 768 px and desktop 1280 px: grids, mockups and cover flows lay out correctly'],
    ['h3', 'Landscape phone: header and sheets still usable'],
    ['h4', 'The three mockups (Home, Games, Store) look balanced and the tab bar never hides important content'],
  ] },
  { group: 'I. Motion and accessibility', items: [
    ['i1', 'With Reduce Motion on, the halo stops, the cover flow jumps instead of gliding, and no sweep plays'],
    ['i2', 'Contrast of rarity labels, gold, silver and bronze rank discs, timer warning and critical colours is comfortable to read'],
    ['i3', 'Screen reader announces the cover flow as a carousel and reads the centre item'],
  ] },
  { group: 'J. Browsers', items: [
    ['j1', 'Safari on iPhone: 3D transforms, glass blur and masks render correctly'],
    ['j2', 'Chrome on Android'],
    ['j3', 'Chrome on desktop'],
    ['j4', 'Safari on Mac'],
    ['j5', 'Firefox on desktop'],
  ] },
]
const ALL = CHECKS.flatMap(g => g.items.map(i => i[0]))
const KEY = 'cx-phase11-verification'

export function Verification() {
  const [done, setDone] = useState<Record<string, boolean>>({})
  useEffect(() => { try { setDone(JSON.parse(localStorage.getItem(KEY) || '{}')) } catch { /* storage unavailable */ } }, [])
  const toggle = (id: string) => setDone(d => { const n = { ...d, [id]: !d[id] }; try { localStorage.setItem(KEY, JSON.stringify(n)) } catch { /* storage unavailable */ } return n })
  const count = ALL.filter(id => done[id]).length
  return (
    <div className="sc-doc">
      <div className="sc-row" style={{ marginBottom: 14 }}>
        <span className={'cx-badge ' + (count === 0 ? 'cx-badge--warning' : 'cx-badge--cyan')}>{count === 0 ? 'Not verified' : 'In progress'}</span>
        <b className="cx-num">{count} / {ALL.length}</b><span className="cx-small">checked by a person on a real device</span>
      </div>
      <div className="sc-checks">
        {CHECKS.map(g => (
          <fieldset key={g.group} className="sc-check-group">
            <legend className="cx-h4">{g.group}</legend>
            {g.items.map(([id, text]) => (
              <label key={id} className="sc-check"><input type="checkbox" checked={!!done[id]} onChange={() => toggle(id)} /><span>{text}</span></label>
            ))}
          </fieldset>
        ))}
      </div>
    </div>
  )
}
