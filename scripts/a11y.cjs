// CORTEX milestone 6: accessibility checks on every page, in four languages at a phone and a desktop width.
// Usage: node scripts/a11y.cjs [url]   (run against a build made WITHOUT the Supabase variables)
//  - the page language (html lang) follows the language switch
//  - every button, link, tab, field and image has a name (or an empty alt for decoration)
//  - walking through the page with the Tab key, every stop shows a visible focus ring
//  - the "More" sheet is a dialog: focus goes inside, Escape closes it and focus comes back
//  - no element asks for a smaller tap target than 24 px
const { chromium } = require('playwright')
const URL_ = process.argv[2] || 'http://localhost:4173/'
const SAVE = { coins: 5420, xp: 3180, played: 41, best: { connect: 60 }, owned: ['z-aries', 'g-anubis', 'f-golden'], avatar: 'g-anubis', frame: 'f-golden', daily: { date: '', score: 0 }, days: 9, lastDay: new Date().toISOString().slice(0, 10), streak: 4, bestStreak: 8, favs: [], time: {} }
let failed = 0
const check = (tag, name, ok, d = '') => { if (!ok) failed++; console.log(`${ok ? 'PASS' : 'FAIL'}  [${tag}] ${name}${d ? '  ' + d : ''}`) }
const nav = w => (w >= 1024 ? '.app-side' : w >= 640 ? '.app-rail' : '.app-tabbar')
const STILL = '*,*::before,*::after{animation:none!important;transition:none!important}'

const names = () => [...document.querySelectorAll('button, a[href], [role=tab], [role=switch], input, select, textarea, [role=button]')].filter(e => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && !e.closest('[aria-hidden=true]') && !e.disabled }).filter(e => {
  const t = (e.getAttribute('aria-label') || e.getAttribute('aria-labelledby') || e.getAttribute('title') || (e.textContent || '').trim() || (e.labels && e.labels.length ? 'x' : '') || (e.tagName === 'INPUT' && e.getAttribute('placeholder')) || (e.querySelector('img[alt]:not([alt=""])') ? 'x' : '') || (e.querySelector('svg title') ? 'x' : ''))
  return !t
}).map(e => e.tagName.toLowerCase() + '.' + String(e.className).split(' ')[0])
const imgs = () => [...document.querySelectorAll('img')].filter(i => !i.hasAttribute('alt')).map(i => i.getAttribute('src'))
const small = () => [...document.querySelectorAll('button, a[href], [role=tab], [role=switch], select, input:not([type=hidden])')].filter(e => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && !e.closest('[aria-hidden=true]') && (r.width < 24 || r.height < 24) && !(e.tagName === 'A' && getComputedStyle(e).display === 'inline') }).map(e => e.tagName.toLowerCase() + '.' + String(e.className).split(' ')[0] + ' ' + Math.round(e.getBoundingClientRect().width) + 'x' + Math.round(e.getBoundingClientRect().height))

async function tabWalk(p, max) {
  await p.evaluate(() => { document.activeElement && document.activeElement.blur(); window.scrollTo(0, 0) })
  const bad = []; let n = 0
  for (let i = 0; i < max; i++) {
    await p.keyboard.press('Tab')
    const r = await p.evaluate(() => {
      const el = document.activeElement; if (!el || el === document.body) return null
      const rr = el.getBoundingClientRect(); if (rr.width === 0 || rr.height === 0) return { skip: 1 }
      const ring = e => { const s = getComputedStyle(e); return [s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0 ? 'o:' + s.outlineColor + s.outlineWidth : '', s.boxShadow, s.borderTopColor, s.backgroundColor, s.transform, s.filter, s.color, s.textDecorationLine].join('|') }
      const all = [el, ...el.querySelectorAll('*')].slice(0, 400)   // a group (like the cover flow) may show its ring on the item inside
      const withFocus = all.map(ring); el.blur(); const without = all.map(ring); el.focus()
      return { name: el.tagName.toLowerCase() + '.' + String(el.className).split(' ')[0], same: withFocus.every((v, i) => v === without[i]), tag: el.tagName }
    })
    if (!r) break
    if (r.skip) continue
    n++; if (r.same) bad.push(r.name)
  }
  return { n, bad: [...new Set(bad)] }
}

;(async () => {
  const b = await chromium.launch()
  for (const lang of ['EN', 'FR', 'ES', 'AR']) for (const [w, h] of [[390, 844], [1280, 900]]) {
    const tag = `${lang} ${w}`
    const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: w < 700 })
    await ctx.addInitScript(([s]) => { if (!localStorage.getItem('cortex-save-v1')) { localStorage.setItem('cortex-save-v1', JSON.stringify(s)); localStorage.setItem('cortex-info-v1', JSON.stringify({ name: 'Mustapha' })) } }, [SAVE])
    const p = await ctx.newPage(); const errs = []
    p.on('pageerror', e => errs.push(e.message)); await p.route(/fonts\./, r => r.abort())
    await p.goto(URL_); await p.waitForSelector('.app-shell'); if (lang !== 'EN') await p.selectOption('.language-select', lang); await p.waitForTimeout(300)
    await p.addStyleTag({ content: STILL })
    check(tag, 'html lang follows the language', (await p.evaluate(() => document.documentElement.lang)) === lang.toLowerCase())
    const big = w >= 1024
    const tab = async i => { await p.locator(big ? `${nav(w)} .cx-nav-item` : `${nav(w)} .cx-nav-item, ${nav(w)} .cx-tab`).nth(i).click(); await p.waitForTimeout(350) }
    const more = async row => { await p.locator(`${nav(w)} button[aria-haspopup]`).click(); await p.waitForTimeout(300); await p.locator('.app-sheet .cx-sheet__row').nth(row).click(); await p.waitForTimeout(350) }
    const pages = big ? [['Home', () => {}], ['Games', () => tab(1)], ['Compete', () => tab(2)], ['Ranking', () => tab(3)], ['Store', () => tab(4)], ['Profile', () => tab(5)], ['Settings', () => tab(6)]]
      : [['Home', () => tab(0)], ['Games', () => tab(1)], ['Compete', () => more(0)], ['Ranking', () => more(1)], ['Store', () => tab(2)], ['Profile', () => tab(3)], ['Settings', () => more(2)]]
    for (const [name, go] of pages) {
      await go(); await p.waitForTimeout(300)
      const nm = await p.evaluate(names), im = await p.evaluate(imgs), sm = await p.evaluate(small)
      check(tag, `${name}: every control has a name`, nm.length === 0, nm.slice(0, 6).join(', '))
      check(tag, `${name}: every image has an alt attribute`, im.length === 0, im.slice(0, 4).join(', '))
      check(tag, `${name}: tap targets at least 24 px`, sm.length === 0, sm.slice(0, 6).join(', '))
      const tw = await tabWalk(p, 40)
      check(tag, `${name}: every Tab stop shows a focus ring (${tw.n} stops)`, tw.bad.length === 0 && tw.n > 3, tw.bad.slice(0, 8).join(', '))
    }
    // dialog: the More sheet (phones and tablets)
    if (!big) {
      await p.goto(URL_); await p.waitForSelector('.app-shell'); if (lang !== 'EN') await p.selectOption('.language-select', lang)
      await p.locator(`${nav(w)} button[aria-haspopup]`).focus(); await p.keyboard.press('Enter'); await p.waitForTimeout(300)
      const d = await p.evaluate(() => { const s = document.querySelector('.app-sheet'); return s ? { role: s.getAttribute('role'), modal: s.getAttribute('aria-modal'), inside: s.contains(document.activeElement) } : null })
      check(tag, 'More sheet is a dialog and takes the focus', !!d && d.role === 'dialog' && d.inside, JSON.stringify(d))
      await p.keyboard.press('Escape'); await p.waitForTimeout(300)
      check(tag, 'Escape closes the More sheet', (await p.locator('.app-sheet[role=dialog]').count()) === 0)
      check(tag, 'Focus returns to the More button', await p.evaluate(sel => document.activeElement && document.activeElement.matches(sel), `${nav(w)} button[aria-haspopup]`))
    }
    check(tag, 'no script errors', errs.length === 0, errs[0] || '')
    await ctx.close()
  }
  await b.close(); console.log(failed ? `\n${failed} FAILED` : '\nALL PASSED'); process.exit(failed ? 1 : 0)
})().catch(e => { console.error(e); process.exit(1) })
