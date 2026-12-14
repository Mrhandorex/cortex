// CORTEX milestone 5 test: the pages around every game (header, hint, status, menu) in four languages at phone, tablet and desktop widths.
// Usage: node scripts/games-surround.cjs [url] [--baseline]   (a build made WITHOUT the Supabase variables)
// Checks: the game opens, the header has a Back button and a title, no sideways scroll, no script errors,
// and on a phone the page is never taller than it was before the redesign (the board sizes are fitted to the screen height).
const { chromium } = require('playwright')
const URL_ = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : 'http://localhost:4173/'
const BASE = process.argv.includes('--baseline')
const fs = require('fs'), path = require('path')
const BASE_FILE = path.join(__dirname, 'games-surround.baseline.json')
const GAMES = ['connect', 'odd-one-out', 'pattern-master', 'memory-flash', 'matchstick', 'water-pour', 'riddle-lab', 'mini-sudoku', 'cube-net', 'drop-four', 'dots-boxes', 'memory-duel']
const LANGS = ['EN', 'FR', 'ES', 'AR'], WIDTHS = [[360, 740], [390, 844], [768, 1024], [1280, 900]]
let failed = 0
const check = (tag, name, ok, d = '') => { if (!ok) failed++; if (!ok || process.env.VERBOSE) console.log(`${ok ? 'PASS' : 'FAIL'}  [${tag}] ${name}${d ? '  ' + d : ''}`); return ok }
const base = !BASE && fs.existsSync(BASE_FILE) ? JSON.parse(fs.readFileSync(BASE_FILE, 'utf8')) : {}
const out = {}
let total = 0
;(async () => {
  const b = await chromium.launch()
  for (const lang of LANGS) for (const [w, h] of WIDTHS) {
        const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: w < 700 })
    const p = await ctx.newPage(); const errs = []
    p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/fonts\.|Failed to load resource|favicon/.test(m.text())) errs.push(m.text()) })
    await p.goto(URL_); await p.waitForSelector('.app-shell'); if (lang !== 'EN') await p.selectOption('.language-select', lang); await p.waitForTimeout(200)
    for (const id of GAMES) {
      const tag = `${lang} ${w} ${id}`; total++
      errs.length = 0
      // open from the Games page, like a player does
      const nav = w >= 1024 ? '.app-side' : w >= 640 ? '.app-rail' : '.app-tabbar'
      await p.locator(`${nav} .cx-nav-item, ${nav} .cx-tab`).nth(1).click(); await p.waitForTimeout(150)
      await p.click('.pg-chips [data-filter="ALL"]').catch(() => {})
      await p.locator(`.pg-game[data-game="${id}"]`).first().click({ timeout: 4000 }).catch(() => {})
      const opened = await p.waitForSelector('.mg', { timeout: 5000 }).then(() => true).catch(() => false)
      if (!check(tag, 'opens', opened)) continue
      await p.waitForTimeout(250)
      const m = await p.evaluate(() => {
        const bar = document.querySelector('.mg-bar'), de = document.documentElement
        return { side: de.scrollWidth - de.clientWidth, doc: de.scrollHeight, vh: window.innerHeight, back: !!document.querySelector('.mg-bar [data-back]'), title: (document.querySelector('.mg-bar h2')?.textContent || '').trim().length > 0, dir: document.querySelector('.mg')?.getAttribute('dir'), barH: bar ? Math.round(bar.getBoundingClientRect().height) : 0 }
      })
      check(tag, 'header has Back and a title', m.back && m.title)
      check(tag, 'direction', m.dir === (lang === 'AR' ? 'rtl' : 'ltr'), String(m.dir))
      check(tag, 'no sideways scroll', m.side === 0, String(m.side))
      if (w < 700) {
        out[`${lang}|${w}|${id}`] = m.doc
        const b0 = base[`${lang}|${w}|${id}`]
        if (b0 !== undefined) check(tag, 'page is not taller than before the redesign', m.doc <= b0 + 2, `${m.doc} vs ${b0}`)
      }
      check(tag, 'no script errors', errs.length === 0, errs.slice(0, 1).join(' | '))
      // Back leaves the game
      await p.click('.mg-bar [data-back]'); await p.waitForTimeout(200)
      check(tag, 'Back leaves the game', (await p.locator('.mg').count()) === 0)
    }
    await ctx.close()
  }
  await b.close()
  if (BASE) { fs.writeFileSync(BASE_FILE, JSON.stringify(out, null, 1)); console.log('baseline written for', Object.keys(out).length, 'game/width pairs') }
  console.log(failed ? `\n${failed} FAILED of ${total} game openings` : `\nALL PASSED (${total} game openings, 5 checks each)`)
  process.exit(failed ? 1 : 0)
})()
