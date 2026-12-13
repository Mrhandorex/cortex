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
