# Phase 2: applying the CORTEX design system to the real app

Branch: `redesign/visual-revolution` only. Every milestone ends with a Vercel Preview and waits for approval before the next one starts. Nothing goes to `main` or production without explicit approval.

## What is never touched
Game mechanics and scoring, authentication, Supabase (schemas, functions, data), wallet, purchases, server-side validation, real data (no mock data in the app), existing features. Phase 2 changes how things look and how navigation is laid out, not what they do.

## How it is built (to keep risk low)
- The design-system CSS (`tokens.css`, `components.css`, later `gaming.css`) is loaded by the app. All its names start with `cx-`, so nothing collides with the old stylesheets.
- The shell and each page are moved over one milestone at a time. A page keeps its old look until its own milestone, so every Preview is a working app.
- Page code (data, handlers, effects) stays as it is. Only markup and class names change, and only inside the page being restyled.
- Old CSS rules are removed only when nothing uses them any more (final milestone).
- Game boards keep their own colours and rules. Only the frame around them changes (milestone 5).

## Milestones

| # | Name | Contents | Pages touched |
|---|---|---|---|
| 1 | App shell | Fonts, base surface, desktop sidebar, tablet rail, phone tab bar, More sheet, top bar, toast. EN, FR, ES, AR and RTL. | Navigation and top bar only; page content unchanged |
| 2 | Home and Games | Hero, stats, daily card, Featured games cover flow, category cover flow, game cards and sections with the new components. Favourite star kept. | Home, Games |
| 3 | Store, Compete, Ranking | Store collections (Mythos, Pantheon, Frames) with cover flow and shelf headers, product cards, item sheet; Compete cards; Ranking rows with avatars and rank discs. | Store, Compete, Ranking |
| 4 | Profile, Settings, access | Profile header, score branch, wallet, favourites; Settings tabs and controls; sign-in screen and legal pages. Cinzel removed from the UI. | Profile, Settings, Auth gate, Legal |
| 5 | In-game surroundings | Game page frame, game bars, timer and lives, result and reward screens, game overlays. Boards untouched. All 12 games re-tested. | The 12 game pages (frame only) |
| 6 | Polish and clean-up | Full RTL and tablet pass, accessibility pass, dead CSS removed, performance check, release notes. | All |

## Each milestone is closed with
Contrast audit, app smoke test (every page and every game, EN and AR), preview-gate test, screenshots at 390, 768 and 1280 px in EN and AR (and FR where text is long), a list of changed files, known issues, a local commit, then a request to push for a Preview. After the Preview is built: commit and deployment check, production unchanged, and the report.

## Decisions to confirm (not blocking milestone 1)
1. `viewport-fit=cover` in `index.html` would let the tab bar and top bar use the iPhone safe areas properly. It changes how the installed app is laid out on iPhone, so it needs a real-device check. Not changed yet.
2. The score share image still draws with Cinzel (it is a canvas, so it needs the font loaded). The font stays loaded until the share card is redesigned in milestone 4.
3. Rarity tiers and gold/silver/bronze are style only. Giving real products a tier needs a product decision.

## Milestone 2 notes (Home and Games)
What is on the pages, and where each number comes from. Nothing is invented.

| Element | Source |
|---|---|
| Brain score and "this week" gain | `save.xp` and `readActivity().weekXp` (this device) |
| Mind coins | `save.coins` |
| Day streak and the four streak bonuses (3, 7, 14, 30 days) | `liveStreak(save)` and `STREAK_BONUS` |
| Daily goal ring | `readActivity().games` and `DAILY_GOAL` |
| Daily challenges (solo and online) | `todaySolo()` and `todayOnline()`; best score today from `save.daily` |
| Featured games cover flow | Today's two challenges first, then favourites, then the rest (8 at most) |
| "Best" on a card, "Not played yet" | `save.best[id]` |
| "Online" badge | `ONLINE_GAMES` (the three games that have online play) |
| Category counts | Count of `META` entries per tag |

Not shown on purpose: player counts, live activity, difficulty levels and per-game rewards, because the app has no such data today. A difficulty or reward label would need a product decision first.

New files: `src/pages/` (HomePage, GamesView, GameTile, pageText, gamesNav, pages.css). Changed: `src/App.tsx` (the old Home markup and the `HG` heading table are replaced by the two page components). `GamesPage` in `Sections.tsx` is no longer used by the app and is removed in milestone 6 with the other dead code.
