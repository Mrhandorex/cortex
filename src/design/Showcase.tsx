import { useEffect, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import { House, Target, Store, UserRound, Menu, Trophy, Medal, Settings as SettingsIcon, Sparkles, Zap, X, Play } from 'lucide-react'
import './tokens.css'
import './components.css'
import './gaming.css'
import './showcase.css'
import { T, GAMES, type Lang } from './data'
import { Avatar, CheckIcon, GameCard, Logo, Mark, SearchIcon, Section, StarIcon, img, ratio } from './parts'
import { AvatarBlock, BrandBlock, ElevationBlock, FlowBlock, HeadersBlock, HudBlock, RankingBlock, RarityBlock, ResultBlock } from './Gaming'
import { Mockups } from './Mockups'
import { Verification } from './Verification'

// CORTEX design system preview. Open the site with #design-system at the end of the address.
// Nothing here is used by the real pages: it only shows the proposed look so it can be approved first.

/* ---------- colour data (the hex values here mirror tokens.css) ---------- */
type Sw = { name: string; hex: string; note?: string; fg?: string }
const LIGHT = '#EDF2FF', DARK = '#060A18'
const GROUPS: { title: string; items: Sw[] }[] = [
  { title: 'Backgrounds', items: [
    { name: 'Primary background, Deep Navy', hex: '#060A18', note: '--cx-navy-950', fg: LIGHT },
    { name: 'Secondary background, Midnight Blue', hex: '#0B1431', note: '--cx-navy-900', fg: LIGHT } ] },
  { title: 'Surfaces', items: [
    { name: 'Surface 1, cards', hex: '#0F1B3C', note: '--cx-navy-850', fg: LIGHT },
    { name: 'Surface 2, raised, modals', hex: '#15244F', note: '--cx-navy-800', fg: LIGHT },
    { name: 'Surface 3, hover, popovers', hex: '#1C2F63', note: '--cx-navy-700', fg: LIGHT } ] },
  { title: 'Borders', items: [
    { name: 'Border subtle', hex: '#1E2E5C', note: '--cx-line-subtle' },
    { name: 'Border default', hex: '#2C4280', note: '--cx-line' },
    { name: 'Border strong', hex: '#4866B0', note: '--cx-line-strong' } ] },
  { title: 'Primary accent: Electric Cyan', items: [
    { name: 'Cyan 300', hex: '#8FEAFA', fg: DARK }, { name: 'Cyan 400', hex: '#5BE0F6', fg: DARK },
    { name: 'Cyan 500, primary', hex: '#22CDEB', note: '--cx-cyan-500', fg: DARK },
    { name: 'Cyan 600, pressed', hex: '#12A9C7', fg: DARK }, { name: 'Cyan 700', hex: '#0E7F99', fg: '#FFFFFF' } ] },
  { title: 'Turquoise', items: [
    { name: 'Turquoise 400', hex: '#5CEAD0', fg: DARK }, { name: 'Turquoise 500', hex: '#2DE0C0', note: '--cx-turquoise-500', fg: DARK },
    { name: 'Turquoise 600', hex: '#17B89B', fg: DARK } ] },
  { title: 'Secondary accent: Violet and Purple', items: [
    { name: 'Violet 400', hex: '#A99BFF', fg: DARK }, { name: 'Violet 500, secondary', hex: '#8269FF', note: '--cx-violet-500', fg: DARK },
    { name: 'Violet 600', hex: '#6650E6', fg: '#FFFFFF' }, { name: 'Purple 400', hex: '#C08BFF', fg: DARK },
    { name: 'Purple 500', hex: '#A25BF2', note: '--cx-purple-500', fg: DARK }, { name: 'Purple 600', hex: '#8340D6', fg: '#FFFFFF' } ] },
  { title: 'Reward metals (new): gold for Legendary and rewards only, silver and bronze for ranking places 2 and 3 only', items: [
    { name: 'Gold 300', hex: '#FFD98A', note: '--cx-gold-300', fg: DARK }, { name: 'Gold 400', hex: '#F9C95A', note: '--cx-gold-400', fg: DARK },
    { name: 'Gold 500 (= warning)', hex: '#F6B73C', note: '--cx-gold-500', fg: DARK }, { name: 'Gold 600', hex: '#D9962A', note: '--cx-gold-600', fg: DARK },
    { name: 'Silver 400', hex: '#B9C7E6', note: '--cx-silver-400', fg: DARK }, { name: 'Bronze 400', hex: '#E7A56F', note: '--cx-bronze-400', fg: DARK } ] },
  { title: 'Text', items: [
    { name: 'Text primary', hex: '#EDF2FF', note: '--cx-text', fg: DARK }, { name: 'Text secondary', hex: '#A3B3D6', note: '--cx-text-2', fg: DARK },
    { name: 'Text tertiary (captions)', hex: '#8A9BC1', note: '--cx-text-3', fg: DARK }, { name: 'Text disabled (exempt from AA)', hex: '#4C5C85', fg: '#FFFFFF' } ] },
  { title: 'Status', items: [
    { name: 'Success', hex: '#38D996', note: '--cx-success', fg: DARK }, { name: 'Warning', hex: '#F6B73C', note: '--cx-warning', fg: DARK },
    { name: 'Error', hex: '#F56F89', note: '--cx-error', fg: DARK }, { name: 'Info', hex: '#22CDEB', note: '= cyan 500', fg: DARK } ] },
]
const GRADS: [string, string, string][] = [
  ['Brand (primary buttons, progress)', 'var(--cx-grad-brand)', '#22CDEB to #2DE0C0, 135deg'],
  ['Aurora (signature, use sparingly)', 'var(--cx-grad-aurora)', '#22CDEB, #6C7CFF, #A25BF2, 120deg'],
  ['Violet (decorative glows, art backgrounds)', 'var(--cx-grad-violet)', '#8269FF to #A25BF2, 135deg, no text on it'],
  ['Violet solid (premium buttons)', 'var(--cx-grad-violet-solid)', '#6650E6 to #8340D6, 135deg, white text 5.4:1 or better'],
  ['Legendary gold (rewards only)', 'linear-gradient(135deg, #FFD98A, #F6B73C 55%, #D9962A)', '#FFD98A, #F6B73C, #D9962A. Medals, bars and the new-best score'],
  ['Surface (cards, hero)', 'var(--cx-grad-surface)', '#15244F to #0F1B3C, 180deg'],
  ['Atmosphere (page background)', 'var(--cx-grad-atmosphere)', 'violet and cyan haze on #060A18'],
]
const SURFS: [string, string][] = [['Deep Navy', '#060A18'], ['Surface 1', '#0F1B3C'], ['Surface 2', '#15244F'], ['Surface 3', '#1C2F63']]
const TEXTS: [string, string][] = [['Text primary', '#EDF2FF'], ['Text secondary', '#A3B3D6'], ['Text tertiary', '#8A9BC1'], ['Cyan 400 (links, labels)', '#5BE0F6'], ['Violet 400', '#A99BFF'], ['Gold 300 (Legendary labels)', '#FFD98A'], ['Success', '#38D996'], ['Warning', '#F6B73C'], ['Error', '#F56F89']]

const NAV: [string, string][] = [['brand', 'Brand'], ['colour', 'Colour'], ['typography', 'Type'], ['elevation', 'Depth'], ['buttons', 'Buttons'], ['cards', 'Cards'], ['game-cards', 'Game cards'], ['product-cards', 'Products'], ['navigation', 'Navigation'], ['overlays', 'Overlays'], ['inputs', 'Inputs'], ['feedback', 'Feedback'], ['states', 'States'], ['rarity', 'Rarity'], ['cover-flow', 'Cover flow'], ['avatars', 'Avatars'], ['ranking', 'Ranking'], ['headers', 'Headers'], ['hud', 'In-game bar'], ['result', 'Result'], ['screens', 'Screens'], ['effects', 'Motion'], ['responsive', 'Responsive'], ['verification', 'Checklist']]

function Swatch({ s }: { s: Sw }) {
  return (
    <div className="sc-swatch">
      <div className="sc-swatch__chip" style={{ background: s.hex, color: s.fg ?? 'transparent' }}>{s.fg ? `Aa ${ratio(s.hex, s.fg).toFixed(1)}:1` : ''}</div>
      <div className="sc-swatch__meta">
        <span className="sc-swatch__name">{s.name}</span>
        <span className="sc-swatch__hex">{s.hex}</span>
        {s.note && <span className="sc-swatch__note">{s.note}</span>}
      </div>
    </div>
  )
}

const PRODUCTS_DEMO = [
  { id: 'aries', name: 'Aries', price: 60, state: 'buy' }, { id: 'gemini', name: 'Gemini', price: 60, state: 'equipped' },
  { id: 'leo', name: 'Leo', price: 60, state: 'owned' }, { id: 'scorpio', name: 'Scorpio', price: 60, state: 'buy' },
]

export default function Showcase() {
  const [lang, setLang] = useState<Lang>('EN')
  const [seg, setSeg] = useState(0)
  const [line, setLine] = useState(0)
  const [sw1, setSw1] = useState(true)
  const [sw2, setSw2] = useState(false)
  const [chip, setChip] = useState(0)
  const [fav, setFav] = useState<string[]>(['connect'])
  const [modal, setModal] = useState(true)
  const [sheet, setSheet] = useState(false)
  const [tab, setTab] = useState<'home' | 'games' | 'store' | 'profile'>('games')
  const [selected, setSelected] = useState('gemini')
  const t = T[lang]
  const rtl = lang === 'AR'

  // fonts: loaded here only, so the real pages are untouched until the look is approved
  useEffect(() => {
    const add = (attrs: Record<string, string>) => { const l = document.createElement('link'); Object.entries(attrs).forEach(([k, v]) => l.setAttribute(k, v)); document.head.appendChild(l); return l }
    const links = [
      add({ rel: 'preconnect', href: 'https://fonts.googleapis.com' }),
      add({ rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' }),
      add({ rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=DM+Sans:wght@400;500;600;700&family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&display=swap' }),
    ]
    const before = document.title
    document.title = 'CORTEX Design System'
    return () => { links.forEach(l => l.remove()); document.title = before }
  }, [])

  // Escape closes the modal and the sheet (same as the real app will)
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') { setModal(false); setSheet(false) } }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [])

  const jump = (id: string) => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    document.getElementById(id)?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
  }

  const tabs = [
    { id: 'home' as const, label: t.home, icon: <House size={22} /> },
    { id: 'games' as const, label: t.games, icon: <Target size={22} /> },
    { id: 'store' as const, label: t.store, icon: <Store size={22} /> },
    { id: 'profile' as const, label: t.profile, icon: <UserRound size={22} /> },
  ]
  const toggleFav = (id: string) => setFav(f => f.includes(id) ? f.filter(x => x !== id) : [...f, id])
  const gp = { t, lang, rtl }

  return (
    <div className="cx sc" dir={rtl ? 'rtl' : 'ltr'} lang={rtl ? 'ar' : 'en'}>
      <div className="sc-top cx-glass">
        <Logo h={24} />
        <div className="cx-segmented" role="tablist" aria-label="language">
          {(['EN', 'AR'] as Lang[]).map(l => <button key={l} role="tab" aria-selected={lang === l} className="cx-segmented__item" onClick={() => setLang(l)}>{l === 'EN' ? 'English' : 'العربية'}</button>)}
        </div>
      </div>

      <div className="cx-container">
        <div className="sc-hero cx-lit">
          <span className="cx-overline">Phase 1.1 / visual identity refinement</span>
          <h1 className="cx-display" style={{ marginTop: 8 }}>{t.title}</h1>
          <p className="cx-body-lg">{t.sub}</p>
          <div className="sc-row" style={{ marginTop: 14 }}><span className="cx-badge cx-badge--warning">Under review: not the final design system</span><span className="cx-badge">Preview only</span></div>
        </div>
        <nav className="sc-nav" aria-label="sections" dir="ltr">{NAV.map(([id, l]) => <button key={id} type="button" className="cx-chip" onClick={() => jump(id)}>{l}</button>)}</nav>

        {/* 01 BRAND */}
        <Section n="01" id="brand" kicker="Foundations" title="Brand" lead="The approved CORTEX wordmark (the line-brain O) and the brain symbol cut from it. No new logo was drawn: this section only sets how the approved asset is used.">
          <BrandBlock />
        </Section>

        {/* 02 COLOUR */}
        <Section n="02" id="colour" kicker="Foundations" title="Colour" lead="Deep navy surfaces carry the interface. Cyan is the one action colour, turquoise supports it, violet and purple are rare highlights. Gold is new and reserved for rewards. Numbers on each swatch are its contrast against its label colour, computed live.">
          {GROUPS.map(g => (
            <div key={g.title}>
              <div className="sc-sub">{g.title}</div>
              <div className="sc-sw">{g.items.map(s => <Swatch key={s.name} s={s} />)}</div>
            </div>
          ))}
          <div className="sc-sub">Gradients</div>
          <div className="sc-2">
            {GRADS.map(([n, v, d]) => (
              <div key={n}><div className="sc-grad" style={{ background: v }} /><div style={{ marginTop: 8, fontWeight: 600, fontSize: 13.5 }}>{n}</div><div className="sc-code">{d}</div></div>
            ))}
          </div>
          <div className="sc-sub">Text on surfaces: WCAG contrast, computed live (AA needs 4.5:1)</div>
          <div className="sc-ct sc-doc">
            <div className="sc-ct__head"><span>Colour</span>{SURFS.map(([n, h]) => <span key={n}><i style={{ background: h }} />{n}</span>)}</div>
            {TEXTS.map(([n, c]) => (
              <div className="sc-ct__row" key={n}>
                <div className="sc-ct__name"><span style={{ color: c, fontWeight: 600 }}>{n}</span><code>{c}</code></div>
                <div className="sc-ct__cells">
                  {SURFS.map(([sn, sb]) => { const r = ratio(c, sb); return (
                    <span key={sn} className="sc-ct__cell" style={{ background: sb }}>
                      <b style={{ color: c }}>Aa</b>
                      <span className="cx-num" style={{ color: r >= 4.5 ? 'var(--cx-success)' : r >= 3 ? 'var(--cx-warning)' : 'var(--cx-error)' }}>{r.toFixed(1)}:1 {r >= 7 ? 'AAA' : r >= 4.5 ? 'AA' : r >= 3 ? 'large only' : 'fail'}</span>
                      <small>{sn}</small>
                    </span>) })}
                </div>
              </div>
            ))}
          </div>
        </Section>

        {/* 03 TYPOGRAPHY */}
        <Section n="03" id="typography" kicker="Foundations" title="Typography" lead="Space Grotesk for headings and numbers, DM Sans for interface text, IBM Plex Sans Arabic for Arabic letters in both roles. Arabic gets more line height, no letter spacing and no capitals.">
          {([
            ['Display', 'cx-display', 'Space Grotesk 700, 30 to 46 px fluid, line 1.05, tracking -0.02em', t.tagline],
            ['Heading 1', 'cx-h1', 'Space Grotesk 700, 26 to 34 px fluid, line 1.12', t.title],
            ['Heading 2', 'cx-h2', 'Space Grotesk 600, 21 to 26 px fluid, line 1.2', t.daily],
            ['Heading 3', 'cx-h3', 'Space Grotesk 600, 19 px, line 1.3', 'Cube Fold'],
            ['Heading 4', 'cx-h4', 'Space Grotesk 600, 16.5 px, line 1.35', t.score],
            ['Body large', 'cx-body-lg', 'DM Sans 400, 16 px, line 1.55', t.dailyTxt],
            ['Body', 'cx-body', 'DM Sans 400, 15 px, line 1.5 (Arabic 1.65)', t.sample],
            ['Small', 'cx-small', 'DM Sans 400, 13 px, text secondary', t.nameHint],
            ['Caption', 'cx-caption', 'DM Sans 400, 12 px, text tertiary', t.streak],
            ['Overline', 'cx-overline', 'Space Grotesk 600, 11 px, capitals and 0.1em in English only', t.daily],
          ] as [string, string, string, string][]).map(([n, c, d, s]) => (
            <div className="sc-spec" key={n}><div className="sc-label">{n}</div><div className={c}>{s}</div><code>{d}</code></div>
          ))}
          <div className="sc-spec"><div className="sc-label">Numbers (scores, coins, ranks)</div>
            <div className="cx-h1 cx-num">1,240,500 <span className="cx-muted" style={{ fontSize: '.6em' }}>/ 98.6%</span></div><code>Space Grotesk, tabular figures so digits never jump while counting</code></div>
        </Section>

        {/* 04 ELEVATION */}
        <Section n="04" id="elevation" kicker="Foundations" title="Elevation and depth" lead="Depth is told by four cues together, because a shadow alone does not show on dark navy.">
          <ElevationBlock />
        </Section>

        {/* 05 BUTTONS */}
        <Section n="05" id="buttons" kicker="Components" title="Buttons" lead="One primary action per screen. Minimum height 44 px. Press shrinks to 98%. Keyboard focus shows a cyan ring. Disabled buttons turn neutral instead of fading.">
          <div className="sc-sub">Variants</div>
          <div className="sc-row">
            <button className="cx-btn cx-btn--primary"><Play size={16} />{t.play}</button>
            <button className="cx-btn cx-btn--secondary">{t.cancel}</button>
            <button className="cx-btn cx-btn--ghost">{t.more}</button>
            <button className="cx-btn cx-btn--violet"><Sparkles size={16} />{t.buy}</button>
            <button className="cx-btn cx-btn--danger">{t.delete}</button>
          </div>
          <div className="sc-sub">Sizes, icon button and states</div>
          <div className="sc-row">
            <button className="cx-btn cx-btn--primary cx-btn--sm">Small 36</button>
            <button className="cx-btn cx-btn--primary">Medium 44</button>
            <button className="cx-btn cx-btn--primary cx-btn--lg">Large 52</button>
            <button className="cx-btn cx-btn--secondary cx-btn--icon" aria-label="close"><X size={18} /></button>
            <button className="cx-btn cx-btn--primary cx-btn--loading">{t.loading}</button>
            <button className="cx-btn cx-btn--primary" disabled>Disabled</button>
          </div>
          <div className="sc-sub">Full width (phones)</div>
          <div style={{ maxWidth: 360 }} className="sc-col"><button className="cx-btn cx-btn--primary cx-btn--lg cx-btn--block">{t.play}</button><button className="cx-btn cx-btn--secondary cx-btn--block">{t.cancel}</button></div>
        </Section>

        {/* 06 CARDS */}
        <Section n="06" id="cards" kicker="Components" title="Cards" lead="Four kinds: plain, interactive (lifts 2 px), featured (aurora edge) and hero. All cards now have a border lit from above.">
          <div className="sc-3">
            <div className="cx-card"><div className="cx-h4">Plain card</div><p className="cx-small" style={{ margin: '6px 0 0' }}>Surface 1, lit border, 18 px radius, soft shadow.</p></div>
            <div className="cx-card cx-card--interactive"><div className="cx-h4">Interactive</div><p className="cx-small" style={{ margin: '6px 0 0' }}>Hover or tap: lifts, border brightens.</p></div>
            <div className="cx-card cx-card--featured cx-lit"><span className="cx-badge cx-badge--live">{t.live}</span><div className="cx-h4" style={{ marginTop: 8 }}>{t.daily}</div><p className="cx-small" style={{ margin: '6px 0 0' }}>{t.dailyTxt}</p></div>
          </div>
          <div className="sc-sub">Hero card, with rim light and corner brackets</div>
          <div className="cx-card cx-card--hero cx-lit cx-brackets">
            <span className="cx-overline">{t.daily}</span>
            <h3 className="cx-h1" style={{ margin: '8px 0' }}>{t.tagline}</h3>
            <p className="cx-body" style={{ color: 'var(--cx-text-2)', margin: '0 0 16px', maxWidth: '44ch' }}>{t.dailyTxt}</p>
            <button className="cx-btn cx-btn--primary"><Play size={16} />{t.play}</button>
          </div>
        </Section>

        {/* 07 GAME CARDS */}
        <Section n="07" id="game-cards" kicker="Components" title="Game cards" lead="Cover first, then name and best score. The tag sits on the cover as glass, the favourite star at the bottom corner. Online games show a live dot.">
          <div className="sc-3 sc-3--4">{GAMES.slice(0, 4).map(g => <GameCard key={g.id} g={g} t={t} fav={fav.includes(g.id)} onFav={toggleFav} />)}</div>
        </Section>

        {/* 08 PRODUCT CARDS */}
        <Section n="08" id="product-cards" kicker="Components" title="Product cards" lead="Used by the store. Art on a violet haze, name, then price or state. The selected item gets the cyan ring.">
          <div className="sc-3 sc-3--4">
            {PRODUCTS_DEMO.map(p => (
              <button key={p.id} type="button" className={'cx-product' + (selected === p.id ? ' cx-product--selected' : '')} onClick={() => setSelected(p.id)}>
                <div className="cx-product__art"><img src={img(`avatars/${p.id}.webp`)} alt="" loading="lazy" /></div>
                <h3 className="cx-product__name">{p.name}</h3>
                {p.state === 'buy' ? <span className="cx-price"><img src={img('coins/gold.webp')} alt="" />{p.price}</span>
                  : p.state === 'equipped' ? <span className="cx-badge cx-badge--solid"><CheckIcon />{t.equipped}</span>
                  : <span className="cx-badge cx-badge--success">{t.owned}</span>}
              </button>
            ))}
          </div>
        </Section>

        {/* 09 NAVIGATION */}
        <Section n="09" id="navigation" kicker="Components" title="Navigation" lead="Phones get a glass bottom tab bar with four tabs and a More menu. Tablets get a narrow rail. Desktops get the full sidebar. All three share one list of destinations.">
          <div className="sc-2" style={{ alignItems: 'start' }}>
            <div>
              <div className="sc-sub" style={{ marginTop: 0 }}>Phone: bottom tab bar (Home, Games, Store, Profile, More)</div>
              <div className="sc-phone sc-phone--short">
                <div className="sc-phone__bar"><div className="cx-sh cx-sh--page"><div className="cx-sh__lead"><span className="cx-sh__tick" /><h3 className="cx-sh__title" style={{ fontSize: 22 }}>{tabs.find(x => x.id === tab)?.label}</h3></div></div>
                  <span className="cx-price"><img src={img('coins/gold.webp')} alt="" />1,250</span></div>
                <div className="sc-phone__body">
                  <div className="cx-card cx-card--featured"><span className="cx-badge cx-badge--live">{t.live}</span><div className="cx-h4" style={{ marginTop: 6 }}>{t.daily}</div></div>
                  <div className="cx-grid" style={{ gridTemplateColumns: 'repeat(2, minmax(0,1fr))', gap: 10 }}>
                    <GameCard g={GAMES[0]} t={t} fav={fav.includes(GAMES[0].id)} onFav={toggleFav} /><GameCard g={GAMES[2]} t={t} fav={fav.includes(GAMES[2].id)} onFav={toggleFav} />
                  </div>
                </div>
                <div className="sc-phone__fade" />
                <nav className="cx-tabbar cx-glass" aria-label="main">
                  {tabs.map(x => <button key={x.id} className="cx-tab" aria-current={tab === x.id ? 'page' : undefined} onClick={() => setTab(x.id)}><span className="cx-tab__icon">{x.icon}</span>{x.label}</button>)}
                  <button className="cx-tab" onClick={() => setSheet(true)}><span className="cx-tab__icon"><Menu size={22} /></span>{t.more}</button>
                </nav>
                {sheet && (
                  <div className="cx-scrim cx-scrim--bottom" onClick={() => setSheet(false)}>
                    <div className="cx-sheet cx-glass" onClick={e => e.stopPropagation()}>
                      <div className="cx-sheet__grab" />
                      <button className="cx-sheet__row"><Trophy size={20} />{t.compete}<span className="cx-badge cx-badge--live" style={{ marginInlineStart: 'auto' }}>{t.live}</span></button>
                      <button className="cx-sheet__row"><Medal size={20} />{t.ranking}</button>
                      <button className="cx-sheet__row"><SettingsIcon size={20} />{t.settings}</button>
                    </div>
                  </div>
                )}
              </div>
              <div className="sc-row" style={{ justifyContent: 'center', marginTop: 12 }}><button className="cx-btn cx-btn--secondary cx-btn--sm" onClick={() => setSheet(s => !s)}>{t.openSheet}</button></div>
            </div>
            <div className="sc-col">
              <div className="sc-sub" style={{ marginTop: 0 }}>Desktop: sidebar 264 px</div>
              <div className="sc-frame" style={{ minHeight: 0 }}>
                <aside className="cx-sidebar" style={{ width: '100%', borderInlineEnd: 0 }}>
                  <div className="cx-brand"><Logo h={24} /></div>
                  {[[t.home, <House size={20} />, 0], [t.games, <Target size={20} />, 1], [t.compete, <Trophy size={20} />, 0], [t.ranking, <Medal size={20} />, 0], [t.store, <Store size={20} />, 0], [t.profile, <UserRound size={20} />, 0], [t.settings, <SettingsIcon size={20} />, 0]].map(([l, ic, cur], i) => (
                    <button key={i} className="cx-nav-item" aria-current={cur ? 'page' : undefined}>{ic as ReactNode}{l as string}{i === 2 && <span className="cx-badge cx-badge--live">{t.live}</span>}</button>
                  ))}
                </aside>
              </div>
              <div className="sc-sub">Tablet: rail 76 px</div>
              <div className="sc-frame" style={{ minHeight: 0, width: 'fit-content' }}>
                <aside className="cx-rail">
                  <div style={{ padding: '2px 0 8px' }}><Mark w={26} /></div>
                  {[[t.home, <House size={22} />, 0], [t.games, <Target size={22} />, 1], [t.store, <Store size={22} />, 0], [t.profile, <UserRound size={22} />, 0], [t.more, <Menu size={22} />, 0]].map(([l, ic, cur], i) => (
                    <button key={i} className="cx-nav-item" aria-current={cur ? 'page' : undefined}>{ic as ReactNode}{l as string}</button>
                  ))}
                </aside>
              </div>
            </div>
          </div>
          <div className="sc-sub">Tabs</div>
          <div className="sc-col" style={{ alignItems: 'flex-start' }}>
            <div className="cx-segmented" role="tablist">{[t.all, t.today, t.allTime].map((l, i) => <button key={l} role="tab" aria-selected={seg === i} className="cx-segmented__item" onClick={() => setSeg(i)}>{l}</button>)}</div>
            <div className="cx-tabs-line" role="tablist" style={{ width: '100%', maxWidth: 480 }}>{[t.score, t.coins, t.streak].map((l, i) => <button key={l} role="tab" aria-selected={line === i} className="cx-tabs-line__item" onClick={() => setLine(i)}>{l}</button>)}</div>
          </div>
        </Section>

        {/* 10 OVERLAYS */}
        <Section n="10" id="overlays" kicker="Components" title="Modals, sheets and popovers" lead="Modals are for decisions, sheets for menus on phones, popovers for small lists. Only these and the navigation bars use glass. Escape closes a modal or sheet.">
          <div className="sc-2" style={{ alignItems: 'start' }}>
            <div className="sc-col">
              <div className="sc-label">Modal: level 4, spring pop-in</div>
              <div className="sc-stage sc-stage--modal">
                <div className="sc-modalbg" aria-hidden="true">{PRODUCTS_DEMO.slice(0, 3).map(p => <div key={p.id} className="cx-product" style={{ padding: 10 }}><div className="cx-product__art"><img src={img(`avatars/${p.id}.webp`)} alt="" /></div><span className="cx-product__name">{p.name}</span></div>)}</div>
                {modal && <div className="cx-scrim" onClick={() => setModal(false)}><div className="cx-modal" role="dialog" aria-modal="true" aria-label={t.buyT} onClick={e => e.stopPropagation()}>
                  <h3 className="cx-h3">{t.buyT}</h3><p className="cx-small" style={{ margin: '8px 0 0' }}>{t.buyP}</p>
                  <div className="cx-modal__actions"><button className="cx-btn cx-btn--secondary" onClick={() => setModal(false)}>{t.cancel}</button><button className="cx-btn cx-btn--violet" onClick={() => setModal(false)}>{t.confirm}</button></div>
                </div></div>}
              </div>
              <div><button className="cx-btn cx-btn--secondary cx-btn--sm" onClick={() => setModal(true)}>{t.openModal}</button></div>
            </div>
            <div className="sc-col">
              <div className="sc-label">Popover: level 3</div>
              <div className="cx-popover cx-glass"><button className="cx-popover__item"><Zap size={16} />{t.score}</button><button className="cx-popover__item"><Medal size={16} />{t.ranking}</button><button className="cx-popover__item" style={{ color: 'var(--cx-error)' }}><X size={16} />{t.delete}</button></div>
              <div className="sc-label" style={{ marginTop: 8 }}>Toast</div>
              <div className="cx-toast cx-toast--success cx-glass"><CheckIcon />{t.saved}</div>
            </div>
          </div>
        </Section>

        {/* 11 INPUTS */}
        <Section n="11" id="inputs" kicker="Components" title="Inputs" lead="48 px tall, navy well, cyan ring on focus, red ring on error. Switches use the brand gradient when on.">
          <div className="sc-2" style={{ alignItems: 'start' }}>
            <div className="sc-col">
              <label className="cx-field"><span className="cx-label">{t.name}</span><input className="cx-input" defaultValue="Player5446" /><span className="cx-help">{t.nameHint}</span></label>
              <label className="cx-field"><span className="cx-label">{t.name}</span><input className="cx-input" aria-invalid="true" defaultValue="Admin" /><span className="cx-help cx-help--error">{t.nameErr}</span></label>
              <div className="cx-input-wrap"><SearchIcon /><input className="cx-input" placeholder={t.search} /></div>
            </div>
            <div className="sc-col">
              <div className="sc-row" style={{ justifyContent: 'space-between' }}><span>{t.sound}</span><button className="cx-switch" role="switch" aria-checked={sw1} aria-label={t.sound} onClick={() => setSw1(v => !v)} /></div>
              <div className="sc-row" style={{ justifyContent: 'space-between' }}><span>{t.motion}</span><button className="cx-switch" role="switch" aria-checked={sw2} aria-label={t.motion} onClick={() => setSw2(v => !v)} /></div>
              <div className="sc-row">{[t.all, t.logic, t.memory, t.spatial, t.versus].map((l, i) => <button key={l} className="cx-chip" aria-pressed={chip === i} onClick={() => setChip(i)}>{l}</button>)}</div>
            </div>
          </div>
        </Section>

        {/* 12 BADGES PROGRESS STATS */}
        <Section n="12" id="feedback" kicker="Components" title="Badges, progress and statistics">
          <div className="sc-row"><span className="cx-badge">Neutral</span><span className="cx-badge cx-badge--cyan">Cyan</span><span className="cx-badge cx-badge--violet">Violet</span><span className="cx-badge cx-badge--success">Success</span><span className="cx-badge cx-badge--warning">Warning</span><span className="cx-badge cx-badge--error">Error</span><span className="cx-badge cx-badge--solid">Solid</span><span className="cx-badge cx-badge--live">{t.live}</span><span className="cx-count">3</span></div>
          <div className="sc-sub">Progress</div>
          <div className="sc-2" style={{ alignItems: 'center' }}>
            <div className="sc-col"><div className="cx-progress"><div className="cx-progress__bar" style={{ '--p': '62%' } as CSSProperties} /></div><div className="cx-progress cx-progress--aurora"><div className="cx-progress__bar" style={{ '--p': '84%' } as CSSProperties} /></div></div>
            <div className="sc-row"><div className="cx-ring" style={{ '--p': 72 } as CSSProperties}><span>72%</span></div><div className="cx-ring" style={{ '--p': 30, '--size': '64px' } as CSSProperties}><span style={{ fontSize: 15 }}>30%</span></div></div>
          </div>
          <div className="sc-sub">Statistics</div>
          <div className="sc-3">
            <div className="cx-stat"><span className="cx-stat__icon"><Zap size={20} /></span><div><div className="cx-stat__label">{t.score}</div><span className="cx-stat__value">12,480</span></div><span className="cx-badge cx-badge--success cx-stat__delta">+320</span></div>
            <div className="cx-stat"><span className="cx-stat__icon cx-stat__icon--warning"><img src={img('coins/gold.webp')} alt="" width={24} height={24} /></span><div><div className="cx-stat__label">{t.coins}</div><span className="cx-stat__value">1,250</span></div></div>
            <div className="cx-stat"><span className="cx-stat__icon cx-stat__icon--violet"><Sparkles size={20} /></span><div><div className="cx-stat__label">{t.streak}</div><span className="cx-stat__value">7</span></div></div>
          </div>
        </Section>

        {/* 13 STATES */}
        <Section n="13" id="states" kicker="Components" title="Empty and loading states">
          <div className="sc-2" style={{ alignItems: 'start' }}>
            <div className="cx-empty"><span className="cx-empty__icon"><StarIcon size={28} /></span><h3 className="cx-h3">{t.emptyT}</h3><p>{t.emptyP}</p><button className="cx-btn cx-btn--secondary">{t.games}</button></div>
            <div className="sc-col">
              <div className="sc-label">Loading: a game card, a row of products, and a spinner</div>
              <div className="cx-game" style={{ pointerEvents: 'none' }} aria-busy="true"><div className="cx-skeleton" style={{ aspectRatio: '16/10', borderRadius: 0 }} /><div className="cx-game__body sc-col" style={{ gap: 8 }}><div className="cx-skeleton" style={{ height: 16, width: '60%' }} /><div className="cx-skeleton" style={{ height: 12, width: '38%' }} /></div></div>
              <div className="sc-row" style={{ gap: 12, flexWrap: 'nowrap' }}>{[0, 1, 2].map(i => <div key={i} className="sc-col" style={{ alignItems: 'center', gap: 8, flex: 1 }}><Avatar size="lg" skeleton /><div className="cx-skeleton" style={{ height: 12, width: '70%' }} /></div>)}</div>
              <div className="sc-row"><span className="cx-spinner" aria-label={t.loading} /><span className="cx-small">{t.loading}</span></div>
            </div>
          </div>
        </Section>

        {/* 14 RARITY, REWARD */}
        <Section n="14" id="rarity" kicker="Gaming layer" title="Rarity, rewards and achievements" lead="Controlled game details: four rarity tiers, hexagon medals, one reward moment, and achievement rows. Gold is for Legendary and rewards only.">
          <RarityBlock {...gp} />
        </Section>

        {/* 15 COVER FLOW */}
        <Section n="15" id="cover-flow" kicker="Gaming layer" title="3D cover flow" lead="One component for Home featured games, game categories and the store collections. Real covers, avatars and frames.">
          <FlowBlock {...gp} />
        </Section>

        {/* 16 AVATARS */}
        <Section n="16" id="avatars" kicker="Gaming layer" title="Avatar with frame" lead="Sizes, variants and all twelve frames, using the real artwork.">
          <AvatarBlock {...gp} />
        </Section>

        {/* 17 RANKING */}
        <Section n="17" id="ranking" kicker="Gaming layer" title="Ranking row" lead="Rank, avatar with frame, name, score and change. Your own row stands out.">
          <RankingBlock {...gp} />
        </Section>

        {/* 18 HEADERS */}
        <Section n="18" id="headers" kicker="Gaming layer" title="Section headers and shelf headers" lead="Section headers title a block. Shelf headers introduce a store collection: Mythos, Pantheon and Frames.">
          <HeadersBlock {...gp} />
        </Section>

        {/* 19 HUD */}
        <Section n="19" id="hud" kicker="Gaming layer" title="In-game timer and lives bar">
          <HudBlock {...gp} />
        </Section>

        {/* 20 RESULT */}
        <Section n="20" id="result" kicker="Gaming layer" title="Game result screen" lead="Three outcomes. Gold and the halo appear only for a new best.">
          <ResultBlock {...gp} />
        </Section>

        {/* 21 SCREENS */}
        <Section n="21" id="screens" kicker="Screens" title="Composed screen mockups" lead="Home, Games and Store drawn from the design system. Static demonstrations: they are not the real pages and nothing here is connected to the app. The cover flows inside do respond to touch.">
          <Mockups {...gp} />
        </Section>

        {/* 22 EFFECTS */}
        <Section n="22" id="effects" kicker="System" title="Radius, glass and motion">
          <div className="sc-sub">Radius</div>
          <div className="sc-sw" style={{ gridTemplateColumns: 'repeat(4, minmax(0,1fr))' }}>
            {([['xs 6', 6], ['sm 10', 10], ['md 14', 14], ['lg 18', 18], ['xl 24', 24], ['2xl 32', 32], ['full', 999]] as [string, number][]).map(([n, r]) => <div key={n} className="sc-box" style={{ borderRadius: r }}>{n}</div>)}
          </div>
          <div className="sc-sub">Glass: blur 16 px, 74% midnight, light edge. Navigation, sheets and popovers only, never on game boards or long lists.</div>
          <div className="sc-backdrop"><div className="cx-glass cx-card" style={{ maxWidth: 360 }}><div className="cx-h4">Glass panel</div><p className="cx-small" style={{ margin: '6px 0 0' }}>Falls back to solid surface 1 when blur is unsupported or transparency is reduced.</p></div></div>
          <div className="sc-sub">Durations</div>
          <div className="sc-col">
            {([['instant', 90, 'press'], ['fast', 140, 'hover, focus'], ['base', 220, 'tabs, switches'], ['slow', 360, 'modal, sheet'], ['page', 480, 'page, hero, cover flow']] as [string, number, string][]).map(([n, ms, u]) => (
              <div className="sc-motion" key={n}><b>{n}</b><div className="sc-bar" style={{ width: `${ms / 4.8}%` }} /><span className="cx-num">{ms} ms</span><span className="sc-code" style={{ gridColumn: '1 / -1', marginTop: -8 }}>{u}</span></div>
            ))}
          </div>
          <div className="sc-sub">Curves</div>
          <div className="sc-row" style={{ alignItems: 'flex-start' }}>
            {([['standard', .2, 0, 0, 1, 'most movement'], ['out', 0, 0, .2, 1, 'entering'], ['in', .4, 0, 1, 1, 'leaving'], ['spring', .34, 1.3, .64, 1, 'small pops']] as [string, number, number, number, number, string][]).map(([n, a, b, c, d, u]) => (
              <div key={n} style={{ width: 150 }}>
                <svg className="sc-curve" viewBox="-10 -10 120 120"><path d="M0 100 L100 0" stroke="#2C4280" strokeDasharray="3 3" fill="none" /><path d={`M0 100 C${a * 100} ${100 - b * 100} ${c * 100} ${100 - d * 100} 100 0`} stroke="#22CDEB" strokeWidth="3" fill="none" strokeLinecap="round" /></svg>
                <div style={{ fontWeight: 600, fontSize: 13, marginTop: 6 }}>{n}</div><div className="sc-code">cubic-bezier({a}, {b}, {c}, {d})</div><div className="cx-caption">{u}</div>
              </div>
            ))}
          </div>
          <div className="sc-sub">Where glow is allowed</div>
          <div className="sc-scroll sc-doc"><table className="sc-bp"><thead><tr><th>Place</th><th>Treatment</th></tr></thead><tbody>
            <tr><td>Selected item, focus</td><td>Cyan ring</td></tr>
            <tr><td>Epic and Legendary rarity</td><td>Soft coloured glow under the card</td></tr>
            <tr><td>Reward moments</td><td>Slow halo behind the medal, gold only for Legendary or a new best</td></tr>
            <tr><td>Everywhere else</td><td>None: flat surfaces with elevation</td></tr>
          </tbody></table></div>
          <div className="sc-sub">Interaction rules</div>
          <div className="sc-scroll sc-doc"><table className="sc-bp"><thead><tr><th>State</th><th>What changes</th><th>Time</th></tr></thead><tbody>
            <tr><td>Hover (pointer devices)</td><td>Cards lift 2 to 3 px, border brightens, shadow 1 to 3</td><td>140 ms</td></tr>
            <tr><td>Press</td><td>Scale 98%, lift removed</td><td>90 ms</td></tr>
            <tr><td>Focus (keyboard)</td><td>2 px cyan ring, 2 px offset. Inputs: cyan border plus a soft 3 px halo</td><td>140 ms</td></tr>
            <tr><td>Selected</td><td>Cyan 12% fill and cyan 300 text, or the cyan ring on cards</td><td>220 ms</td></tr>
            <tr><td>Disabled</td><td>Neutral surface and muted text, no hover, not-allowed cursor</td><td>none</td></tr>
            <tr><td>Page and sheet entry</td><td>Fade plus rise 24 px (sheet) or pop 94% (modal)</td><td>360 ms</td></tr>
            <tr><td>Reduced motion</td><td>All animation and movement off, state changes are instant (system setting or the app's own switch)</td><td>0</td></tr>
          </tbody></table></div>
        </Section>

        {/* 23 RESPONSIVE */}
        <Section n="23" id="responsive" kicker="System" title="Responsive rules" lead="Mobile first. Three layouts, one set of components.">
          <div className="sc-scroll sc-doc"><table className="sc-bp"><thead><tr><th></th><th>Mobile</th><th>Tablet</th><th>Desktop</th></tr></thead><tbody>
            <tr><td><b>Width</b></td><td className="cx-num">0 to 639 px</td><td className="cx-num">640 to 1023 px</td><td className="cx-num">1024 px and up (content max 1200)</td></tr>
            <tr><td><b>Navigation</b></td><td>Bottom tab bar, 64 px plus safe area, glass</td><td>Rail 76 px, icons with labels</td><td>Sidebar 264 px</td></tr>
            <tr><td><b>Secondary pages</b></td><td>More sheet: Compete, Ranking, Settings</td><td>Last rail slot opens the same menu</td><td>All in the sidebar</td></tr>
            <tr><td><b>Gutters</b></td><td className="cx-num">16 px</td><td className="cx-num">24 px</td><td className="cx-num">32 px</td></tr>
            <tr><td><b>Grid</b></td><td>2 columns for cards, 1 for wide items, gap 16</td><td>3 columns, gap 20</td><td>4 columns, gap 24</td></tr>
            <tr><td><b>Cover flow</b></td><td>Swipe, centre item 150 to 224 px wide</td><td>Same, arrows visible</td><td>Same, mouse drag and arrow keys</td></tr>
            <tr><td><b>Overlays</b></td><td>Bottom sheet, full width</td><td>Centred modal</td><td>Centred modal, popovers</td></tr>
            <tr><td><b>Touch</b></td><td>44 px minimum targets, no hover reliance</td><td>Same</td><td>Hover effects on</td></tr>
          </tbody></table></div>
          <div className="sc-sub">Right to left (Arabic)</div>
          <p className="cx-small sc-doc" style={{ maxWidth: '70ch' }}>Use the language switch at the top to see every demo mirrored. Layout uses logical properties (start and end), so no separate Arabic stylesheet is needed. Arrows and chevrons are mirrored, numbers and times stay left to right, the Arabic line height is 1.65, and the cover flow mirrors its order and its drag direction.</p>
        </Section>

        {/* 24 VERIFICATION */}
        <Section n="24" id="verification" kicker="System" title="Verification checklist" lead="Nothing below has been verified yet. Tick an item only after testing it on a real device.">
          <Verification />
        </Section>
      </div>
    </div>
  )
}

