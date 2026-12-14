// CORTEX smoke test: every page, every game, English and Arabic, on a phone-sized screen.
//
// Usage:  node scripts/smoke.cjs [url]        (default http://localhost:4173)
// Needs:  Playwright with Chromium installed (npm i -g playwright && npx playwright install chromium)
// Run it against `npm run dev` or `npm run preview` started WITHOUT the Supabase variables,
// so the app opens without the sign-in gate and nothing touches the live database.
// Exit code 0 = all checks passed, 1 = at least one failed.

const { chromium } = require('playwright')
const URL_ = process.argv[2] || 'http://localhost:4173'

const GAMES = ['Connect Logic', 'Odd One Out', 'Pattern Master', 'Memory Flash', 'Matchstick', 'Water Pour',
  'Riddle Lab', 'Mini Sudoku', 'Cube Fold', 'Drop Four', 'Dots & Boxes', 'Memory Duel']
const CATEGORIES = ['LOGIC', 'MEMORY', 'VISUAL', 'PATTERN', 'SPATIAL', 'VERSUS']
const PAGES = ['Home', 'Games', 'Compete', 'Ranking', 'Store', 'Profile', 'Settings']

let failed = 0
const results = []
const check = (lang, name, ok, detail = '') => {
  results.push({ lang, name, ok, detail })
  if (!ok) failed++
  console.log(`${ok ? 'PASS' : 'FAIL'}  [${lang}] ${name}${detail ? '  ' + detail : ''}`)
}

async function open(browser, lang) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })
  const page = await ctx.newPage()
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', m => { if (m.type() === 'error' && !/fonts\.|Failed to load resource|favicon/.test(m.text())) errors.push(m.text()) })
  await page.route(/fonts\.(googleapis|gstatic)/, r => r.abort())
  // skip the first-time cube tutorial so Cube Fold opens straight on the game
  await page.addInitScript(() => { try { localStorage.setItem('cortex-cube-tut-v1', '1') } catch { /* ignore */ } })
  await page.goto(URL_, { waitUntil: 'load' })
  await page.waitForSelector('.pg-game', { timeout: 15000 })
  if (lang !== 'EN') await page.selectOption('.language-select', lang)
  await page.waitForTimeout(250)
  return { ctx, page, errors }
}

// A phone page must never scroll sideways.
const noSideScroll = page => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)
const goTab = async (page, id) => {
  // phones: the bottom tab bar has Home, Games, Store, Profile; Compete, Ranking and Settings are rows in the More sheet
  const main = ['Home', 'Games', 'Store', 'Profile'], more = ['Compete', 'Ranking', 'Settings']
  if (main.includes(id)) await page.locator('.app-tabbar .cx-tab').nth(main.indexOf(id)).click({ timeout: 5000 })
  else { await page.click('.app-tabbar button[aria-haspopup]'); await page.locator('.app-sheet .cx-sheet__row').nth(more.indexOf(id)).click({ timeout: 5000 }) }
  await page.waitForTimeout(250)
}

;(async () => {
  const browser = await chromium.launch({ args: ['--no-sandbox'] })
  for (const lang of ['EN', 'AR']) {
    // ---- pages ----
    let { ctx, page, errors } = await open(browser, lang)
    const rtl = await page.evaluate(() => !!document.querySelector('.app-shell.rtl'))
    check(lang, 'layout direction', rtl === (lang === 'AR'), rtl ? 'rtl' : 'ltr')
    check(lang, 'sidebar has 7 pages', (await page.locator('.app-side .cx-nav-item').count()) === 7)
    check(lang, 'phone tab bar shows 5 tabs', (await page.locator('.app-tabbar .cx-tab').count()) === 5 && await page.locator('.app-tabbar').isVisible())
    check(lang, 'sidebar and rail are hidden on a phone', !(await page.locator('.app-side').isVisible()) && !(await page.locator('.app-rail').isVisible()))
    await page.click('.app-tabbar button[aria-haspopup]')
    check(lang, 'More sheet opens with 3 pages', (await page.locator('.app-sheet .cx-sheet__row').count()) === 3 && await page.locator('.app-sheet').isVisible())
    await page.keyboard.press('Escape'); await page.waitForTimeout(150)
    check(lang, 'More sheet closes with Escape', !(await page.locator('.app-sheet').isVisible()))
    check(lang, 'Home shows 12 game cards', (await page.locator('.pg-game').count()) === 12, String(await page.locator('.pg-game').count()))
    check(lang, 'Home shows 2 daily challenges', (await page.locator('.pg-daily').count()) === 2)
    check(lang, 'Home shows the Featured cover flow', (await page.locator('.cx-flow').count()) === 1 && (await page.locator('.cx-flow__item').count()) >= 3)
    check(lang, 'Home shows 6 categories', (await page.locator('.pg-cat').count()) === 6)
    check(lang, 'Home shows the daily goal and 4 streak bonuses', (await page.locator('.pg-goal .cx-ring').count()) === 1 && (await page.locator('.pg-mark').count()) === 4)
    check(lang, 'Home has no sideways scroll', await noSideScroll(page))
    // the Featured cover flow opens a game
    await page.click('.cx-flow__caption [data-flow-play]')
    check(lang, 'Featured cover flow Play opens a game', await page.waitForSelector('.mg', { timeout: 6000 }).then(() => true).catch(() => false))
    await ctx.close(); ;({ ctx, page, errors } = await open(browser, lang))
    // a category tile on Home opens Games already filtered
    await page.click('.pg-cat >> nth=0'); await page.waitForTimeout(300)
    check(lang, 'Home category opens Games filtered (Logic: 5 games)', (await page.locator('.pg-game').count()) === 5 && (await page.locator('.pg-cat-title').count()) === 1)

    await goTab(page, 'Games')
    await page.click('.pg-chips [data-filter="ALL"]')
    const gcount = await page.locator('.pg-game').count()
    check(lang, 'Games shows all 12 games', gcount === 12, String(gcount))
    const cats = await page.locator('.pg-cat-title').evaluateAll(els => els.map(e => e.getAttribute('data-cat')))
    check(lang, 'Games shows all 6 categories', CATEGORIES.every(c => cats.includes(c)), cats.join(','))
    check(lang, 'Games shows the category cover flow', (await page.locator('.cx-flow').count()) === 1 && (await page.locator('.cx-flow__item').count()) === 6)
    check(lang, 'Cube Fold is listed on Games', (await page.locator('.pg-game:has-text("Cube Fold")').count()) === 1)
    await page.click('.pg-chips [data-filter="VERSUS"]')
    check(lang, 'Games filter: Versus shows 3 games', (await page.locator('.pg-game').count()) === 3)
    await page.click('.pg-chips [data-filter="ALL"]')
    await page.fill('.pg-search input', 'cube')
    check(lang, 'Games search: "cube" finds Cube Fold only', (await page.locator('.pg-game').count()) === 1 && (await page.locator('.pg-game:has-text("Cube Fold")').count()) === 1)
    await page.fill('.pg-search input', 'zzzz')
    check(lang, 'Games search with no match shows the empty state', (await page.locator('.cx-empty').count()) === 1 && (await page.locator('.pg-game').count()) === 0)
    await page.click('.cx-empty button')
    check(lang, 'Clear search brings all 12 games back', (await page.locator('.pg-game').count()) === 12)
    // favourite star: on, shows under Favourites, off again
    await page.locator('.pg-tile .fav-star').first().click()
    check(lang, 'Favourite star turns on', (await page.locator('.pg-tile .fav-star').first().getAttribute('aria-pressed')) === 'true')
    await page.click('.pg-chips [data-filter="FAV"]')
    check(lang, 'Favourites filter shows the starred game', (await page.locator('.pg-game').count()) === 1)
    await page.locator('.pg-tile .fav-star').first().click(); await page.waitForTimeout(100)
    check(lang, 'Un-starring leaves the Favourites empty state', (await page.locator('.cx-empty').count()) === 1)
    await page.click('.cx-empty button')
    check(lang, 'Games has no sideways scroll', await noSideScroll(page))

    await goTab(page, 'Compete')
    check(lang, 'Compete shows 2 daily challenge cards', (await page.locator('.pg-challenge').count()) === 2)
    check(lang, 'Compete has a UTC reset countdown', (await page.locator('.pg-reset [role="timer"], .pg-reset[role="timer"]').count()) === 1)
    check(lang, 'Compete shows 4 ranking shortcuts', (await page.locator('.pg-rkgo__item').count()) === 4)
    check(lang, 'Compete has no sideways scroll', await noSideScroll(page))
    await page.click('.pg-rkgo__item[data-board="allOnline"]'); await page.waitForTimeout(250)
    check(lang, 'Ranking shortcut opens the matching tab', (await page.locator('.pg-rk [data-tab="allOnline"][aria-selected="true"], [data-tab="allOnline"][aria-selected="true"]').count()) === 1)

    await goTab(page, 'Ranking')
    check(lang, 'Ranking shows 4 tabs', (await page.locator('.cx-segmented__item[role="tab"]').count()) === 4)
    check(lang, 'Ranking invents no players when signed out', (await page.locator('.pg-rest .cx-rank, .pg-podium li').count()) <= 1)
    check(lang, 'Ranking never shows the old demo names', !/Nadia|Karim|Lucas/.test(await page.locator('.main-area').innerText()))
    await page.click('.cx-segmented__item[data-tab="allSolo"]'); await page.waitForTimeout(150)
    check(lang, 'Ranking tab switches', (await page.locator('[data-tab="allSolo"][aria-selected="true"]').count()) === 1)
    check(lang, 'Ranking has no sideways scroll', await noSideScroll(page))

    await goTab(page, 'Store')
    check(lang, 'Store shows 3 shelves', (await page.locator('.pg-shelf').count()) === 3, String(await page.locator('.pg-shelf').count()))
    check(lang, 'Store shows 3 cover flows', (await page.locator('.pg-shelf .cx-flow').count()) === 3)
    check(lang, 'Store has the Your look card', (await page.locator('.pg-look').count()) === 1)
    check(lang, 'Store has no sideways scroll', await noSideScroll(page))
    await page.click('[data-col="aura"]'); await page.waitForTimeout(200)
    check(lang, 'Store collection chip filters to one shelf', (await page.locator('.pg-shelf').count()) === 1)
    await page.click('[data-col="all"]'); await page.waitForTimeout(150)
    await page.click('[data-owned-only]'); await page.waitForTimeout(200)
    check(lang, 'Owned filter on a new account shows the empty state', (await page.locator('.cx-empty').count()) >= 1 || (await page.locator('.pg-shelf').count()) === 0)
    await page.click('[data-owned-only]'); await page.waitForTimeout(150)
    await page.locator('.pg-shelf').first().locator('[data-store-act="buy"]').first().click(); await page.waitForTimeout(250)
    check(lang, 'Buy opens the purchase sheet', (await page.locator('[role="dialog"].pg-sheet').count()) === 1)
    await page.keyboard.press('Escape'); await page.waitForTimeout(200)
    check(lang, 'Escape closes the purchase sheet', (await page.locator('[role="dialog"].pg-sheet').count()) === 0)
    check(lang, 'Closing the sheet buys nothing', (await page.locator('.pg-look').innerText()).includes('0'))

    await goTab(page, 'Profile')
    check(lang, 'Profile opens', (await page.locator('.main-area').count()) > 0)
    check(lang, 'Profile shows hero, 7 real numbers and milestones', (await page.locator('.pa-hero').count()) === 1 && (await page.locator('[data-stat]').count()) === 7 && (await page.locator('[data-ms]').count()) === 8)
    check(lang, 'Profile tabs switch', await (async () => { await page.click('[data-ptab="wallet"]'); const a = await page.locator('[data-ptab="wallet"]').getAttribute('aria-selected'); await page.click('[data-ptab="activity"]'); return a === 'true' })())
    check(lang, 'Profile has no sideways scroll', await noSideScroll(page))

    await goTab(page, 'Settings')
    await page.waitForSelector('.cx-segmented__item[role="tab"]', { timeout: 5000 }).catch(() => {}) // Settings loads on demand
    check(lang, 'Settings shows 4 tabs', (await page.locator('.cx-segmented__item[role="tab"]').count()) === 4)
    check(lang, 'Settings has no sideways scroll', await noSideScroll(page))
    check(lang, 'no script errors on pages', errors.length === 0, errors.slice(0, 2).join(' | '))
    await ctx.close()

    // ---- every game opens (fresh page each time, so one failure cannot hide another) ----
    for (const name of GAMES) {
      ;({ ctx, page, errors } = await open(browser, lang))
      await goTab(page, 'Games')
      await page.click(`.pg-game:has-text("${name}")`)
      const opened = await page.waitForSelector('.mg', { timeout: 6000 }).then(() => true).catch(() => false)
      await page.waitForTimeout(300)
      const fits = opened && await noSideScroll(page)
      const noBar = (await page.locator('.app-tabbar').count()) === 0
      check(lang, `game opens: ${name}`, opened && fits && noBar && errors.length === 0, !opened ? 'did not open' : !fits ? 'sideways scroll' : !noBar ? 'tab bar still visible in game' : errors[0] || '')
      await ctx.close()
    }
  }
  await browser.close()
  const total = results.length
  console.log(`\n${total - failed}/${total} checks passed`)
  process.exit(failed ? 1 : 0)
})()
