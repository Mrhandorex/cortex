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

## Milestone 3 notes (Store, Compete and Ranking)
What is on the pages, and where each number comes from. Nothing is invented.

| Element | Source |
|---|---|
| Store items, names, prices, owned and equipped state | `ZODIAC_AVATARS`, `GOD_AVATARS`, `FRAMES`, `avatarName`, `save.owned`, `save.avatar`, `save.frame` (unchanged data) |
| Collections Mythos, Pantheon, Aura | Existing groups only (zodiac avatars, gods, frames). No new categories. |
| "Items owned x / 36", per-collection progress | Count of `save.owned` against the three lists |
| Buying and equipping | `choose` copied unchanged from the old Store page: same price check, same `cloud.choose`, same local path |
| Daily challenges | `todaySolo()` and `todayOnline()`; "best today" from `save.daily` |
| Reset countdown | Time to UTC midnight, computed on the device |
| Ranking rows, podium, "your position" | `cloud.board`, `cloud.boardOnline`, `cloud.boardGlobal` rows as returned (`is_me` marks the player's own row) |

Not shown on purpose: rarity labels (the app has no rarity data), player counts, "live" or "online now" status, rewards, difficulty, fake leaderboard players.

Changes worth knowing:
- The old Ranking page filled the list with invented demo players while loading or when signed out. The new page does not: it shows a skeleton while loading, and when signed out it shows only the player's own score on this device.
- The static pulsing "LIVE" badge on Compete in the sidebar and the More sheet is now a static "DAILY" label. There was no real live data behind it.
- The Compete rankings shortcuts open the Ranking page on the matching tab (`rankNav.ts`).
- Cover flow arrows no longer paint above the phone tab bar (`.cx-flow` is its own stacking context). This also fixes the same overlap on Home and Games.
- The purchase sheet is new for the Store (`StoreSheet`). `ItemSheet.tsx` is untouched because the wallet in Profile still uses it (milestone 4).
- The old `StorePage`, `CompetePage`, `RankingPage` stay in `Sections.tsx`, unused, until milestone 6.

New files: `src/pages/` (StoreView, CompeteView, RankingView, marketText, rankNav, market.css). Changed: `src/App.tsx`, `src/shell/AppNav.tsx`, `src/shell/shellText.ts`, `src/design/gaming.css` (one line), `scripts/` (smoke, contrast audit, tablet-nav, new `market.cjs`).

Checks: smoke 124/124, market 124/124, home-games 88/88, tablet-nav all pass, contrast 127/127, gate test OK. Real `tsc -b` and `vite build` run on Vercel only (no package installs here).

## Milestone 4 notes (Profile, Settings, sign-in and Legal)

Approach: a reskin. Every handler, setting and sign-in call is the code that was there; markup changed only where the new look needed it, and the old `st-*`, `wk*`, `auth-*` classes are restyled by `src/pages/account.css` under `.pa` (and `.pa-gate`, `.pa-legal`).

Real data on the Profile page (nothing invented):

| Shown | Source |
|---|---|
| Photo, equipped frame | `Avatar` with `save.avatar` / `save.frame`; upload is the old Profile upload (cloud photo when signed in, local photo otherwise) |
| Name, bio, region/flag | `readInfo(cloud)` (aka, else the player name); region only if the player saved one |
| "Member since" | `cloud.createdAt`; hidden when signed out |
| "Wearing" | Names of the equipped avatar and frame, or "Nothing equipped yet" |
| Seven numbers | `save.xp`, `save.played`, sum of `save.best`, `save.coins`, `liveStreak(save)`, best streak, `save.days` |
| Milestones (8 rows) | Streak lengths that really pay a bonus (`STREAK_BONUS` 3, 7, 14, 30 days, with the real bonus), owned/total in Mythos, Pantheon and Aura, games with a best score out of 12 |

The milestones are derived from the player's own save. They are not a new achievement system: no new names, rewards, or rarity labels, and nothing is stored. Existing Activity center and Wallet sections keep their markup and logic.

What changed per page:
- Profile: new `ProfileView` (hero, numbers, milestones, then the existing Activity/Wallet tabs and Share score). The old `ProfilePage` stays in `Sections.tsx`, unused, until milestone 6.
- Settings: segmented tab bar, cards in the CORTEX look, new switch (`cx-switch`, still `role="switch"`), buttons use `cx-btn`. All four tabs, all handlers (name, e-mail, password, username, sessions, export, delete) untouched.
- Sign-in: `AuthGate` markup only (logo, card, segmented Sign in / Sign up, inputs, buttons). Providers, `signIn`, `signInPassword`, `signInOAuth` and the Apple button are unchanged.
- Legal: same text. New reading layout (about 66 characters per line), contents list that jumps to a section, numbered sections, RTL.
- Item sheet (wallet) and share-card dialog: design-system bottom sheets above the navigation. `ItemSheet` moves focus into the sheet, closes on Escape and returns focus to the item. The effect now runs once and reads `onClose` through a ref.
- Cinzel is gone from the app (Google Fonts link, two CSS rules, share-card font stack and preload). The share card now uses Space Grotesk and IBM Plex Sans Arabic; its text is still gold.

Not touched: Supabase, `cloud.tsx`, SQL, wallet and purchase code, game code and scoring.

Checks: `scripts/account.cjs` (new, 288 checks: four languages x four widths, real numbers, RTL, no sideways scroll on Profile/Wallet/Settings/Legal, switches, contents list, Terms), smoke 128/128, market 124/124, home-games 88/88, tablet-nav all pass, contrast 140/140 (13 new pairs, `account.css` added to the white guard), sign-in harness (tabs, inputs, Google call, e-mail call, Terms/Privacy view) OK. Real `tsc -b` and `vite build` run on Vercel only (no network here).

Known limitations: fonts could not be loaded here, so heading screenshots use a fallback face; `viewport-fit=cover` is still unchecked on a real iPhone; the Apple button's official script is blocked in this sandbox (the fallback glyph shows in local screenshots); `SidebarAuth` only shows its Sign out button because the gate hides the sign-in window; the Coins figure uses the shared `CoinAmount` format (5,420 shows as 5.42), as everywhere else in the app.

## Milestone 5 notes (In-game experience and surroundings)

What changed (look only, one shared layer so all 12 games follow):
- `src/games/surround.css` (new, tokens only, every rule starts with `.mg`). It never touches board or puzzle classes (`cl-*`, `oo-*`, `mf-tile/board`, `pm-*`, `mx-*`, `wp-tube/board`, `sd-*`, `db-*`, `md-*`, `c4-*`, `cn-net/opts/cube`).
- Header (`Shell` in `shared.tsx`): icon Back button with text on tablet and desktop, game title in the heading font, "Level 3 · Score 120" shown as small chips (the same string, split at " · "), favourite star. Back arrow flips in Arabic.
- How-to line: calmer text with a cyan accent on the start side.
- Buttons around the board (Hint, Reset, Start, Next, Again, Back): CORTEX secondary and primary (brand gradient) styles, disabled state.
- Status pieces: lives (rose pill), Memory Flash dots, Matchstick moves, Water Pour meta, Connect Logic and Odd One Out and Riddle Lab progress bars, Riddle Lab level map states.
- Pre-game panels that already exist: the Versus menu (mode, difficulty, opponents, Start), Cube Fold how-to steps, Memory Flash and Water Pour Start, Riddle Lab map. Online search / wait / no-opponent screens only get the new buttons.
- Result panels (`End`, Versus `Result`, `OnlineEnd`): one card with a title, the score, the reward and the actions. Only real values are shown (the score, `floor(score / 10)` coins from the existing `End`, the existing Versus reward and "friendly match" text). No new numbers, ranks or statistics.
- Markup edits are class names and the header structure only. The `End` effect that calls `onComplete`, the coin formula, `scoreFor`, `outcomeOf` and every game component are unchanged.

Not changed: game boards, puzzles, rules, difficulty, scoring, rewards, coins, purchases, wallet, Supabase, authentication, SQL.

Checks: `scripts/games-surround.cjs` (new, 192 openings: 12 games x 4 languages x 4 widths; header Back + title, direction, no sideways scroll, no script errors, Back leaves the game, and on phones the page is not taller than before the redesign, measured per language in `games-surround.baseline.json`), contrast 161 pairs (12 new, `games/surround.css` added to the white guard), smoke 128/128, market 124/124, home-games 88/88, tablet-nav all pass, account 288/288.

Known limitations: the app has no pause menu, exit confirmation or restart dialog today (Back leaves at once, a versus Back returns to the menu, online has Resign), so none were redesigned or added; adding them would change behaviour and is left for a decision. There is no timer urgency colour because it would need changes inside the game components. Fonts could not be loaded in the sandbox, so heading screenshots use a fallback face. Arabic coin text keeps the existing string.

## Milestone 6 notes (Final polish and cleanup)

Look and behaviour: nothing changed on any page. A pixel comparison of 102 screenshots (EN and AR, 390 / 768 / 1280 px: every page, the Settings tabs, the legal pages and four games) between the build before this milestone and the final build shows the only differences are the ones listed under "Polish" below (and the minute counter on Compete).

Performance
- Each of the 12 games, the Settings page and the legal text now load on demand (`React.lazy`). A new `Loading` ring (`src/shell/Loading.tsx`, `.cx-loading`) shows for a moment if the code is not there yet. Once the app is idle (and, with the service worker, once it is in charge) the games are fetched in the background one after the other, so a game still opens at once and is kept for offline play.
- `src/features/legalMeta.ts` (new) holds the small shared pieces of the legal pages (`asLang`, `LEGAL_LINKS`, `CONTACT_EMAIL`, `LEGAL_UPDATED`). The long privacy and terms text stays in `Legal.tsx`, which is now loaded on demand. Every page imports the helpers from `legalMeta`.
- `src/cssOrder.ts` (new, imported first in `main.tsx`) writes down the order in which the stylesheets load. The approved design was built with that order; code splitting could have changed it, so it is now fixed on purpose. A script check shows the order is identical to the one before.
- Game styles (`games.css`, `surround.css`) stay in the main stylesheet, so a game is never unstyled while its code loads.
- Measured here with esbuild (minified, without the Supabase library which cannot be installed in the sandbox): the first script went from 642 kB to 336 kB. The real Vite numbers are in the Vercel build log of the milestone 6 Preview.
- Unused style rules removed: 141 from `styles.css` (the first prototype's dashboard) and 110 from `features.css` (old Settings, Store, Compete, Ranking and carousel styles), plus two unused animations. A rule was removed only when none of its class names appears anywhere in the code. `styles.css` went from 18.9 kB to 6.6 kB and `features.css` from 28.5 kB to 17.2 kB. The screenshot comparison shows no visible change. `games.css` (game boards) and the design-system files `components.css` and `gaming.css` were not touched.

Removed code (confirmed unused: no import, no reference, also none in the tests)
- `GamesPage`, `CompeteView`'s old twin `CompetePage`, `RankingPage`, `StorePage`, `ProfilePage` and their helpers from `features/Sections.tsx` (replaced in milestones 2 to 4, not reachable). They also contained made-up player names for a demo ranking, which are gone with them.
- `features/StoreCarousel.tsx` (replaced by the design-system cover flow).
- Kept on purpose: exported helpers that are unused but belong to game logic, purchases or accounts (for example `priceOf`, `NameCard`), because they are not visual code.

Polish
- The page language (`html lang`) now follows the language switch (it stayed `en` before).
- The logo button in the phone header is a 44 px tap target (it was 22 px high) and the Privacy and Terms links in the desktop sidebar are at least 24 px high.
- `.cx-sr` (screen-reader-only text) and `.cx-loading` were added to `components.css`.

Checks added
- `scripts/a11y.cjs` (252 checks): language attribute, a name on every control and an `alt` on every image, a visible focus ring at every Tab stop, the More sheet as a dialog (focus in, Escape closes, focus returns), tap targets, on every page in EN, FR, ES and AR at 390 and 1280 px.
- `scripts/visual-snapshot.cjs` and `scripts/visual-compare.py`: screenshots of every page and four games, and a pixel comparison of two builds.
- `scripts/smoke.cjs` waits for Settings to load.

Known limitations
- Two game boards have unnamed buttons for screen readers (Odd One Out cells and Pattern Master options, which are drawings). Naming them means changing the game components, which is outside the rules of this project.
- No pause, exit-confirmation or restart dialogs exist in the games (see milestone 5).
- Real `tsc -b` and `vite build` run only on Vercel. In the sandbox the types were checked by comparing the compiler's messages with those of the previous commit: no new message that points at the code.
- Fonts could not be loaded in the sandbox, so local screenshots use a fallback face for headings.
- The Preview is behind Vercel sign-in. `viewport-fit=cover` and Safari behaviour still need a look on a real iPhone.
