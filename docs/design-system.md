# CORTEX Design System (final, after Phase 2)

Status: approved and applied to the whole app in Phase 2 (milestones 1 to 6). Sections 1 to 8 describe the system as it was designed in Phases 1 and 1.1; section 9 describes how it is used in the live app and how to keep it consistent.
Files: `src/design/tokens.css` (variables), `src/design/components.css` and `gaming.css` (`.cx-*` classes),
`src/design/Showcase.tsx` + `showcase.css` (preview page, open the site at `/#design-system`).

Every name starts with `cx-`, so nothing collides with the current `styles.css`.
Dark theme only. All layout uses logical properties (start / end), so Arabic (right to left) needs no second stylesheet.

## 1. Colour

| Role | Name | HEX | Variable |
|---|---|---|---|
| Primary background | Deep Navy | `#060A18` | `--cx-navy-950` |
| Secondary background | Midnight Blue | `#0B1431` | `--cx-navy-900` |
| Surface 1 (cards) | | `#0F1B3C` | `--cx-navy-850` |
| Surface 2 (raised, modals) | | `#15244F` | `--cx-navy-800` |
| Surface 3 (hover, selected) | | `#1C2F63` | `--cx-navy-700` |
| Border subtle | | `#1E2E5C` | `--cx-line-subtle` |
| Border default | | `#2C4280` | `--cx-line` |
| Border strong | | `#4866B0` | `--cx-line-strong` |
| Primary accent | Electric Cyan 500 | `#22CDEB` | `--cx-cyan-500` |
| Cyan scale | 300 / 400 / 600 / 700 | `#8FEAFA` `#5BE0F6` `#12A9C7` `#0E7F99` | `--cx-cyan-*` |
| Primary accent 2 | Turquoise 500 | `#2DE0C0` | `--cx-turquoise-500` |
| Turquoise scale | 400 / 600 | `#5CEAD0` `#17B89B` | |
| Secondary accent | Violet 500 | `#8269FF` | `--cx-violet-500` |
| Violet scale | 400 / 600 | `#A99BFF` `#6650E6` | |
| Secondary accent 2 | Purple 500 | `#A25BF2` | `--cx-purple-500` |
| Purple scale | 400 / 600 | `#C08BFF` `#8340D6` | |
| Text primary | | `#EDF2FF` | `--cx-text` |
| Text secondary | | `#A3B3D6` | `--cx-text-2` |
| Text tertiary (captions) | | `#8A9BC1` | `--cx-text-3` |
| Text disabled | | `#4C5C85` | `--cx-text-disabled` |
| Text on cyan or turquoise | | `#060A18` | `--cx-text-on-accent` |
| Success | | `#38D996` | `--cx-success` |
| Warning | | `#F6B73C` | `--cx-warning` |
| Error | | `#F56F89` | `--cx-error` |
| Info | = Cyan 500 | `#22CDEB` | `--cx-info` |

Soft status backgrounds are the status colour at 12% opacity (`--cx-success-bg`, `--cx-warning-bg`, `--cx-error-bg`, `--cx-info-bg`; violet 16%).

Usage rules
- Text tertiary (`#8A9BC1`) was raised from `#7587B0` after review so captions, hints, placeholders and inactive tab labels pass AA everywhere. Error was lightened from `#F2607D` to `#F56F89` for the same reason, and Border strong from `#4260AA` to `#4866B0`.
- Surfaces carry the interface. Cyan is the only action colour. Turquoise only appears inside the brand gradient and success-like highlights. Violet and purple are rare accents: premium items, featured edges, empty-state icons.
- No glow except one: `--cx-ring` (a 1 px cyan edge with a soft shadow) on the selected product and on the hover of primary buttons. Nothing else glows.
- Never put text on `--cx-grad-violet` (decorative). Buttons with text use `--cx-grad-violet-solid`.

### Gradients

| Name | Value | Use |
|---|---|---|
| Brand | `#22CDEB` to `#2DE0C0`, 135deg | Primary buttons, progress bars, active switch |
| Aurora | `#22CDEB`, `#6C7CFF` 52%, `#A25BF2`, 120deg | Signature: featured card edge, active tab underline, aurora progress. Sparingly. |
| Violet | `#8269FF` to `#A25BF2`, 135deg | Decorative only (no text) |
| Violet solid | `#6650E6` to `#8340D6`, 135deg | Premium buttons with white text |
| Surface | `#15244F` to `#0F1B3C`, 180deg | Hero cards |
| Sheen | white 5% to 0 over the top 42% | Soft highlight on hero cards |
| Scrim | transparent to `#060A18` 92% | Text over cover art |
| Atmosphere | violet haze top right, cyan haze top left, on `#060A18` | Page background |

### Contrast (WCAG 2.x, computed from the HEX values above)

| Text colour | on `#060A18` | on `#0B1431` | on `#0F1B3C` | on `#15244F` | on `#1C2F63` |
|---|---|---|---|---|---|
| Text primary | 17.6 | 16.2 | 15.1 | 13.4 | 11.5 |
| Text secondary | 9.4 | 8.6 | 8.0 | 7.1 | 6.1 |
| Text tertiary | 7.1 | 6.5 | 6.1 | 5.4 | 4.6 |
| Cyan 400 | 12.6 | 11.6 | 10.8 | 9.6 | 8.2 |
| Violet 400 | 8.3 | 7.6 | 7.1 | 6.3 | 5.4 |
| Success | 10.8 | 10.0 | 9.3 | 8.3 | 7.0 |
| Warning | 11.0 | 10.1 | 9.5 | 8.4 | 7.2 |
| Error | 7.1 | 6.5 | 6.1 | 5.4 | 4.6 |

Every text colour reaches 4.5:1 (AA, normal text) on every background and surface. The lowest value in the system is 4.59:1.
Fills that carry text: navy on Cyan 500 10.3:1, navy on Turquoise 500 11.8:1, navy on Error 7.1:1 (notification count), white on the violet-solid gradient 5.4:1 to 5.7:1. Graphics: the switch knob and the brand-mark glyph are navy on cyan, turquoise or purple (5.0:1 to 11.8:1; the rule is 3:1).
Soft badge tints (status colour at 12% over a surface), the glass bars and the badge on cover art are also checked, 80 pairs in total, plus a guard that fails if any hard-coded white is added without review.
White on Violet 500 or Purple 500 is only about 3.9:1, so those fills never carry text.
Controls: the border of inputs, switches and chips uses Border strong (`#4866B0`), 3.1:1 to 3.3:1 against the page, which meets the 3:1 rule for interface components.
Disabled controls (45% opacity) are exempt from contrast rules, as WCAG allows.

Re-check any time with `node scripts/contrast-audit.cjs`. It reads the colours straight from `tokens.css`, composites transparent fills over the surface they sit on, and fails if any pair drops below its target.

## 2. Typography

| Role | Font | Notes |
|---|---|---|
| Headings, numbers, brand | Space Grotesk 500 / 600 / 700 | |
| Interface text | DM Sans 400 / 500 / 600 / 700 | |
| Arabic letters (both roles) | IBM Plex Sans Arabic 400 to 700 | Fallback inside the same stacks, so Latin and Arabic mix in one line |

Stacks: `--cx-font-head: 'Space Grotesk', 'IBM Plex Sans Arabic', 'Segoe UI', system-ui, sans-serif` and `--cx-font-body: 'DM Sans', 'IBM Plex Sans Arabic', ...`.
Cinzel is not part of the system. (It is removed from the real UI in Phase 2; the canvas share card still uses it until then.)

| Style | Class | Size | Line | Weight |
|---|---|---|---|---|
| Display | `.cx-display` | 30 to 46 px fluid | 1.05, tracking -0.02em | 700 |
| Heading 1 | `.cx-h1` | 26 to 34 px fluid | 1.12 | 700 |
| Heading 2 | `.cx-h2` | 21 to 26 px fluid | 1.2 | 600 |
| Heading 3 | `.cx-h3` | 19 px | 1.3 | 600 |
| Heading 4 | `.cx-h4` | 16.5 px | 1.35 | 600 |
| Body large | `.cx-body-lg` | 16 px | 1.55 | 400 |
| Body | `.cx-body` | 15 px | 1.5 | 400 |
| Small | `.cx-small` | 13 px | 1.45 | 400, text secondary |
| Caption | `.cx-caption` | 12 px | 1.4 | 400, text tertiary |
| Overline | `.cx-overline` | 11 px | | 600, capitals, +0.1em |
| Numbers | `.cx-num` | any | | tabular figures, so digits do not jump while counting |

Arabic and right to left
- `dir="rtl"` on the `.cx` root. Line height rises to 1.65 for body and 1.5 for small headings.
- No capitals and no letter spacing on Arabic (badges and overlines switch these off in RTL).
- Arrows and chevrons mirror (`.cx-flip`). Numbers, codes and HEX values stay left to right.
- Switch knob, skeleton shimmer, active-tab bar and sheet rows all follow the writing direction.

## 3. Components

All components are plain CSS classes on ordinary elements; the React code stays as it is.

| Component | Class | Rules |
|---|---|---|
| Button | `.cx-btn` + `--primary` / `--secondary` / `--ghost` / `--violet` / `--danger` | Sizes sm 36, md 44, lg 52 px; icon button 44 px square; radius 14 px (sm 10, lg 18). One primary per screen. Hover: slight brightness, shadow 3. Press: scale 98%. Loading: spinner replaces nothing, clicks off. Disabled: 45% opacity. |
| Card | `.cx-card` + `--interactive` / `--featured` / `--hero` | Surface 1, subtle border, radius 18, shadow 1 plus top highlight. Interactive lifts 2 px on hover. Featured has a 1 px aurora edge. Hero: surface gradient plus sheen, radius 24. |
| Game card | `.cx-game` | Cover 16:10, scrim, glass tag top start, favourite star bottom end (replaces the old arrow), title in heading font, best score below. Online games show a live dot. Hover: lift 3 px, cover zooms 4%. |
| Product card | `.cx-product` | Square art on a violet haze, name, then price pill with coin or an Owned / Equipped badge. Selected: cyan ring. |
| Sidebar (desktop) | `.cx-sidebar`, `.cx-nav-item` | 264 px. Active item: cyan 12% fill, cyan 300 text, 3 px gradient bar at the start edge. LIVE badge for Compete. |
| Rail (tablet) | `.cx-rail` | 76 px, icon over a 10.5 px label. |
| Bottom tab bar (phone) | `.cx-tabbar`, `.cx-tab` | See section 5. |
| Tabs | `.cx-segmented`, `.cx-tabs-line` | Segmented pill for filters, underline with aurora bar for page sections. Horizontal scroll when crowded. |
| Modal | `.cx-scrim`, `.cx-modal` | Max 420 px, radius 24, surface 2, shadow 4, pops in with the spring curve. Two buttons side by side, cancel first. |
| Bottom sheet | `.cx-scrim--bottom`, `.cx-sheet` | Glass, radius 24 on top corners, grab handle, 52 px rows, safe-area padding. Rises 24 px. |
| Popover | `.cx-popover` | Glass, radius 14, 40 px items. |
| Inputs | `.cx-input`, `.cx-select`, `.cx-field`, `.cx-label`, `.cx-help` | 48 px, navy well, border default. Focus: cyan border plus 3 px soft halo. Error: red border plus message. |
| Switch | `.cx-switch` | 48 x 28. On = brand gradient. Mirrors in RTL. |
| Chip | `.cx-chip` | 36 px pill, pressed = cyan 12% fill. |
| Badge | `.cx-badge` + `--cyan` / `--violet` / `--success` / `--warning` / `--error` / `--solid` / `--glass` / `--live`, `.cx-count` | 22 px, radius 6, 11 px capitals (not in Arabic). Live dot pulses gently every 2 s. |
| Progress | `.cx-progress`, `.cx-ring` | 8 px bar with brand or aurora fill; conic ring with centred number. |
| Statistic | `.cx-stat` | Icon tile, label, big number in heading font, optional delta badge. |
| Empty state | `.cx-empty` | Dashed border, violet icon tile, one sentence, one action. |
| Loading | `.cx-skeleton`, `.cx-spinner` | Shimmer 1.5 s; spinner 28 px, cyan arc. Both stop under reduced motion (shimmer stays static). |
| Toast | `.cx-toast` | Glass, 3 px status edge at the start, rises in. |

## 4. Effects

Radius: xs 6, sm 10, md 14, lg 18, xl 24, 2xl 32, full 999.

Shadows (navy-tinted, never pure black):
1. `0 1px 2px rgba(2,6,20,.5)` resting cards
2. `0 6px 16px -6px rgba(2,6,20,.6)` buttons
3. `0 16px 40px -14px rgba(2,6,20,.7)` hovered cards, popovers
4. `0 32px 80px -24px rgba(2,6,20,.85)` modals, sheets
Plus `--cx-hl` (a 6% white line on the top edge) and `--cx-ring` (the only glow).

Glass rules
- Allowed on: bottom tab bar, top bar, bottom sheets, popovers, toasts.
- Not allowed on: game boards, long lists, cards in a grid, anything bigger than a sheet.
- At most 2 glass layers on screen. Blur 16 px, 74% Midnight Blue, 1 px light edge.
- Falls back to a solid Surface 1 if `backdrop-filter` is unsupported or the user prefers reduced transparency. Reason: blur is the most expensive effect on low-end phones.

Interaction states

| State | What changes | Time |
|---|---|---|
| Hover (pointer only) | Cards lift 2 to 3 px, border subtle to strong, shadow 1 to 3 | 140 ms |
| Press | Scale 98%, lift removed | 90 ms |
| Focus (keyboard) | 2 px cyan outline, 2 px offset; inputs: cyan border plus halo | 140 ms |
| Selected | Cyan 12% fill and cyan 300 text, or the cyan ring | 220 ms |
| Disabled | 45% opacity, no hover | none |

## 5. Responsive

| | Mobile | Tablet | Desktop |
|---|---|---|---|
| Width | 0 to 639 px | 640 to 1023 px | 1024 px and up (content max 1200; wide from 1440) |
| Navigation | Bottom tab bar | Rail 76 px | Sidebar 264 px |
| Gutters | 16 px | 24 px | 32 px |
| Card grid | 2 columns, gap 16 | 3 columns, gap 20 | 4 columns, gap 24 |
| Overlays | Bottom sheet | Centred modal | Centred modal, popovers |
| Touch targets | 44 px minimum | same | same |

Bottom tab bar (phones)
- Five slots: Home, Games, Store, Profile, More. Compete, Ranking and Settings live in the More sheet (a glass sheet with three rows).
- Height 64 px plus the device safe area (`env(safe-area-inset-bottom)`), glass, rounded 24 px on top.
- Icon 22 px in a 52 x 28 pill; the active tab gets a cyan 12% pill, cyan 300 label, and lifts 1 px. Labels 11 px, always visible.
- Hidden while a game is open, so game boards keep the full screen. The existing back trail and swipe-back are not touched: the bar only calls the same tab-change function the sidebar uses today.
- An optional red dot marks a tab with news.

## 6. Motion

Durations: instant 90 ms (press), fast 140 ms (hover, focus), base 220 ms (tabs, switches), slow 360 ms (modal, sheet), page 480 ms (page change, hero).

Curves
- standard `cubic-bezier(.2, 0, 0, 1)`: most movement
- out `cubic-bezier(0, 0, .2, 1)`: things entering
- in `cubic-bezier(.4, 0, 1, 1)`: things leaving
- spring `cubic-bezier(.34, 1.3, .64, 1)`: small pops only (modal, tab icon, switch knob)

Performance rules: animate only `transform` and `opacity` (plus colour on small elements). No animated blur, no animated box-shadow on lists, one infinite animation at most per screen section (live dot, skeleton).
Reduced motion: honoured from the system setting and from the app's own switch (class `reduce-motion`); all durations drop to 0 and infinite animations stop.

## 7. What exists after Phase 1, and what does not

- New files only, plus one small change in `src/main.tsx`: when the address ends in `#design-system`, a separately loaded page shows the design system; otherwise the app starts exactly as before.
- Not changed: `styles.css`, `features.css`, every page, every game, Supabase, authentication, wallet, purchases, scoring.
- The Google Fonts link in `styles.css` is untouched (Phase 2 will remove Cinzel and add the new families to the real app). The preview page loads Space Grotesk, DM Sans and IBM Plex Sans Arabic by itself.
- Icons in the preview are the ones the app already uses from `lucide-react`.

## 8. Phase 1.1: visual identity refinement

Everything in this section lives in `src/design/` and `docs/`. No application page, game, Supabase object, authentication, wallet or purchase code was touched.

### 8.1 Brand
- No new logo was drawn. The approved wordmark `public/brand/cortex-wordmark.png` (line-brain "O") is the logo. The brain symbol is a crop of that same file (`.cx-mark`), used in the rail, small spaces and the app tile (`.cx-tile`).
- Clear space is half the wordmark height on all sides. Minimum size: wordmark 88 px wide, symbol 16 px wide.
- Never recolour, outline, add glow or stretch. Use only on navy surfaces and glass bars, never on cyan, turquoise or violet fills.
- The warm end of the logo gradient (peach, amber) belongs to the logo only. It is not a UI colour.
- The file is raster. A vector (SVG) master is recommended before large-format use.
- The old generic sparkle mark was removed.

### 8.2 Elevation
Five levels, always told by four cues together: lighter surface, brighter top edge, lighter border, deeper shadow.
- L0 page, L1 cards and rows, L2 raised (hover, selected), L3 popovers and sheets (adds cool cyan ambient light), L4 modals (adds violet ambient light and a violet ring).
- Cards use a lit border (brighter at the top, fading down). `--cx-rim` is a one-pixel top highlight for hero, featured, rare and result surfaces only.
- Classes: `.cx-elev-0` to `.cx-elev-4`, `.cx-lit`, `.cx-brackets`, `.cx-sheen`.

### 8.3 Reward metals (new tokens, need approval)
`--cx-gold-300/400/500/600`, `--cx-silver-400`, `--cx-bronze-400`.
- Gold: Legendary rarity, new-best moments and rank 1 only.
- Silver and bronze: rank 2 and rank 3 number discs only.
- Gold is never used for buttons, links, general highlights or the normal UI.

### 8.4 Rarity, reward and achievement
- Four tiers as style only: Common (neutral), Rare (cyan), Epic (violet), Legendary (gold). Classes `.cx-r--*`, `.cx-rarity`, `.cx-rarity-card`.
- No real product has been given a tier. Assigning tiers to Mythos, Pantheon or Frames is a product decision for later.
- Reward moment (`.cx-reward`): hexagon medal, slow rotating halo, amount. Achievement row (`.cx-ach`, `--new`, `--locked`). The halo and gold appear only for real rewards.

### 8.5 Cover flow (`CoverFlow.tsx`, `.cx-flow`)
- Continuous 3D carousel: centre item forward, neighbours rotated about 48 degrees and pushed back, perspective 900 px.
- Input: pointer drag (8 px threshold, snap on release), tap a side item to bring it forward, tap the centre to open, arrow buttons, Left and Right keys (they follow the screen direction in Arabic), Home and End, Enter or Space to open.
- States: default, active ring, hover lift, focus ring, loading skeletons, compact size, locked item (lock and disabled action with a reason).
- Vertical page scroll is not blocked. Reduced motion: no glide.
- Examples in the preview use real app data: Home featured games, Games categories (the app's real tags), Mythos, Pantheon and Frames.

### 8.6 New components
- Avatar with frame (`.cx-avatar`): sizes xs to xl, frame, online dot, ring, cut-out, skeleton. The frame image fills the box and the avatar is drawn at `hole x size`. Measured openings: etheric .47, emotional .49, mental .45, astral .32, etheric template .45, celestial .42, ketheric .39, golden .47, rainbow .47, white .44, indigo .46, pranic .44.
- Ranking row (`.cx-rank`): position, avatar, name, score, change; own row is highlighted.
- Section header (`.cx-sh`) and shelf headers (`.cx-shelf --mythos / --pantheon / --frames`): Mythos violet haze, Pantheon turquoise haze, Frames cyan haze. The three groups are the ones the app already has.
- In-game HUD (`.cx-hud`, `.cx-lives`, `.cx-timer`): timer turns amber under 30 percent and red under 10 percent. It frames a game only. Board colours, rules and scoring are not part of it.
- Result screen (`.cx-result`): win, new best (gold, halo) and time up (calm, no glow or gold).

### 8.7 Glow rules
Glow is allowed only on: primary action focus, selected cover-flow item, rare to legendary rewards, L3 and L4 ambient light, live indicators. Not on body text, lists, ordinary cards or disabled elements.

### 8.8 Composed mockups
Home, Games and Store screens in the preview are static demonstrations built from the components. They are not the real pages and are not connected to the app.

### 8.9 Documentation fixes
Contrast table rebuilt as responsive tiles showing real backgrounds, swatches have visible edges, the duplicated CORTEX header was removed, and the page now says plainly that it is under review.

### 8.10 Checks and what is not verified
- Contrast audit: `node scripts/contrast-audit.cjs` (109 pairs, includes the new gaming pairs and a white-text guard over both stylesheets).
- Smoke test of the real app: 62 of 62 in English and Arabic at 390 px.
- Preview gate: no hash opens the app, `#design-system` opens the showcase.
- NOT verified by a person: Arabic and RTL on a real device, language switching, the More sheet, the modal, tap, hover and focus states, Safari, and low-end phone performance. See `docs/phase-1-1-verification-checklist.md`. The real `vite build` runs only on Vercel.

## 9. The system in the live app (Phase 2, final)

### 9.1 Where things live
- `src/design/tokens.css`: every colour, font, space, radius, shadow and duration as a `--cx-*` variable. Nothing else holds a raw colour except the few brand gradients and game board colours.
- `src/design/components.css`, `gaming.css`: the `.cx-*` classes (buttons, cards, segmented controls, badges, sheets, switches, stats, cover flow, medals, loading).
- `src/shell/`: the app frame (sidebar on desktop, rail on tablet, bottom tab bar on phones, top bar, the More sheet).
- `src/pages/`: Home, Games, Compete, Ranking, Store, Profile (each with its own `*.css`, `*Text.ts` for the four languages).
- `src/games/surround.css`: the frame around every game (header, how-to line, status pieces, buttons, result panel). It never touches a board.
- `src/features/`: settings, sign-in, legal pages, wallet, referral, account and data helpers.
- `src/cssOrder.ts`: the load order of the stylesheets (see 9.5).

### 9.2 Layout by screen size
- Phone (under 640 px): bottom tab bar (Home, Games, Store, Profile, More), single column.
- Tablet (640 to 1023 px): navigation rail, two columns where it helps.
- Desktop (1024 px and up): sidebar with all seven pages.
- All spacing uses logical properties, so Arabic needs no second stylesheet. The Arabic UI sets `dir="rtl"` on the page frame and on every game.

### 9.3 Page and component rules
- Every page starts with the same heading block and uses `.cx-card` surfaces on the navy background. Primary actions use the brand gradient, secondary actions the outlined style. Gold is only for rewards, new bests and rank.
- States every list or card must have: normal, hover (pointer devices only), focus ring, pressed, disabled, loading (skeleton or `Loading` ring) and empty (a short sentence, never invented data).
- Numbers shown to the player always come from the player's own save or from the server. No placeholder statistics, rewards or activity.
- Dialogs and sheets: `role="dialog"`, `aria-modal`, focus moves inside, Escape closes, focus returns to the control that opened them.

### 9.4 Motion and effects
- Animate `transform` and `opacity` only. One infinite animation per screen section at most. Honour both the system setting and the app's own Reduce motion switch (`html.reduce-motion` and the media query both stop all animation).
- Glow only where section 8.7 allows it.

### 9.5 Stylesheet order (important)
Where two rules have the same strength the one loaded last wins, and the approved design depends on the current order. `src/cssOrder.ts` lists it and is imported first in `main.tsx`; `styles.css` stays last. When adding a stylesheet, import it in `cssOrder.ts` and check the screenshots.

### 9.6 Code splitting
Games, Settings and the legal text load on demand; games are also fetched in the background when the app is idle (`preloadGames` in `src/games/index.ts`). Anything shown on the first screen must stay out of the lazy parts. A new lazy part needs a `Suspense` with the `Loading` ring.

### 9.7 Accessibility rules
- Text contrast 4.5:1 and non-text 3:1 (`scripts/contrast-audit.cjs`, 161 pairs).
- Every control has a name, every image an `alt`, every Tab stop a visible ring, tap targets at least 24 px (44 px for the main controls), `html lang` follows the language (`scripts/a11y.cjs`).

### 9.8 How to check a change
Build without the Supabase variables, serve it, then run, in this order: `scripts/smoke.cjs`, `home-games.cjs`, `market.cjs`, `account.cjs`, `tablet-nav.cjs`, `games-surround.cjs`, `a11y.cjs`, `contrast-audit.cjs`. For visual changes take `visual-snapshot.cjs` of the old and new build and compare them with `visual-compare.py`.

### 9.9 Not part of the visual system on purpose
Game boards and puzzles keep their own colours and shapes. Rarity and tier tokens are style only: no product has been given a tier.
