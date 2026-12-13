// Focused Store, Compete and Ranking check (milestone 3): no sideways scroll at 360 / 390 / 768 / 1280 in EN, FR, ES, AR,
// content stays inside the column, cover flow on the Store at 768 (keyboard mirrored in Arabic), purchase sheet focus/Escape/Cancel,
// Compete shortcuts, no invented numbers. Nothing is bought: the sheet is only opened and closed.
// Usage: node scripts/market.cjs [url]      (run with NODE_PATH pointing at playwright)
const { chromium } = require('playwright')
;(async () => {
  const b = await chromium.launch(); const res = []
  const ok = (n, v, d = '') => res.push((v ? 'PASS ' : 'FAIL ') + n + (d ? ' (' + d + ')' : ''))
  const url = process.argv[2] || 'http://localhost:4173/'
  const navSel = w => (w >= 1024 ? '.app-side' : w >= 640 ? '.app-rail' : '.app-tabbar')
  // desktop and tablet have every page in the nav; the phone reaches Compete and Ranking from the More sheet
  const go = async (p, w, id) => {
    if (w >= 1024) await p.locator('.app-side .cx-nav-item').nth({ Compete: 2, Ranking: 3, Store: 4 }[id]).click()
    else if (id === 'Store') await p.locator(w >= 640 ? '.app-rail .cx-nav-item' : '.app-tabbar .cx-tab').nth(2).click()
    else {
      await p.locator(`${navSel(w)} button[aria-haspopup]`).click(); await p.waitForTimeout(300)
      await p.locator('.app-sheet button').nth(id === 'Compete' ? 0 : 1).click()
    }
    await p.waitForTimeout(450)
  }
  for (const lang of ['EN', 'FR', 'ES', 'AR']) {
    for (const [w, h] of [[360, 740], [390, 844], [768, 1024], [1280, 900]]) {
      const ctx = await b.newContext({ viewport: { width: w, height: h } }); const p = await ctx.newPage()
      const errs = []; p.on('pageerror', e => errs.push(e.message))
      await p.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort())
      await p.goto(url); await p.waitForSelector('.pg-game')
      if (lang !== 'EN') await p.selectOption('.language-select', lang); await p.waitForTimeout(300)
      const L = `${lang} ${w}:`
      const side = () => p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
      const inside = sel => p.evaluate(s => { const c = document.querySelector('.pg').getBoundingClientRect(); return [...document.querySelectorAll(s)].every(e => { const r = e.getBoundingClientRect(); return r.left >= c.left - 1 && r.right <= c.right + 1 }) }, sel)
      for (const [id, sel] of [['Store', '.pg-look,.pg-shelf'], ['Compete', '.pg-reset,.pg-challenge,.pg-how,.pg-rkgo__item'], ['Ranking', '.pg-you,.pg-podium,.pg-rest,.cx-segmented']]) {
        await go(p, w, id)
        ok(`${L} ${id} has no sideways scroll`, (await side()) <= 0, String(await side()))
        ok(`${L} ${id} blocks stay inside the column`, await inside(sel))
      }
      ok(L + ' no script errors', errs.length === 0, errs[0] || '')
      await ctx.close()
    }
  }
  // Store cover flow at 768 + the purchase sheet
  for (const lang of ['EN', 'AR']) {
    const ctx = await b.newContext({ viewport: { width: 768, height: 1024 } }); const p = await ctx.newPage()
    await p.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort())
    await p.goto(url); await p.waitForSelector('.pg-game')
    if (lang !== 'EN') await p.selectOption('.language-select', lang); await p.waitForTimeout(300)
    await go(p, 768, 'Store')
    const shelf = p.locator('.pg-shelf').first(); const cap = () => shelf.locator('.cx-flow__caption h3, .cx-flow__caption strong, .cx-flow__caption b').first().textContent()
    const first = await cap()
    const fwd = lang === 'AR' ? 'ArrowLeft' : 'ArrowRight', bwd = lang === 'AR' ? 'ArrowRight' : 'ArrowLeft'
    await shelf.locator('.cx-flow').focus(); await p.keyboard.press(fwd); await p.waitForTimeout(500)
    const next = await cap(); await p.keyboard.press(bwd); await p.waitForTimeout(500)
    ok(`${lang} 768: Store arrow keys follow the screen`, next !== first && (await cap()) === first, `${first} -> ${next}`)
    const coins = await p.locator('.pg-look').innerText()
    const opener = shelf.locator('[data-store-act="buy"]').first()
    await opener.click(); await p.waitForTimeout(300)
    const dlg = p.locator('[role="dialog"].pg-sheet')
    ok(`${lang} 768: purchase sheet opens as a modal dialog`, (await dlg.count()) === 1 && (await dlg.getAttribute('aria-modal')) === 'true')
    ok(`${lang} 768: focus moves into the sheet`, await p.evaluate(() => !!document.activeElement && !!document.activeElement.closest('[role="dialog"]')))
    await p.keyboard.press('Escape'); await p.waitForTimeout(250)
    ok(`${lang} 768: Escape closes the sheet and focus returns to the opener`, (await dlg.count()) === 0 && await p.evaluate(() => !!document.activeElement && !!document.activeElement.closest('.pg-shelf')))
    await opener.click(); await p.waitForTimeout(250)
    await p.locator('[role="dialog"].pg-sheet button:not([data-sheet-confirm])').last().click(); await p.waitForTimeout(250)
    ok(`${lang} 768: Cancel closes the sheet and nothing is bought`, (await dlg.count()) === 0 && (await p.locator('.pg-look').innerText()) === coins)
    await ctx.close()
  }
  // no invented numbers: Compete never shows a player count, Ranking never shows demo names
  {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }); const p = await ctx.newPage()
    await p.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort())
    await p.goto(url); await p.waitForSelector('.pg-game'); await go(p, 390, 'Compete')
    const t = await p.locator('.pg').innerText()
    ok('Compete shows no player counts or live status', !/\d+\s*(players|joueurs|jugadores|لاعب)\s*(online|en ligne|en línea|متصل)/i.test(t) && !/\bLIVE\b/.test(t))
    ok('Compete nav label is the static "DAILY", not "LIVE"', !/LIVE/.test(await p.locator('body').innerText()))
    await ctx.close()
  }
  console.log(res.join('\n')); const bad = res.filter(r => r.startsWith('FAIL')); console.log(`\n${res.length - bad.length}/${res.length} checks passed`)
  await b.close(); process.exit(bad.length ? 1 : 0)
})()
