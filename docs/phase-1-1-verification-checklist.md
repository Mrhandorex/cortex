# Phase 1.1 verification checklist

Status: **NOT VERIFIED.** Every line below is open. Nothing is marked as done until a person has tested it on the real Vercel Preview and written the result.

How to use: open the Preview at `/#design-system`, test each line, then fill in Result (Pass / Fail / N/A), Device, Tester and Date. The same list is in the page itself (section 24), where ticks stay in that browser only. This file is the record to keep.

Scope: this checks the design-system showcase only. The real application pages are not part of Phase 1.1.

## A. Arabic and right to left

| ID | Check | Result | Device / browser | Tester | Date |
|---|---|---|---|---|---|
| a1 | Switching to Arabic mirrors every demo: sections, cards, tab bar order, sheet, modal, tables of demos | Not verified | | | |
| a2 | Arabic text is set in IBM Plex Sans Arabic, joined correctly, nothing clipped or overlapping | Not verified | | | |
| a3 | Numbers, times and scores stay left to right inside Arabic text | Not verified | | | |
| a4 | Chevrons and arrows point the right way; the cover flow row is mirrored | Not verified | | | |
| a5 | Cover flow in Arabic: drag right brings the next item, arrow keys follow the screen | Not verified | | | |
| a6 | Rank rows, shelf headers, result screen and HUD read correctly in Arabic | Not verified | | | |
| a7 | Skeleton shimmer and timer bar run toward the correct side | Not verified | | | |

## B. Language switching

| ID | Check | Result | Device / browser | Tester | Date |
|---|---|---|---|---|---|
| b1 | EN to AR and back keeps the scroll position and does not flash unstyled text | Not verified | | | |
| b2 | Fonts do not shift layout when the language changes | Not verified | | | |
| b3 | Language toggle is reachable and not covered by the Vercel preview button on a phone | Not verified | | | |

## C. More sheet

| ID | Check | Result | Device / browser | Tester | Date |
|---|---|---|---|---|---|
| c1 | Tap More: the sheet slides up and the page behind dims | Not verified | | | |
| c2 | Tap outside the sheet, and press Escape on a keyboard: it closes | Not verified | | | |
| c3 | Rows have a clear pressed state and 52 px touch height | Not verified | | | |
| c4 | Sheet looks right in Arabic and above the tab bar | Not verified | | | |

## D. Modal

| ID | Check | Result | Device / browser | Tester | Date |
|---|---|---|---|---|---|
| d1 | Replay modal: it pops in, Cancel and Confirm close it, tapping the dim area closes it, Escape closes it | Not verified | | | |
| d2 | Modal reads as the highest level: clear border, strong shadow, violet ambient light | Not verified | | | |
| d3 | Modal is correct in Arabic and on a narrow phone (360 px) | Not verified | | | |

## E. Tap, hover and focus states

| ID | Check | Result | Device / browser | Tester | Date |
|---|---|---|---|---|---|
| e1 | Buttons shrink slightly when pressed; disabled button looks neutral, not faded | Not verified | | | |
| e2 | Game cards, product cards and interactive cards respond to tap (and lift on hover with a mouse) | Not verified | | | |
| e3 | Favourite star toggles; chips, segmented tabs, line tabs and switches show their selected state | Not verified | | | |
| e4 | Keyboard Tab shows a cyan focus ring on every control | Not verified | | | |
| e5 | Rarity cards: hover or focus shows the light sweep on Epic and Legendary | Not verified | | | |

## F. Cover flow

| ID | Check | Result | Device / browser | Tester | Date |
|---|---|---|---|---|---|
| f1 | Swipe left and right on a phone moves the items smoothly and snaps to the nearest | Not verified | | | |
| f2 | Vertical page scrolling still works when the finger starts on a cover flow | Not verified | | | |
| f3 | Tap a side item brings it forward; tap the centre item registers in "Last tap" | Not verified | | | |
| f4 | Arrow buttons, Left and Right keys, Home and End work; keys follow the screen direction | Not verified | | | |
| f5 | Home, Categories, Mythos, Pantheon and Frames flows all look correct; frames show real frames around the avatar | Not verified | | | |
| f6 | Locked frames show the lock and a disabled button with a reason | Not verified | | | |
| f7 | No jank or tearing on a mid-range phone | Not verified | | | |

## G. Brand, fonts and icons

| ID | Check | Result | Device / browser | Tester | Date |
|---|---|---|---|---|---|
| g1 | Wordmark is sharp on a high-density phone and on desktop at its largest preview size | Not verified | | | |
| g2 | Brain symbol and app tile look clean at 16, 24 and 32 px | Not verified | | | |
| g3 | Space Grotesk, DM Sans and IBM Plex Sans Arabic all load (no fallback fonts visible) | Not verified | | | |
| g4 | Lucide icons (tab bar, sidebar, buttons) render with the correct shapes | Not verified | | | |

## H. Layout

| ID | Check | Result | Device / browser | Tester | Date |
|---|---|---|---|---|---|
| h1 | Phone 360 px and 390 px: no sideways scroll, nothing clipped, contrast table readable | Not verified | | | |
| h2 | Tablet 768 px and desktop 1280 px: grids, mockups and cover flows lay out correctly | Not verified | | | |
| h3 | Landscape phone: header and sheets still usable | Not verified | | | |
| h4 | The three mockups (Home, Games, Store) look balanced and the tab bar never hides important content | Not verified | | | |

## I. Motion and accessibility

| ID | Check | Result | Device / browser | Tester | Date |
|---|---|---|---|---|---|
| i1 | With Reduce Motion on, the halo stops, the cover flow jumps instead of gliding, and no sweep plays | Not verified | | | |
| i2 | Contrast of rarity labels, gold, silver and bronze rank discs, timer warning and critical colours is comfortable to read | Not verified | | | |
| i3 | Screen reader announces the cover flow as a carousel and reads the centre item | Not verified | | | |

## J. Browsers

| ID | Check | Result | Device / browser | Tester | Date |
|---|---|---|---|---|---|
| j1 | Safari on iPhone: 3D transforms, glass blur and masks render correctly | Not verified | | | |
| j2 | Chrome on Android | Not verified | | | |
| j3 | Chrome on desktop | Not verified | | | |
| j4 | Safari on Mac | Not verified | | | |
| j5 | Firefox on desktop | Not verified | | | |

Total checks: 45. Verified: 0.
