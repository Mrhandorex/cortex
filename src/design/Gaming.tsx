import { useState } from 'react'
import type { ReactNode } from 'react'
import { CoverFlow, type FlowItem } from './CoverFlow'
import { Avatar, ArrowIcon, BoltIcon, CheckIcon, ChevronIcon, CrownIcon, FlameIcon, HeartIcon, Logo, LockIcon, Mark, PauseIcon, StarIcon, TargetIcon, Tile, cssv, img } from './parts'
import { CATS, GAMES, RANKING, frames, mythos, pantheon, type StoreItem, type Tx, type Lang } from './data'

type P = { t: Tx; lang: Lang; rtl: boolean }
const coin = () => <img src={img('coins/gold.webp')} alt="" width={16} height={16} />
const fmt = (n: number) => n.toLocaleString('en-US')

/* =============================== 01 BRAND =============================== */
export function BrandBlock() {
  return (
    <>
      <div className="sc-sub">Wordmark: the approved asset, used untouched</div>
      <div className="sc-brands">
        {([['Deep Navy', 'var(--cx-navy-950)'], ['Surface 1', 'var(--cx-navy-850)'], ['Surface 3', 'var(--cx-navy-700)']] as [string, string][]).map(([n, bg]) => (
          <div key={n} className="sc-brandbox" style={{ background: bg }}><Logo h={30} /><span className="sc-code">on {n}</span></div>
        ))}
      </div>
      <div className="sc-sub">Symbol: the brain taken from the wordmark (rail, small spaces, app tile)</div>
      <div className="sc-row" style={{ gap: 24, alignItems: 'flex-end' }}>
        {[16, 24, 32, 48, 72].map(w => <div key={w} className="sc-col" style={{ alignItems: 'center', gap: 6 }}><Mark w={w} /><span className="sc-code">{w} px</span></div>)}
        <div className="sc-col" style={{ alignItems: 'center', gap: 6 }}><Tile size={44} /><span className="sc-code">tile 44</span></div>
        <div className="sc-col" style={{ alignItems: 'center', gap: 6 }}><Tile size={72} /><span className="sc-code">tile 72</span></div>
      </div>
      <div className="sc-sub">Clear space and size</div>
      <div className="sc-2" style={{ alignItems: 'center' }}>
        <div className="sc-clear"><Logo h={44} /><span className="sc-clear__a">x</span><span className="sc-clear__b">x</span></div>
        <ul className="sc-list">
          <li><b>Clear space:</b> x = half the wordmark height, free on all four sides.</li>
          <li><b>Minimum size:</b> wordmark 88 px wide (20 px high). Symbol 16 px wide.</li>
          <li><b>Colour:</b> use the file as it is. No recolouring, outline, shadow or glow, and no stretching.</li>
          <li><b>Surfaces:</b> navy surfaces and glass bars only. Never on cyan, turquoise or violet fills.</li>
          <li><b>Logo gradient:</b> its warm end (peach and amber) belongs to the logo alone. It is not a UI colour.</li>
          <li><b>Source:</b> /brand/cortex-wordmark.png, 1000 x 228, transparent. Raster, so keep it under about 500 px wide until a vector (SVG) master exists.</li>
        </ul>
      </div>
    </>
  )
}

/* ============================ 04 ELEVATION ============================ */
const LEVELS: [number, string, string, string][] = [
  [0, 'Page', '#060A18', 'No shadow. Subtle border.'],
  [1, 'Cards, rows', '#0F1B3C', 'Shadow 1. Top light. Lit border.'],
  [2, 'Raised: hover, selected', '#15244F', 'Shadow 2. Border default.'],
  [3, 'Popovers, sheets', '#1C2F63', 'Shadow 3 with cool ambient light.'],
  [4, 'Modals', '#1C2F63', 'Shadow 4, violet ambient, border strong.'],
]
export function ElevationBlock() {
  return (
    <>
      <div className="sc-sub">Five levels, side by side on the page stage</div>
      <div className="sc-stage">
        <div className="sc-elev">
          {LEVELS.map(([l, use, hex, d]) => (
            <div key={l} className={`cx-elev-${l} sc-elev__tile`}>
              <b className="cx-num">L{l}</b><span className="sc-elev__use">{use}</span><code>{hex}</code><span className="cx-caption">{d}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="sc-sub">Layers inside each other: page, card, raised row, popover</div>
      <div className="sc-2" style={{ alignItems: 'start' }}>
        <div className="cx-elev-0 sc-nest">
          <span className="sc-nest__l">L0 page</span>
          <div className="cx-elev-1 sc-nest"><span className="sc-nest__l">L1 card</span>
            <div className="cx-elev-2 sc-nest"><span className="sc-nest__l">L2 raised row</span>
              <div className="cx-elev-3 sc-nest sc-nest--end"><span className="sc-nest__l">L3 popover</span></div>
            </div>
          </div>
        </div>
        <ul className="sc-list">
          <li><b>Four cues, always together:</b> a lighter surface, a brighter top edge, a lighter border, and a deeper shadow.</li>
          <li><b>Why not shadow alone:</b> black shadows vanish on near-black navy, so every level above 1 also gets a faint cool light under it (cyan at L3, violet at L4).</li>
          <li><b>Lit border:</b> cards use a border that is brighter at the top and fades down, as if lit from above.</li>
          <li><b>Rim light:</b> a one-pixel highlight on the top edge, for hero, featured, rare and result surfaces only.</li>
        </ul>
      </div>
    </>
  )
}

/* ====================== 14 RARITY, REWARD, ACHIEVEMENTS ====================== */
type Tier = 'common' | 'rare' | 'epic' | 'legendary'
const TIERS: Tier[] = ['common', 'rare', 'epic', 'legendary']
const TIER_ICON: Record<Tier, ReactNode> = { common: <TargetIcon size={26} />, rare: <BoltIcon size={26} />, epic: <FlameIcon size={26} />, legendary: <CrownIcon size={26} /> }

export function RarityBlock({ t }: P) {
  const [k, setK] = useState(0)
  const ach: { tier: Tier; icon: ReactNode; title: string; desc: string; state: 'new' | 'progress' | 'done' | 'locked'; p?: number; note?: string }[] = [
    { tier: 'legendary', icon: <CrownIcon size={22} />, title: t.a1, desc: t.a1d, state: 'new' },
    { tier: 'epic', icon: <FlameIcon size={22} />, title: t.a2, desc: t.a2d, state: 'progress', p: 71, note: '5 / 7' },
    { tier: 'rare', icon: <BoltIcon size={22} />, title: t.a3, desc: t.a3d, state: 'done' },
    { tier: 'common', icon: <LockIcon size={20} />, title: t.a4, desc: t.a4d, state: 'locked' },
  ]
  return (
    <>
      <div className="sc-sub">Rarity tiers: label, lit edge, medal. Style samples only. No product has been given a tier yet.</div>
      <div className="sc-3 sc-3--4">
        {TIERS.map(r => (
          <div key={r} className={`cx-card cx-rarity-card cx-lit cx-sheen cx-r--${r}`} style={{ display: 'grid', justifyItems: 'center', gap: 10, textAlign: 'center', paddingBlock: 20 }} tabIndex={0}>
            <span className="cx-medal" style={cssv({ '--m': '60px' })}>{TIER_ICON[r]}</span>
            <span className="cx-rarity">{t[r]}</span>
            <span className="cx-caption">{t.stateSample}</span>
          </div>
        ))}
      </div>
      <p className="cx-small sc-doc" style={{ margin: '10px 0 0', maxWidth: '70ch' }}>Common is flat. Rare adds the cyan edge. Epic adds a violet glow under the card. Legendary adds gold, a stronger glow and a light sweep on hover. Hover or focus a card to see the sweep.</p>

      <div className="sc-sub">Reward moment and achievements</div>
      <div className="sc-2" style={{ alignItems: 'start' }}>
        <div key={k} className="cx-card cx-card--hero cx-lit cx-brackets cx-r--legendary" style={{ justifyItems: 'center' }}>
          <div className="cx-reward" style={{ padding: '12px 0 4px' }}>
            <div className="cx-reward__stage"><span className="cx-halo" /><span className="cx-medal" style={cssv({ '--m': '84px' })}><CrownIcon size={34} /></span></div>
            <span className="cx-overline" style={{ color: 'var(--r-t)' }}>{t.rewardT}</span>
            <h3 className="cx-h2" style={{ margin: 0 }}>{t.a1}</h3>
            <span className="cx-reward__amount"><img src={img('coins/gold.webp')} alt="" />+250</span>
            <button className="cx-btn cx-btn--primary" style={{ marginTop: 8 }}>{t.collect}</button>
          </div>
        </div>
        <div className="sc-col">
          {ach.map(a => (
            <div key={a.title + k} className={`cx-ach cx-r--${a.tier}` + (a.state === 'new' ? ' cx-ach--new' : '') + (a.state === 'locked' ? ' cx-ach--locked' : '')}>
              <span className={'cx-medal' + (a.state === 'locked' ? ' cx-medal--locked' : '')} style={cssv({ '--m': '48px' })}>{a.icon}</span>
              <div style={{ minWidth: 0 }}>
                <h4 className="cx-ach__title">{a.title}</h4>
                <p className="cx-ach__desc">{a.desc}</p>
                {a.state === 'progress' && <div className="cx-progress"><div className="cx-progress__bar" style={cssv({ '--p': `${a.p}%`, background: 'var(--r-grad)' })} /></div>}
              </div>
              {a.state === 'new' ? <span className="cx-badge cx-badge--solid">{t.isNew}</span>
                : a.state === 'progress' ? <span className="cx-num cx-small">{a.note}</span>
                : a.state === 'done' ? <span className="cx-badge cx-badge--success"><CheckIcon size={13} />{t.unlocked}</span>
                : <span className="cx-badge">{t.locked}</span>}
            </div>
          ))}
        </div>
      </div>
      <div className="sc-row" style={{ marginTop: 14 }}><button className="cx-btn cx-btn--secondary cx-btn--sm" onClick={() => setK(v => v + 1)}>{t.replay}</button><span className="cx-caption sc-doc">Replays the pop-in. The halo turns slowly (18 s) and stops when motion is reduced.</span></div>
    </>
  )
}

/* ============================== 16 COVER FLOW ============================== */
export function FlowBlock({ t, lang, rtl }: P) {
  const [note, setNote] = useState('')
  const BASE = (import.meta.env.BASE_URL as string | undefined) ?? '/'
  const WALLET = 100
  const gameItems: FlowItem[] = GAMES.map(g => ({
    id: g.id, label: g.name,
    face: <span className="cx-flow__face"><img src={img(`games/${g.id}.webp`)} alt="" draggable={false} /><span className="cx-flow__scrim" /><span className="cx-flow__label"><span>{g.name}</span><small>{t[g.cat]}</small></span></span>,
  }))
  const catItems: FlowItem[] = CATS.map(c => ({
    id: c.id, label: t[c.id],
    face: <span className="cx-flow__face"><img src={img(`games/${c.game}.webp`)} alt="" draggable={false} /><span className="cx-flow__scrim" /><span className="cx-flow__label"><span>{t[c.id]}</span><small>{c.n} {c.n === 1 ? t.nGame : t.nGames}</small></span></span>,
  }))
  const storeFace = (it: StoreItem, kind: 'avatar' | 'frame') => (
    <span className="cx-flow__face cx-flow__face--art">
      {kind === 'frame' ? <Avatar src={img('avatars/gemini.webp')} frame={{ src: it.src, hole: it.hole ?? 0.45 }} px={104} /> : <img src={it.src} alt="" draggable={false} />}
      <span className="cx-flow__scrim" style={{ opacity: .6 }} />
      <span className="cx-flow__label"><span>{it.name}</span><small>{it.state === 'buy' ? <>{coin()} {it.price}</> : it.state === 'owned' ? t.owned : t.equipped}</small></span>
      {it.state === 'buy' && it.price > WALLET && <span className="cx-flow__lock"><LockIcon size={14} /></span>}
    </span>
  )
  const toItems = (list: StoreItem[], kind: 'avatar' | 'frame'): FlowItem[] => list.map(it => ({ id: it.id, label: it.name, locked: it.state === 'buy' && it.price > WALLET, face: storeFace(it, kind) }))
  const myth = mythos(BASE, lang), gods = pantheon(BASE, lang), fr = frames(BASE, lang)
  const storeCaption = (list: StoreItem[]) => (_: FlowItem, i: number) => {
    const it = list[i]
    const poor = it.state === 'buy' && it.price > WALLET
    return (
      <>
        <h3>{it.name}</h3>
        {it.state === 'buy' ? <button className="cx-btn cx-btn--violet cx-btn--sm" disabled={poor} onClick={() => setNote(`${t.buy}: ${it.name}`)}>{poor ? t.poor : <>{t.buy} {coin()} {it.price}</>}</button>
          : it.state === 'owned' ? <button className="cx-btn cx-btn--primary cx-btn--sm" onClick={() => setNote(`${t.equip}: ${it.name}`)}>{t.equip}</button>
          : <span className="cx-badge cx-badge--solid"><CheckIcon size={13} />{t.equipped}</span>}
      </>
    )
  }
  const open = (name: string) => setNote(`${t.opened} ${name}`)
  return (
    <>
      <p className="cx-small sc-doc" style={{ margin: '0 0 12px', maxWidth: '72ch' }}>Swipe or drag, use the arrows, or press the left and right keys on a keyboard. Tap a side item to bring it forward. Tap the centre item to open it. In Arabic the whole row mirrors.</p>
      <div className="sc-flowline"><span className="cx-badge cx-badge--cyan">{t.lastAction}</span><b className="cx-small" style={{ color: 'var(--cx-text)' }}>{note || t.none}</b></div>

      <div className="sc-sub">Home: featured games</div>
      <div className="sc-sh"><div className="cx-sh"><div className="cx-sh__lead"><span className="cx-sh__tick" /><h3 className="cx-sh__title">{t.featured}</h3></div><button className="cx-sh__action">{t.seeAll}<span className={rtl ? 'cx-flip' : ''}><ChevronIcon dir="r" size={18} /></span></button></div></div>
      <CoverFlow items={gameItems} rtl={rtl} label={t.featured} w={224} h={140} onOpen={(it) => open(it.label)}
        caption={(it, i) => <><h3>{it.label}</h3><p>{t[GAMES[i].cat]} · {t.best} <b className="cx-num" style={{ color: 'var(--cx-text)' }}>{fmt(GAMES[i].best)}</b></p><button className="cx-btn cx-btn--primary cx-btn--sm" onClick={() => open(it.label)}>{t.play}</button></>} />

      <div className="sc-sub">Games: categories</div>
      <CoverFlow items={catItems} rtl={rtl} label={t.categories} w={168} h={196} start={1} onOpen={(it) => open(it.label)}
        caption={(it, i) => <><h3>{it.label}</h3><p>{CATS[i].n} {CATS[i].n === 1 ? t.nGame : t.nGames}</p></>} />

      <div className="sc-sub">Store: Mythos avatars (demo wallet: {WALLET} coins)</div>
      <CoverFlow items={toItems(myth, 'avatar')} rtl={rtl} label="Mythos" w={150} h={170} start={2} caption={storeCaption(myth)} />
      <div className="sc-sub">Store: Pantheon avatars</div>
      <CoverFlow items={toItems(gods, 'avatar')} rtl={rtl} label="Pantheon" w={150} h={170} start={1} caption={storeCaption(gods)} />
      <div className="sc-sub">Store: Frames (unowned frames cost more than the demo wallet, so they show the locked state)</div>
      <CoverFlow items={toItems(fr, 'frame')} rtl={rtl} label={t.frames} w={150} h={170} start={7} caption={storeCaption(fr)} />

      <div className="sc-sub">Loading state</div>
      <CoverFlow items={[]} loading rtl={rtl} label={t.loading} w={168} h={104} caption={() => null} />

      <div className="sc-sub">States and rules</div>
      <div className="sc-scroll sc-doc"><table className="sc-bp"><thead><tr><th>State</th><th>What it looks like</th></tr></thead><tbody>
        <tr><td>Centre (active)</td><td>Full size, facing front, brightest, cyan selection ring, shadow level 4</td></tr>
        <tr><td>Side</td><td>Turned 48 degrees toward the centre, pushed back 120 px, dimmed 42%. Next items step back 70 px and fade out at the third</td></tr>
        <tr><td>Hover (mouse only)</td><td>Side items brighten, the centre item lifts 4 px</td></tr>
        <tr><td>Pressed</td><td>Scale 98% for 90 ms</td></tr>
        <tr><td>Keyboard focus</td><td>2 px cyan outline around the centre item while the carousel has focus</td></tr>
        <tr><td>Dragging</td><td>Transitions off. Every item follows the finger, then snaps to the nearest on release. Vertical scrolling still works</td></tr>
        <tr><td>Locked</td><td>Lock badge, the centre tap does nothing, the action button is disabled with a reason</td></tr>
        <tr><td>Loading</td><td>Five shimmering placeholders in the same pose, no interaction</td></tr>
        <tr><td>Reduced motion</td><td>No transition and no halo or sweep: items jump to their place</td></tr>
        <tr><td>Right to left</td><td>Row mirrors, next item is on the left, drag and arrow keys follow what is on screen</td></tr>
        <tr><td>Limits</td><td>Dots up to 14 items. Item sizes: games 224 x 140, categories 168 x 196, store 150 x 170</td></tr>
      </tbody></table></div>
    </>
  )
}

/* ============================ 17 AVATAR AND FRAME ============================ */
export function AvatarBlock({ lang, t }: P) {
  const BASE = (import.meta.env.BASE_URL as string | undefined) ?? '/'
  const fr = frames(BASE, lang)
  const av = img('avatars/gemini.webp')
  return (
    <>
      <div className="sc-sub">Sizes (frame: Golden)</div>
      <div className="sc-row" style={{ gap: 20, alignItems: 'flex-end' }}>
        {(['xs', 'sm', 'md', 'lg', 'xl'] as const).map(s => <div key={s} className="sc-col" style={{ alignItems: 'center', gap: 6 }}><Avatar src={av} frame={{ src: fr[7].src, hole: fr[7].hole ?? .47 }} size={s} /><span className="sc-code">{s}</span></div>)}
      </div>
      <div className="sc-sub">Variants</div>
      <div className="sc-row" style={{ gap: 24, alignItems: 'flex-end' }}>
        <div className="sc-col" style={{ alignItems: 'center', gap: 6 }}><Avatar src={av} size="lg" ring /><span className="sc-code">no frame, ring</span></div>
        <div className="sc-col" style={{ alignItems: 'center', gap: 6 }}><Avatar src={av} size="lg" status /><span className="sc-code">online</span></div>
        <div className="sc-col" style={{ alignItems: 'center', gap: 6 }}><Avatar src={img('avatars/gods/anubis.webp?v=2')} size="lg" bare /><span className="sc-code">cut-out, no disc</span></div>
        <div className="sc-col cx-r--epic" style={{ alignItems: 'center', gap: 6 }}><Avatar src={av} size="lg" ring /><span className="sc-code">tier ring (sample)</span></div>
        <div className="sc-col" style={{ alignItems: 'center', gap: 6 }}><Avatar size="lg" skeleton /><span className="sc-code">loading</span></div>
      </div>
      <div className="sc-sub">All twelve frames. The avatar sits inside each frame's measured opening</div>
      <div className="sc-gal">
        {fr.map(f => <div key={f.id} className="sc-gal__i"><Avatar src={av} frame={{ src: f.src, hole: f.hole ?? .45 }} px={76} /><span className="cx-caption" style={{ color: 'var(--cx-text-2)' }}>{f.name}</span></div>)}
      </div>
      <p className="cx-small sc-doc" style={{ margin: '10px 0 0', maxWidth: '70ch' }}>{t.stateSample}: the frame artwork fills the box and the avatar is drawn at hole x size inside it, the same method the app uses today. The disc behind a zodiac avatar is navy; gods are cut-outs with no disc.</p>
    </>
  )
}

/* ================================ 18 RANKING ================================ */
export function RankingBlock({ t, lang }: P) {
  const BASE = (import.meta.env.BASE_URL as string | undefined) ?? '/'
  const fr = frames(BASE, lang)
  const [seg, setSeg] = useState(0)
  return (
    <div style={{ maxWidth: 480 }}>
      <div className="cx-sh" style={{ marginBottom: 12 }}>
        <div className="cx-sh__lead"><span className="cx-sh__tick" /><h3 className="cx-sh__title">{t.ranking}</h3></div>
        <div className="cx-segmented" role="tablist">{[t.today, t.allTime].map((l, i) => <button key={l} role="tab" aria-selected={seg === i} className="cx-segmented__item" onClick={() => setSeg(i)}>{l}</button>)}</div>
      </div>
      <div className="cx-rank-list">
        {RANKING.map((r, i) => (
          <div key={r.pos} className={'cx-rank' + (r.pos <= 3 ? ` cx-rank--${r.pos}` : '') + (r.me ? ' cx-rank--me' : '')}>
            <span className="cx-rank__pos">{r.pos}</span>
            <Avatar src={img(r.avatar)} size="sm" frame={r.frame !== undefined ? { src: fr[r.frame].src, hole: fr[r.frame].hole ?? .45 } : undefined} ring={r.frame === undefined} />
            <span className="cx-rank__who"><span className="cx-rank__name">{r.name}{r.me && <> <span className="cx-badge cx-badge--solid" style={{ verticalAlign: 'middle' }}>{t.you}</span></>}</span><span className="cx-rank__sub">{GAMES[i % GAMES.length].name}</span></span>
            <span className="cx-rank__end"><span className="cx-rank__score">{fmt(r.score)}</span>
              <span className={'cx-rank__delta' + (r.delta > 0 ? ' cx-rank__delta--up' : r.delta < 0 ? ' cx-rank__delta--down' : '')}>{r.delta !== 0 && <ArrowIcon up={r.delta > 0} />}{r.delta === 0 ? '-' : Math.abs(r.delta)}</span></span>
          </div>
        ))}
        <div className="cx-rank" aria-busy="true"><span className="cx-skeleton" style={{ width: 24, height: 24, borderRadius: '50%', justifySelf: 'center' }} /><Avatar size="sm" skeleton /><span className="sc-col" style={{ gap: 6 }}><span className="cx-skeleton" style={{ height: 14, width: '55%' }} /><span className="cx-skeleton" style={{ height: 11, width: '32%' }} /></span><span className="cx-skeleton" style={{ height: 16, width: 56 }} /></div>
      </div>
      <p className="cx-caption sc-doc" style={{ marginTop: 10 }}>Places 1 to 3 get gold, silver and bronze number discs (the only use of silver and bronze). Your row gets the cyan selection ring and a tinted fill. Arrows show change since yesterday. Names and scores are invented.</p>
    </div>
  )
}

/* ====================== 19 SECTION AND SHELF HEADERS ====================== */
export function HeadersBlock({ t, lang, rtl }: P) {
  const BASE = (import.meta.env.BASE_URL as string | undefined) ?? '/'
  const my = mythos(BASE, lang), gods = pantheon(BASE, lang), fr = frames(BASE, lang)
  const [seg, setSeg] = useState(0)
  const See = () => <button className="cx-sh__action">{t.seeAll}<span className={rtl ? 'cx-flip' : ''}><ChevronIcon dir="r" size={18} /></span></button>
  const shelf = (kind: 'mythos' | 'pantheon' | 'frames', title: string, n: number, k: number, label: string, fan: ReactNode) => (
    <div className={`cx-shelf cx-shelf--${kind}`}>
      <div className="cx-shelf__fan">{fan}</div>
      <div className="cx-shelf__text">
        <span className="cx-shelf__kicker">{t.collection}</span>
        <h3 className="cx-shelf__title">{title}</h3>
        <p className="cx-shelf__meta">{n} {label} · {k} {t.ownedOf}</p>
        <div className="cx-progress"><div className="cx-progress__bar" style={cssv({ '--p': `${Math.round(k / n * 100)}%` })} /></div>
      </div>
      <button className="cx-btn cx-btn--secondary cx-btn--icon cx-shelf__go" aria-label={t.seeAll}><span className={rtl ? 'cx-flip' : ''}><ChevronIcon dir="r" /></span></button>
    </div>
  )
  return (
    <>
      <div className="sc-sub">Section headers</div>
      <div className="sc-col" style={{ gap: 22, maxWidth: 560 }}>
        <div className="cx-sh cx-sh--page"><div className="cx-sh__lead"><span className="cx-sh__tick" /><h3 className="cx-sh__title">{t.games}</h3></div></div>
        <div className="cx-sh"><div className="cx-sh__lead"><span className="cx-sh__tick" /><div><h3 className="cx-sh__title">{t.featured}</h3><p className="cx-sh__sub">{t.sample}</p></div></div><See /></div>
        <div className="cx-sh"><div className="cx-sh__lead"><span className="cx-sh__icon"><StarIcon size={20} /></span><h3 className="cx-sh__title">{t.daily}</h3><span className="cx-badge cx-badge--live">{t.live}</span></div></div>
        <div className="cx-sh"><div className="cx-sh__lead"><span className="cx-sh__tick" /><h3 className="cx-sh__title">{t.ranking}</h3></div>
          <div className="cx-segmented" role="tablist">{[t.today, t.allTime].map((l, i) => <button key={l} role="tab" aria-selected={seg === i} className="cx-segmented__item" onClick={() => setSeg(i)}>{l}</button>)}</div></div>
      </div>
      <div className="sc-sub">Shelf headers: one per store collection (same three groups as the app today)</div>
      <div className="sc-col" style={{ gap: 14, maxWidth: 560 }}>
        {shelf('mythos', 'Mythos', 12, 3, t.nAvatars, my.slice(0, 3).map(i => <Avatar key={i.id} src={i.src} size="sm" ring />))}
        {shelf('pantheon', 'Pantheon', 12, 2, t.nAvatars, gods.slice(0, 3).map(i => <Avatar key={i.id} src={i.src} size="sm" bare />))}
        {shelf('frames', t.frames, 12, 2, t.nFrames, fr.slice(7, 10).map(i => <Avatar key={i.id} src={img('avatars/gemini.webp')} frame={{ src: i.src, hole: i.hole ?? .45 }} size="sm" />))}
      </div>
      <p className="cx-small sc-doc" style={{ margin: '10px 0 0', maxWidth: '70ch' }}>Each shelf has its own haze (violet for Mythos, turquoise for Pantheon, cyan for Frames) so collections are told apart at a glance. Gold is not used here.</p>
    </>
  )
}

/* ================================== 20 HUD ================================== */
const Lives = ({ n, total = 3, hit, label }: { n: number; total?: number; hit?: number | null; label: string }) => (
  <span className="cx-lives" role="img" aria-label={`${label} ${n} / ${total}`}>
    {Array.from({ length: total }, (_, i) => <HeartIcon key={i + '-' + (hit === i ? 'h' : '')} filled={i < n} className={'cx-life' + (i >= n ? ' cx-life--lost' : '') + (hit === i ? ' cx-life--hit' : '')} />)}
  </span>
)
const Hud = ({ t, lives, time, p, tone, score, hit, glass }: { t: Tx; lives: number; time: string; p: number; tone?: 'warn' | 'crit'; score: number; hit?: number | null; glass?: boolean }) => (
  <div className={'cx-hud' + (glass ? ' cx-hud--glass cx-glass' : '')}>
    <Lives n={lives} hit={hit} label={t.lives} />
    <div className={'cx-timer' + (tone ? ` cx-timer--${tone}` : '')} role="timer" aria-label={`${t.time} ${time}`}>
      <span className="cx-timer__time">{time}</span>
      <span className="cx-timer__bar"><span className="cx-timer__fill" style={cssv({ '--p': `${p}%` })} /></span>
    </div>
    <div className="cx-hud__score"><span className="cx-hud__label">{t.score}</span><b>{fmt(score)}</b></div>
  </div>
)
export function HudBlock({ t }: P) {
  const [lives, setLives] = useState(3)
  const [hit, setHit] = useState<number | null>(null)
  const lose = () => { if (lives > 0) { setHit(lives - 1); setLives(lives - 1) } else { setHit(null); setLives(3) } }
  return (
    <>
      <p className="cx-small sc-doc" style={{ margin: '0 0 12px', maxWidth: '72ch' }}>This is the frame around a game: lives, time and score. The board itself, its colours, rules and scoring are not part of it and do not change.</p>
      <div className="sc-2" style={{ alignItems: 'start' }}>
        <div className="sc-col" style={{ gap: 12 }}>
          <div className="sc-code">Normal</div><Hud t={t} lives={3} time="01:24" p={72} score={1240} />
          <div className="sc-code">Warning: under 30% left, amber</div><Hud t={t} lives={2} time="00:24" p={28} tone="warn" score={860} />
          <div className="sc-code">Critical: under 10% left, red, the time pulses</div><Hud t={t} lives={1} time="00:07" p={8} tone="crit" score={540} />
          <div className="sc-code">Life lost (tap to replay)</div>
          <Hud t={t} lives={lives} time="00:52" p={46} score={1020} hit={hit} />
          <div className="sc-row"><button className="cx-btn cx-btn--secondary cx-btn--sm" onClick={lose}>{lives > 0 ? 'Lose a life' : t.replay}</button><button className="cx-btn cx-btn--secondary cx-btn--sm cx-btn--icon" aria-label={t.pause}><PauseIcon /></button></div>
        </div>
        <div className="sc-col" style={{ gap: 12 }}>
          <div className="sc-code">Glass bar over a board (placeholder: neutral grey, not a real board)</div>
          <div className="sc-boardstage">
            <Hud t={t} lives={2} time="00:41" p={58} score={720} glass />
            <div className="sc-board" aria-label={t.board}>{Array.from({ length: 16 }, (_, i) => <span key={i} />)}</div>
            <span className="cx-caption" style={{ textAlign: 'center' }}>{t.board}</span>
          </div>
          <div className="sc-code">Round timer variant</div>
          <div className="sc-row" style={{ gap: 18 }}>
            <div className="cx-ring" style={cssv({ '--p': 72, '--size': '68px' })}><span style={{ fontSize: 15 }}>1:24</span></div>
            <div className="cx-ring" style={cssv({ '--p': 28, '--size': '68px', '--ring-c': 'var(--cx-warning)' })}><span style={{ fontSize: 15, color: 'var(--cx-warning)' }}>0:24</span></div>
            <div className="cx-ring" style={cssv({ '--p': 8, '--size': '68px', '--ring-c': 'var(--cx-error)' })}><span style={{ fontSize: 15, color: 'var(--cx-error)' }}>0:07</span></div>
          </div>
        </div>
      </div>
    </>
  )
}

/* ============================== 21 RESULT SCREEN ============================== */
export function ResultBlock({ t }: P) {
  const stats = (a: string, b: string, c: string) => (
    <div className="cx-result__stats">
      {([[t.time, a], [t.accuracy, b], [t.streak, c]] as [string, string][]).map(([l, v]) => <div key={l} className="cx-result__stat"><b className="cx-num">{v}</b><span>{l}</span></div>)}
    </div>
  )
  return (
    <div className="sc-res">
      <div>
        <div className="sc-code" style={{ marginBottom: 8 }}>Win</div>
        <div className="cx-result cx-lit cx-brackets">
          <div className="cx-reward"><div className="cx-reward__stage"><span className="cx-halo" /><span className="cx-medal" style={cssv({ '--m': '64px' })}><TargetIcon size={28} /></span></div></div>
          <h3 className="cx-result__title">{t.wellPlayed}</h3>
          <div className="cx-result__score">8,640</div>
          {stats('01:24', '92%', '7')}
          <div className="sc-row" style={{ justifyContent: 'center' }}><span className="cx-reward__amount" style={{ minHeight: 32, fontSize: 17 }}><img src={img('coins/gold.webp')} alt="" />+40</span></div>
          <div className="cx-result__actions"><button className="cx-btn cx-btn--primary cx-btn--lg cx-btn--block">{t.playAgain}</button><button className="cx-btn cx-btn--secondary cx-btn--block">{t.backGames}</button></div>
        </div>
      </div>
      <div>
        <div className="sc-code" style={{ marginBottom: 8 }}>New best (gold: reward moments only)</div>
        <div className="cx-result cx-result--best cx-lit cx-brackets">
          <div className="cx-reward"><div className="cx-reward__stage"><span className="cx-halo" /><span className="cx-medal" style={cssv({ '--m': '72px' })}><CrownIcon size={32} /></span></div></div>
          <h3 className="cx-result__title">{t.newBest}</h3>
          <div className="cx-result__score">12,480</div>
          {stats('01:08', '98%', '8')}
          <div className="sc-row" style={{ justifyContent: 'center' }}><span className="cx-reward__amount" style={{ minHeight: 32, fontSize: 17 }}><img src={img('coins/gold.webp')} alt="" />+120</span><span className="cx-badge cx-badge--warning">{t.best}</span></div>
          <div className="cx-result__actions"><button className="cx-btn cx-btn--primary cx-btn--lg cx-btn--block">{t.playAgain}</button><button className="cx-btn cx-btn--violet cx-btn--block">{t.shareScore}</button></div>
        </div>
      </div>
      <div>
        <div className="sc-code" style={{ marginBottom: 8 }}>Time is up (calm: no glow, no gold, no halo)</div>
        <div className="cx-result cx-result--lose">
          <h3 className="cx-result__title">{t.timeUp}</h3>
          <div className="cx-result__score">3,120</div>
          {stats('00:00', '64%', '7')}
          <div className="cx-result__actions"><button className="cx-btn cx-btn--primary cx-btn--lg cx-btn--block">{t.playAgain}</button><button className="cx-btn cx-btn--secondary cx-btn--block">{t.backGames}</button></div>
        </div>
      </div>
    </div>
  )
}

