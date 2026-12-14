// CORTEX milestone 4 test: Profile, Settings and Legal pages in all four languages at four widths.
// Usage: node scripts/account.cjs [url]   (run against a build made WITHOUT the Supabase variables; nothing touches the live database)
// Seeds a local save, so the numbers on the Profile page can be compared with the data itself.
const { chromium } = require('playwright')
const URL_ = process.argv[2] || 'http://localhost:4173/'
const SAVE = { coins: 5420, xp: 3180, played: 41, best: { connect: 60, 'odd-one-out': 820, 'memory-flash': 1900 }, owned: ['z-aries', 'z-leo', 'g-anubis', 'f-golden'], avatar: 'g-anubis', frame: 'f-golden', daily: { date: '', score: 0 }, days: 9, lastDay: new Date().toISOString().slice(0, 10), streak: 4, bestStreak: 8, favs: [], time: {} }
const LANGS = ['EN', 'FR', 'ES', 'AR'], WIDTHS = [[360, 740], [390, 844], [768, 1024], [1280, 900]]
let failed = 0
const check = (tag, name, ok, d = '') => { if (!ok) failed++; console.log(`${ok ? 'PASS' : 'FAIL'}  [${tag}] ${name}${d ? '  ' + d : ''}`) }
const nav = w => (w >= 1024 ? '.app-side' : w >= 640 ? '.app-rail' : '.app-tabbar')
async function goProfile(p, w) { await p.locator(`${nav(w)} .cx-nav-item, ${nav(w)} .cx-tab`).nth(w >= 1024 ? 5 : 3).click(); await p.waitForSelector('.pa-profile') }
async function goSettings(p, w) { if (w >= 1024) await p.locator(`${nav(w)} .cx-nav-item`).nth(6).click(); else { await p.locator(`${nav(w)} button[aria-haspopup]`).click(); await p.waitForTimeout(250); await p.locator('.app-sheet .cx-sheet__row').nth(2).click() } await p.waitForSelector('.pa-settings') }
const side = p => p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
const outside = p => p.evaluate(() => { const bad = []; const vw = document.documentElement.clientWidth; document.querySelectorAll('.pa-profile *, .pa-settings *, .pa-legal *').forEach(e => { const r = e.getBoundingClientRect(); if (r.width && (r.right > vw + 1 || r.left < -1) && !e.closest('.pa-seg') && !e.closest('.wk') && getComputedStyle(e).position !== 'fixed') bad.push(e.className || e.tagName) }); return bad.slice(0, 3).join(',') })
;(async () => {
  const b = await chromium.launch()
  for (const lang of LANGS) for (const [w, h] of WIDTHS) {
    const tag = `${lang} ${w}`
    const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: w < 700 })
    await ctx.addInitScript(([s]) => { if (!localStorage.getItem('cortex-save-v1')) { localStorage.setItem('cortex-save-v1', JSON.stringify(s)); localStorage.setItem('cortex-info-v1', JSON.stringify({ name: 'Mustapha', aka: 'Pharaoh Mus', bio: 'Thinker', phone: '', birth: '', region: 'MA' })) } }, [SAVE])
    const p = await ctx.newPage(); const errs = []
    p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/fonts\.|Failed to load resource|favicon/.test(m.text())) errs.push(m.text()) })
    await p.goto(URL_); await p.waitForSelector('.app-shell'); if (lang !== 'EN') await p.selectOption('.language-select', lang); await p.waitForTimeout(300)
    // Profile: real numbers
    await goProfile(p, w); await p.waitForTimeout(300)
    const stats = await p.evaluate(() => Object.fromEntries([...document.querySelectorAll('[data-stat]')].map(e => [e.dataset.stat, e.textContent.replace(/[^0-9]/g, '')])))
    const vals = Object.values(stats).join(',')
    check(tag, 'Profile numbers come from the save', stats.brain === '3180' && stats.played === '41' && stats.best === '2780' && stats.days === '9' && stats.streak === '4', vals)
    check(tag, 'Profile dir', (await p.locator('.pa-profile').getAttribute('dir')) === (lang === 'AR' ? 'rtl' : 'ltr'))
    const ms = await p.evaluate(() => [...document.querySelectorAll('[data-ms]')].map(e => e.dataset.ms + ':' + e.dataset.done))
    check(tag, 'Milestones are derived (3 and 7 days reached, 14 and 30 not)', ms.length === 8 && ms.includes('st3:yes') && ms.includes('st7:yes') && ms.includes('st14:no') && ms.includes('st30:no'), ms.join(' '))
    check(tag, 'Profile no sideways scroll', (await side(p)) === 0, await outside(p))
    await p.click('[data-ptab="wallet"]'); await p.waitForTimeout(200)
    check(tag, 'Wallet tab no sideways scroll', (await side(p)) === 0, await outside(p))
    // Settings: all four tabs
    await goSettings(p, w)
    check(tag, 'Settings tabs', (await p.locator('[data-stab]').count()) === 4)
    for (const t of ['account', 'security', 'prefs', 'about']) {
      await p.click(`[data-stab="${t}"]`); await p.waitForTimeout(150)
      check(tag, `Settings ${t} no sideways scroll`, (await side(p)) === 0, await outside(p))
    }
    await p.click('[data-stab="prefs"]'); const sw = await p.locator('.pa-settings [role=switch]').count()
    check(tag, 'Preferences switches', sw >= 3, 'switches=' + sw)
    const before = await p.locator('.pa-settings [role=switch]').first().getAttribute('aria-checked'); await p.locator('.pa-settings [role=switch]').first().click()
    check(tag, 'Switch still toggles', (await p.locator('.pa-settings [role=switch]').first().getAttribute('aria-checked')) !== before)
    await p.locator('.pa-settings [role=switch]').first().click()
    // Legal
    await p.click('[data-stab="about"]'); await p.click('.pa-settings a[href="#privacy"]'); await p.waitForSelector('.pa-legal')
    const secs = await p.locator('.pa-legal__sec').count(), toc = await p.locator('.pa-legal__toc button').count()
    check(tag, 'Privacy has a contents list and the same number of sections', secs >= 6 && secs === toc, `${secs}/${toc}`)
    check(tag, 'Legal dir', (await p.locator('.pa-legal').getAttribute('dir')) === (lang === 'AR' ? 'rtl' : 'ltr'))
    check(tag, 'Legal no sideways scroll', (await side(p)) === 0, await outside(p))
    await p.locator('.pa-legal__toc button').nth(2).click(); await p.waitForTimeout(250)
    check(tag, 'Contents entry moves focus to its section', await p.evaluate(() => document.activeElement.classList.contains('pa-legal__sec')))
    await p.evaluate(() => { location.hash = '#terms' }); await p.waitForTimeout(400)
    check(tag, 'Terms page opens', (await p.locator('.pa-legal[data-legal="terms"]').count()) === 1)
    check(tag, 'No page errors', errs.length === 0, errs.slice(0, 2).join(' | '))
    await ctx.close()
  }
  await b.close(); console.log(failed ? `\n${failed} FAILED` : '\nALL PASSED'); process.exit(failed ? 1 : 0)
})()
