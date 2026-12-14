// Focused Home and Games check (milestone 2): no sideways scroll at 360 / 390 / 768 / 1280 in EN, FR, ES, AR,
// cover flow behaviour at 768 (keyboard, mirrored in Arabic, tap centre opens the game), game tiles stay inside their column.
// Usage: node scripts/home-games.cjs [url]      (run with NODE_PATH pointing at playwright)
const { chromium } = require('playwright')
;(async () => {
  const b = await chromium.launch(); const res = []
  const ok = (n, v, d = '') => res.push((v ? 'PASS ' : 'FAIL ') + n + (d ? ' (' + d + ')' : ''))
  const url = process.argv[2] || 'http://localhost:4173/'
  const nav = w => (w >= 1024 ? '.app-side' : w >= 640 ? '.app-rail' : '.app-tabbar')
  for (const lang of ['EN', 'FR', 'ES', 'AR']) {
    for (const [w, h] of [[360, 740], [390, 844], [768, 1024], [1280, 900]]) {
      const ctx = await b.newContext({ viewport: { width: w, height: h } }); const p = await ctx.newPage()
      const errs = []; p.on('pageerror', e => errs.push(e.message))
      await p.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort())
      await p.goto(url); await p.waitForSelector('.pg-game')
      if (lang !== 'EN') await p.selectOption('.language-select', lang); await p.waitForTimeout(300)
      const L = `${lang} ${w}:`
      const side = () => p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
      ok(L + ' Home has no sideways scroll', (await side()) <= 0, String(await side()))
      // every tile and category card sits inside the content column
      const inside = await p.evaluate(() => { const c = document.querySelector('.pg').getBoundingClientRect(); return [...document.querySelectorAll('.pg-game,.pg-cat,.pg-daily')].every(e => { const r = e.getBoundingClientRect(); return r.left >= c.left - 1 && r.right <= c.right + 1 }) })
      ok(L + ' Home cards stay inside the column', inside)
      await p.locator(`${nav(w)} .cx-nav-item, ${nav(w)} .cx-tab`).nth(1).click(); await p.waitForTimeout(400)
      ok(L + ' Games has no sideways scroll', (await side()) <= 0, String(await side()))
      const inside2 = await p.evaluate(() => { const c = document.querySelector('.pg').getBoundingClientRect(); return [...document.querySelectorAll('.pg-game')].every(e => { const r = e.getBoundingClientRect(); return r.left >= c.left - 1 && r.right <= c.right + 1 }) })
      ok(L + ' Games tiles stay inside the column', inside2)
      ok(L + ' no script errors', errs.length === 0, errs[0] || '')
      await ctx.close()
    }
  }
  // cover flow at 768: keyboard moves the centre, Arabic mirrors, tapping the centre card opens the game
  for (const lang of ['EN', 'AR']) {
    const ctx = await b.newContext({ viewport: { width: 768, height: 1024 } }); const p = await ctx.newPage()
    await p.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort())
    await p.goto(url); await p.waitForSelector('.pg-game')
    if (lang !== 'EN') await p.selectOption('.language-select', lang); await p.waitForTimeout(300)
    const flow = p.locator('.cx-flow'); const cap = () => p.locator('.cx-flow__caption h3').first().textContent()
    const first = await cap()
    // the next card is on the right in LTR and on the left in Arabic, and the keys follow the screen
    const fwd = lang === 'AR' ? 'ArrowLeft' : 'ArrowRight', bwd = lang === 'AR' ? 'ArrowRight' : 'ArrowLeft'
    await flow.focus(); await p.keyboard.press(fwd); await p.waitForTimeout(500)
    const afterRight = await cap()
    await p.keyboard.press(bwd); await p.waitForTimeout(500)
    const back = await cap()
    ok(`${lang} 768: arrow keys move the cover flow by what is on screen`, afterRight !== first && back === first, `${first} -> ${afterRight} -> ${back}`)
    await p.keyboard.press('End'); await p.waitForTimeout(500)
    const last = await cap(); await p.keyboard.press('Home'); await p.waitForTimeout(500)
    ok(`${lang} 768: End and Home jump to the last and first card`, last !== first && (await cap()) === first, `${last}`)
    const lbl = await p.locator('.cx-flow__caption').first().textContent()
    ok(`${lang} 768: caption names the centre game and has a Play button`, !!first && (await p.locator('.cx-flow__caption [data-flow-play]').count()) === 1, lbl.slice(0, 40))
    await p.keyboard.press('Enter')
    ok(`${lang} 768: Enter on the centre card opens the game`, await p.waitForSelector('.mg', { timeout: 6000 }).then(() => true).catch(() => false))
    await ctx.close()
  }
  console.log(res.join('\n')); const bad = res.filter(r => r.startsWith('FAIL')).length
  console.log(`\n${res.length - bad}/${res.length} checks passed`); await b.close(); process.exit(bad ? 1 : 0)
})()
