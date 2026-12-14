// CORTEX milestone 6: screenshots of every page (and three games) in two languages at three widths, with animations switched off,
// so two builds can be compared pixel by pixel. Used to prove that removing unused style rules changed nothing.
// Usage: node scripts/visual-snapshot.cjs <url> <out-dir>      then:   python3 scripts/visual-compare.py <dir-a> <dir-b>
// Run against a build made WITHOUT the Supabase variables. It seeds a local save, so nothing touches the live database.
const { chromium } = require('playwright'), fs = require('fs')
const URL_ = process.argv[2] || 'http://localhost:4173/', OUT = process.argv[3] || '/tmp/vs'
fs.mkdirSync(OUT, { recursive: true })
const SAVE = { coins: 5420, xp: 3180, played: 41, best: { connect: 60, 'odd-one-out': 820, 'memory-flash': 1900 }, owned: ['z-aries', 'z-leo', 'g-anubis', 'f-golden'], avatar: 'g-anubis', frame: 'f-golden', daily: { date: '', score: 0 }, days: 9, lastDay: new Date().toISOString().slice(0, 10), streak: 4, bestStreak: 8, favs: ['connect'], time: { connect: 1260 } }
const nav = w => (w >= 1024 ? '.app-side' : w >= 640 ? '.app-rail' : '.app-tabbar')
const STILL = '.pg-reset__time{visibility:hidden!important}*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}'
;(async () => {
  const b = await chromium.launch()
  for (const lang of ['EN', 'AR']) for (const [w, h] of [[390, 844], [768, 1024], [1280, 900]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: w < 700 })
    await ctx.addInitScript(([s]) => { if (!localStorage.getItem('cortex-save-v1')) { localStorage.setItem('cortex-save-v1', JSON.stringify(s)); localStorage.setItem('cortex-info-v1', JSON.stringify({ name: 'Mustapha' })) } }, [SAVE])
    const p = await ctx.newPage(); await p.route(/fonts\./, r => r.abort())
    const shot = async name => { await p.evaluate(() => window.scrollTo(0, 0)); await p.addStyleTag({ content: STILL }); await p.waitForTimeout(250); await p.screenshot({ path: `${OUT}/${lang}-${w}-${name}.png`, fullPage: true }) }
    const tab = async i => { const big = w >= 1024; const sel = big ? `${nav(w)} .cx-nav-item` : `${nav(w)} .cx-nav-item, ${nav(w)} .cx-tab`; await p.locator(sel).nth(i).click(); await p.waitForTimeout(350) }
    const more = async row => { await p.locator(`${nav(w)} button[aria-haspopup]`).click(); await p.waitForTimeout(300); await p.locator('.app-sheet .cx-sheet__row').nth(row).click(); await p.waitForTimeout(350) }
    await p.goto(URL_); await p.waitForSelector('.app-shell'); if (lang !== 'EN') await p.selectOption('.language-select', lang); await p.waitForTimeout(400)
    await shot('home')
    await tab(1); await shot('games')
    const big = w >= 1024
    if (big) { await tab(2); await shot('compete'); await tab(3); await shot('ranking'); await tab(4); await shot('store'); await tab(5); await shot('profile'); await p.click('[data-ptab="wallet"]'); await shot('wallet'); await tab(6) }
    else { await more(0); await shot('compete'); await more(1); await shot('ranking'); await tab(2); await shot('store'); await tab(3); await shot('profile'); await p.click('[data-ptab="wallet"]'); await shot('wallet'); await more(2) }
    await p.waitForSelector('.pa-settings')
    for (const t of ['account', 'security', 'prefs', 'about']) { await p.click(`[data-stab="${t}"]`); await shot('settings-' + t) }
    await p.goto(URL_ + '#privacy'); await p.waitForSelector('.pa-legal'); await shot('privacy')
    await p.goto(URL_ + '#terms'); await p.waitForTimeout(300); await shot('terms')
    await p.goto(URL_); await p.waitForSelector('.app-shell'); await tab(1)
    for (const id of ['connect', 'memory-flash', 'drop-four', 'riddle-lab']) {
      await p.locator(`.pg-game[data-game="${id}"]`).first().click(); await p.waitForSelector('.mg-bar'); await shot('game-' + id)
      await p.locator('.mg-bar [data-back]').click(); await p.waitForTimeout(300)
    }
    await ctx.close()
  }
  await b.close(); console.log('saved', fs.readdirSync(OUT).length, 'screenshots in', OUT)
})().catch(e => { console.error(e.message); process.exit(1) })
