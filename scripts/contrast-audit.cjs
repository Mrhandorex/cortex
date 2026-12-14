// WCAG contrast audit for the CORTEX design system.
// Reads the colours from src/design/tokens.css (single source of truth), composites any
// transparent background over the surface it sits on, and checks every text/background pair
// the components use. Exit code 1 if a pair is below its target.
//   node scripts/contrast-audit.cjs            (table of every pair)
//   node scripts/contrast-audit.cjs --json     (machine readable)
const fs = require('fs'), path = require('path')
const css = fs.readFileSync(path.join(__dirname, '../src/design/tokens.css'), 'utf8')
const V = {}
for (const m of css.matchAll(/--cx-([a-z0-9-]+):\s*(#[0-9A-Fa-f]{6}|rgba?\([^)]*\))/g)) V[m[1]] = m[2]

const parse = c => {
  if (c[0] === '#') { const n = parseInt(c.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255, 1] }
  const p = c.match(/[\d.]+/g).map(Number); return [p[0], p[1], p[2], p[3] ?? 1]
}
const over = (fg, bg) => { const [r, g, b, a] = parse(fg), B = parse(bg); return [0, 1, 2].map(i => fg === bg ? B[i] : r * 0 + [r, g, b][i] * a + B[i] * (1 - a)) }
const lum = rgb => { const c = rgb.map(v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4) }); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2] }
const solid = (c, under) => { const p = parse(c); if (p[3] === 1) return p.slice(0, 3); const u = parse(under); return [0, 1, 2].map(i => p[i] * p[3] + u[i] * (1 - p[3])) }
const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05) }
const col = n => { if (n.startsWith('#') || n.startsWith('rgb')) return n; if (!V[n]) throw new Error('unknown token ' + n); return V[n] }

// Surfaces a background can sit on
const SURF = { 'bg-deep': 'navy-950', 'bg-mid': 'navy-900', 'surface-1': 'navy-850', 'surface-2': 'navy-800', 'surface-3': 'navy-700' }
const NEUTRAL_BG = 'rgba(143,170,235,.12)', GLASS = 'rgba(11,20,49,.74)'

// [label, text colour, background colour, surfaces it can sit on, target]
const T = 4.5, L = 3
const PAIRS = [
  ['Body text', 'text', 'surface', Object.keys(SURF), T],
  ['Secondary text (labels, meta)', 'text-2', 'surface', Object.keys(SURF), T],
  ['Tertiary text (captions, hints, placeholder, inactive tab)', 'text-3', 'surface', Object.keys(SURF), T],
  ['Links and active labels', 'cyan-400', 'surface', Object.keys(SURF), T],
  ['Success text', 'success', 'surface', Object.keys(SURF), T],
  ['Warning text', 'warning', 'surface', Object.keys(SURF), T],
  ['Error text', 'error', 'surface', Object.keys(SURF), T],
  ['Violet text', 'violet-400', 'surface', Object.keys(SURF), T],
  ['Glass bar: inactive tab text', 'text-3', GLASS, ['surface-3', 'bg-deep'], T],
  ['Glass bar: body text', 'text', GLASS, ['surface-3', 'bg-deep'], T],
  ['Active nav / chip / tab (cyan 300 on cyan 12%)', 'cyan-300', 'rgba(34,205,235,.12)', ['bg-mid', 'surface-1', 'surface-2'], T],
  ['Neutral badge (secondary text on neutral tint)', 'text-2', NEUTRAL_BG, ['surface-1', 'surface-2'], T],
  ['Cyan badge', 'cyan-300', 'rgba(34,205,235,.12)', ['surface-1', 'surface-2'], T],
  ['Violet badge', 'violet-400', 'rgba(130,105,255,.16)', ['surface-1', 'surface-2'], T],
  ['Success badge / toast', 'success', 'rgba(56,217,150,.12)', ['surface-1', 'surface-2'], T],
  ['Warning badge', 'warning', 'rgba(246,183,60,.12)', ['surface-1', 'surface-2'], T],
  ['Error badge / danger button', 'error', 'rgba(242,96,125,.12)', ['bg-deep', 'surface-1', 'surface-2'], T],
  ['Primary button text on cyan 500', 'navy-950', 'cyan-500', [null], T],
  ['Primary button text on turquoise 500', 'navy-950', 'turquoise-500', [null], T],
  ['Solid badge text on cyan 500', 'navy-950', 'cyan-500', [null], T],
  ['Violet button text on violet 600', '#FFFFFF', 'violet-600', [null], T],
  ['Violet button text on purple 600', '#FFFFFF', 'purple-600', [null], T],
  ['Notification count (navy on error red)', 'navy-950', 'error', [null], T],
  ['Switch knob (on) against the cyan track (graphic, 3:1)', 'navy-950', 'cyan-500', [null], L],
  ['Switch knob (on) against the turquoise track (graphic, 3:1)', 'navy-950', 'turquoise-500', [null], L],
  ['Switch knob (off) against its track (graphic, 3:1)', 'text-2', 'navy-900', [null], L],
  ['Glass badge on a cover (worst case: white art)', '#FFFFFF', 'rgba(6,10,24,.62)', ['#FFFFFF'], T],
  ['Selected segmented tab', 'text', 'navy-700', [null], T],
  ['Focus ring and cyan outline against bg (non-text, 3:1)', 'cyan-400', 'surface', Object.keys(SURF), L],
  // ---- Phase 1.1 additions ----
  ['Legendary label / reward amount (gold 300 on gold 14%)', 'gold-300', 'rgba(246,183,60,.14)', ['surface-1', 'surface-2'], T],
  ['Gold 300 text (new-best score, Legendary labels) on surfaces', 'gold-300', 'surface', Object.keys(SURF), T],
  ['Cyan 300 on surfaces (medal icon, rare label)', 'cyan-300', 'surface', Object.keys(SURF), T],
  ['Rank 1 disc: navy on gold 300', 'navy-950', 'gold-300', [null], T],
  ['Rank 1 disc: navy on gold 500', 'navy-950', 'gold-500', [null], T],
  ['Rank 2 disc: navy on light silver', 'navy-950', '#DCE5F8', [null], T],
  ['Rank 2 disc: navy on silver 400', 'navy-950', 'silver-400', [null], T],
  ['Rank 3 disc: navy on light bronze', 'navy-950', '#F2BC8C', [null], T],
  ['Rank 3 disc: navy on bronze 400', 'navy-950', 'bronze-400', [null], T],
  ['Own ranking row: sub text on cyan 16% tint', 'text-2', 'rgba(34,205,235,.16)', ['surface-1'], T],
  ['Own ranking row: name on cyan 16% tint', 'text', 'rgba(34,205,235,.16)', ['surface-1'], T],
  ['Mythos shelf: meta text on violet haze (worst corner)', 'text-2', 'rgba(130,105,255,.32)', ['surface-1'], T],
  ['Mythos shelf: kicker on violet haze (worst corner)', 'violet-400', 'rgba(130,105,255,.32)', ['surface-1'], T],
  ['Pantheon shelf: meta text on turquoise haze', 'text-2', 'rgba(45,224,192,.24)', ['surface-1'], T],
  ['Pantheon shelf: kicker on turquoise haze', 'turquoise-400', 'rgba(45,224,192,.24)', ['surface-1'], T],
  // ---- Phase 2, milestone 4 additions (Profile, Settings, sign-in, Legal) ----
  ['Legal: section number chip (cyan 300 on cyan 12% over the section card)', 'cyan-300', 'rgba(34,205,235,.12)', ['surface-1'], T],
  ['Legal and Settings: body copy (secondary text on cards)', 'text-2', 'surface', ['surface-1', 'surface-2'], T],
  ['Settings: read-only and locked input text on the input field', 'text-2', 'navy-900', [null], T],
  ['Settings: input text on the input field', 'text', 'navy-900', [null], T],
  ['Settings: input placeholder on the input field', 'text-3', 'navy-900', [null], T],
  ['Settings: sub-heading kicker (cyan 400) on cards', 'cyan-400', 'surface', ['surface-1', 'surface-2'], T],
  ['Settings: delete-account heading (error) on its card', 'error', 'surface', ['surface-1'], T],
  ['Sign-in: legal line (tertiary text) on the hero card', 'text-3', 'surface', ['surface-1', 'surface-2', 'surface-3'], T],
  ['Profile: milestone badge on the neutral tint', 'text-2', NEUTRAL_BG, ['surface-1'], T],
  ['Frames shelf: meta text on cyan haze', 'text-2', 'rgba(34,205,235,.26)', ['surface-1'], T],
  ['Frames shelf: kicker on cyan haze', 'cyan-300', 'rgba(34,205,235,.26)', ['surface-1'], T],
  ['Cover flow label over cover art (worst case: white art under the scrim)', 'text', 'rgba(6,10,24,.78)', ['#FFFFFF'], T],
  ['Cover flow small label over cover art (worst case)', 'text-2', 'rgba(6,10,24,.78)', ['#FFFFFF'], T],
  ['Lost life heart against the timer bar background (graphic, 3:1)', 'line-strong', 'navy-900', [null], L],
  ['Timer text on HUD (amber, red) is covered by the warning and error text rows on Midnight Blue', 'warning', 'navy-900', [null], T],
  ['Timer text critical (red) on Midnight Blue', 'error', 'navy-900', [null], T],
  ['Home/Games: "Not played yet" (text-3) on a game card', 'text-3', 'surface', ['surface-1'], T],
  ['Games: result count (text-3) on the page background', 'text-3', 'surface', ['bg-deep'], T],
  ['Home: streak bonus amount (warning) on cards and marks', 'warning', 'surface', ['surface-1', 'bg-mid'], T],
  ['Home: weekly gain (success) on a stat card', 'success', 'surface', ['surface-1'], T],
  ['Home: reached streak mark, number (success) on success tint', 'success', 'success-bg', ['bg-mid'], T],
  ['Home: reached streak mark, label (text-2) on success tint', 'text-2', 'success-bg', ['bg-mid'], T],
  ['Online badge on a cover (cyan-300 on dark glass, worst case white art)', 'cyan-300', 'rgba(6,10,24,.78)', ['#FFFFFF'], T],
  ['Store/Ranking: position disc number (dark text) on gold', 'navy-950', '#F6B73C', [null], T],
  ['Store/Ranking: position disc number (dark text) on gold, light end', 'navy-950', '#FFD98A', [null], T],
  ['Store/Ranking: position disc number (dark text) on silver', 'navy-950', '#B9C7E6', [null], T],
  ['Store/Ranking: position disc number (dark text) on bronze', 'navy-950', '#E7A56F', [null], T],
  ['Store: "not enough coins" warning (error on error tint over the dark glass sheet, scrim behind)', 'error', 'rgba(242,96,125,.12)', ['bg-deep', 'surface-1', 'surface-2'], T],
  ['Compete: ranking shortcut link (cyan-300) on a card', 'cyan-300', 'surface', ['surface-1'], T],
  ['Ranking: podium sub text and "pts" (text-2) on the podium card', 'text-2', 'surface', ['surface-1', 'surface-2'], T],
  // ---- Phase 2, milestone 5 additions (in-game header, status pieces, result panel) ----
  ['Games: header chip (text-2) on the neutral tint', 'text-2', NEUTRAL_BG, ['bg-deep', 'bg-mid', 'surface-1'], T],
  ['Games: primary button text on the brand gradient end (#2DE0C0)', 'navy-950', '#2DE0C0', [null], T],
  ['Games: lives pill (error) on the error tint', 'error', 'error-bg', ['bg-deep', 'bg-mid', 'surface-1'], T],
  ['Games: "+N coins" reward (gold 300) on the gold tint over the result card', 'gold-300', 'rgba(246,183,60,.14)', ['surface-1', 'surface-2'], T],
  ['Games: disabled button text (text-3) on navy 850', 'text-3', 'navy-850', [null], T],
  ['Games: how-to line (text-2) on the page', 'text-2', 'surface', ['bg-deep', 'bg-mid'], T],
  ['Games: result score label (text-2) on the result card', 'text-2', 'surface', ['surface-1', 'surface-2'], T],
  ['Games: player 1 colour (#35d6e8) on the final-score row', '#35d6e8', 'navy-900', [null], T],
  ['Games: player 2 colour (#fbbf24) on the final-score row', '#fbbf24', 'navy-900', [null], T],
  ['Games: player 3 colour (#4ade80) on the final-score row', '#4ade80', 'navy-900', [null], T],
  ['Games: player 4 colour (#c084fc) on the final-score row', '#c084fc', 'navy-900', [null], T],
  ['Games: hint accent line and selected option ring (cyan 500, non-text)', 'cyan-500', 'surface', ['bg-deep', 'bg-mid', 'surface-1'], L],
  ['Input border (non-text, 3:1)', 'line-strong', 'surface', ['bg-mid', 'surface-1'], L],
]
// Guard: hard-coded white text/fills are only allowed where a pair above covers them.
const WHITE_OK = ['.cx-btn--violet', '.cx-badge--glass', '.cx-game__fav']
// gaming.css is also linted below
const cssSrc = ['design/components.css', 'design/gaming.css', 'shell/shell.css', 'pages/pages.css', 'pages/market.css', 'pages/account.css', 'games/surround.css'].map(f => fs.readFileSync(path.join(__dirname, '../src/' + f), 'utf8')).join('\n').replace(/\/\*[\s\S]*?\*\//g, '')
const whiteLint = []
for (const m of cssSrc.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
  if (/(^|[\s;:])(#fff\b|#ffffff\b|white(?![-\w])|rgba\(255,\s*255,\s*255,\s*\.[5-9]\d*\))/i.test(m[2].replace(/box-shadow:[^;]*;?/g, '').replace(/inset[^;]*/g, '')) && !WHITE_OK.some(k => m[1].includes(k))) whiteLint.push(m[1].trim())
}
const rows = []
for (const [label, fgN, bgN, on, target] of PAIRS) {
  for (const s of on) {
    const under = s === null ? null : s.startsWith('#') ? s : col(SURF[s])
    const bgC = bgN === 'surface' ? under : col(bgN)
    const bg = under && bgN !== 'surface' ? solid(bgC, under) : solid(bgC, bgC)
    const fg = solid(col(fgN), '#000000')
    // text drawn on a transparent fill is judged against the composite
    rows.push({ label, on: s ?? '-', fg: fgN, ratio: +ratio(fg, bg).toFixed(2), target })
  }
}
const bad = rows.filter(r => r.ratio < r.target)
if (whiteLint.length) { console.log('FAIL unreviewed hard-coded white in components.css: ' + whiteLint.join(' | ')); bad.push({ ratio: 0, target: 1 }) }
if (process.argv.includes('--json')) console.log(JSON.stringify({ rows, failures: bad }, null, 1))
else {
  for (const r of rows) console.log((r.ratio >= r.target ? 'PASS ' : 'FAIL ') + String(r.ratio).padStart(5) + ':1 (need ' + r.target + ')  ' + r.label + '  [' + r.fg + ' on ' + r.on + ']')
  console.log(`\n${rows.length - bad.length}/${rows.length} pairs meet their target`)
  const min = rows.filter(r => r.target === T).reduce((a, b) => a.ratio < b.ratio ? a : b)
  console.log('lowest text ratio: ' + min.ratio + ':1  ' + min.label + ' [' + min.on + ']')
}
process.exit(bad.length ? 1 : 0)
