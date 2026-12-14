# Smoke test

A quick check that nothing broke. Run it before every push to the `redesign/visual-revolution` branch.

## Automatic part

1. Start the app **without** the Supabase variables, so it opens without the sign-in gate and never touches the live database:

   ```bash
   npm run build && npm run preview
   ```

2. In another terminal (needs Playwright with Chromium):

   ```bash
   node scripts/smoke.cjs http://localhost:4173
   ```

It runs on a 390 px phone screen, once in English and once in Arabic, and checks:

- the sidebar has 7 pages, and the layout direction is left-to-right in English and right-to-left in Arabic;
- Home and Games each show all 12 games, and Games shows all 6 categories (including Cube Fold);
- Compete, Ranking, Store, Profile and Settings open, with their 2 cards, 4 tabs, 3 shelves and 4 tabs;
- no page scrolls sideways;
- each of the 12 games opens without a script error.

## Manual part (on a real iPhone, after each phase)

The automatic test cannot see iOS Safari. After each phase, on the preview link:

1. Sign in, then open Home, Games, Store, Profile and Settings.
2. Swipe right to go back from a game and from a page.
3. Buy or equip one item and check the profile picture changes.
4. Play one round of one game and check the score appears in Ranking.
5. Switch to Arabic and repeat steps 1 and 2.


## All the checks (milestone 6)

Run each with `node scripts/<name>.cjs http://localhost:4173` against the same build (they need Playwright with Chromium):

| Script | What it checks |
| --- | --- |
| `smoke.cjs` | 128 checks: pages, categories, 12 games open, directions, no sideways scroll, EN and AR at 390 px |
| `home-games.cjs` | 88 checks: Home and Games in four languages and four widths |
| `market.cjs` | 124 checks: Store, Compete and Ranking |
| `account.cjs` | 288 checks: Profile, Settings and legal pages, with the real numbers |
| `tablet-nav.cjs` | navigation rail and More panel on tablets |
| `games-surround.cjs` | 12 games x 4 languages x 4 widths: header, direction, no sideways scroll, no taller than before on phones, Back |
| `a11y.cjs` | 252 checks: language attribute, names, focus rings, dialog, tap targets |
| `contrast-audit.cjs` | 161 colour pairs against their contrast target, and a guard against hard-coded white |
| `visual-snapshot.cjs` + `visual-compare.py` | screenshots of two builds compared pixel by pixel |
