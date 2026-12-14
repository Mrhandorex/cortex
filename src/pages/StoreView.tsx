import { useEffect, useRef, useState } from 'react'
import { CoverFlow, type FlowItem } from '../design/CoverFlow'
import { cssv } from '../design/parts'
import { Avatar, FRAMES, GOD_AVATARS, ZODIAC_AVATARS, avatarName, type AvatarDef } from '../features/Avatar'
import { Coin, CoinAmount, coinAmount } from '../features/Coin'
import { feedback } from '../features/prefs'
import type { Ctx } from '../features/Sections'
import { asLang } from '../features/legalMeta'
import { marketText } from './marketText'
import '../design/gaming.css'
import './pages.css'
import './market.css'

// Store: three collections (Mythos, Pantheon, Aura), each a cover flow. Items, prices, ownership and the wallet are the app's real data.
// The buying itself (`choose`) is the same code as the old store page, unchanged: same price check, same call to the server for signed-in players.
type Kind = 'avatar' | 'frame'
type ColId = 'mythos' | 'pantheon' | 'aura'
const COLS: { id: ColId; kind: Kind; name: string; tone: 'mythos' | 'pantheon' | 'frames'; list: AvatarDef[]; sub: 'mythosSub' | 'pantheonSub' | 'auraSub' }[] = [
  { id: 'mythos', kind: 'avatar', name: 'Mythos', tone: 'mythos', list: ZODIAC_AVATARS, sub: 'mythosSub' },
  { id: 'pantheon', kind: 'avatar', name: 'Pantheon', tone: 'pantheon', list: GOD_AVATARS, sub: 'pantheonSub' },
  { id: 'aura', kind: 'frame', name: 'Aura', tone: 'frames', list: FRAMES, sub: 'auraSub' },
]
type Sheet = { kind: Kind; id: string; price: number; col: string }

export function StoreView({ save, setSave, notify, t, lang, cloud }: Ctx) {
  const m = marketText(lang), rtl = lang === 'AR', L = asLang(lang)
  const [col, setCol] = useState<'all' | ColId>('all')
  const [ownedOnly, setOwnedOnly] = useState(false)
  const [sheet, setSheet] = useState<Sheet | null>(null)

  // ---- buying: identical to the old store page ----
  const choose = async (kind: Kind, v: string, price: number) => {
    if (cloud.email) {
      const had = save.owned.includes(kind + v)
      const err = await cloud.choose(kind, v)
      if (err) notify(err === 'not enough coins' ? m.poor : err)
      else if (!had) feedback('buy')
      return
    }
    const has = save.owned.includes(kind + v)
    if (!has && save.coins < price) return notify(m.poor)
    setSave(s => ({
      ...s, coins: has ? s.coins : s.coins - price,
      owned: has ? s.owned : [...s.owned, kind + v],
      ...(kind === 'avatar' ? { avatar: v } : { frame: v }),
    }))
    if (!has) feedback('buy')
  }

  const isOn = (kind: Kind, id: string) => save[kind] === id
  const isOwned = (kind: Kind, id: string) => save.owned.includes(kind + id)
  const total = COLS.reduce((n, c) => n + c.list.length, 0)
  const ownedTotal = COLS.reduce((n, c) => n + c.list.filter(i => isOwned(c.kind, i.id) || isOn(c.kind, i.id)).length, 0)
  const bal = coinAmount(save.coins)
  const curAvatar = avatarName(save.avatar, lang), curFrame = avatarName(save.frame, lang)

  const visible = COLS.filter(c => col === 'all' || c.id === col)
  const listOf = (c: typeof COLS[number]) => c.list.filter(i => !ownedOnly || isOwned(c.kind, i.id) || isOn(c.kind, i.id))
  const shownCount = visible.reduce((n, c) => n + listOf(c).length, 0)

  const face = (c: typeof COLS[number], it: AvatarDef): FlowItem => {
    const on = isOn(c.kind, it.id), has = isOwned(c.kind, it.id)
    return {
      id: c.kind + it.id, label: avatarName(it.id, lang),
      face: (
        <span className="cx-flow__face cx-flow__face--art">
          {c.kind === 'frame' ? <Avatar avatar={save.avatar} frame={it.id} size={112} /> : <img src={it.src} alt="" draggable={false} />}
          <span className="cx-flow__scrim" style={{ opacity: .6 }} />
          <span className="cx-flow__label"><span>{avatarName(it.id, lang)}</span>
            <small>{on ? m.equipped : has ? m.owned : <span className="pg-price"><Coin tier="silver" size={14} />{it.price}</span>}</small></span>
          {(on || has) && <span className="pg-state"><span className={'cx-badge ' + (on ? 'cx-badge--solid' : 'cx-badge--success')}>{on ? m.equipped : m.owned}</span></span>}
        </span>
      ),
    }
  }

  const chips: ['all' | ColId, string][] = [['all', m.all], ...COLS.map(c => [c.id, c.name] as ['all' | ColId, string])]

  const shelf = (c: typeof COLS[number]) => {
    const all = c.list, list = listOf(c)
    const own = all.filter(i => isOwned(c.kind, i.id) || isOn(c.kind, i.id)).length
    const start = Math.max(0, list.findIndex(i => isOn(c.kind, i.id)))
    const fan = all.slice(0, 3).map(i => c.kind === 'frame'
      ? <Avatar key={i.id} frame={i.id} empty size={44} />
      : <img key={i.id} src={i.src} alt="" width={44} height={44} draggable={false} style={{ objectFit: 'contain' }} />)
    return (
      <section key={c.id} className="pg-shelf" aria-labelledby={`pg-s-${c.id}`} data-collection={c.id}>
        <div className={`cx-shelf cx-shelf--${c.tone}`}>
          <div className="cx-shelf__fan" aria-hidden="true">{fan}</div>
          <div className="cx-shelf__text">
            <span className="cx-shelf__kicker">{m[c.sub]}</span>
            <h2 id={`pg-s-${c.id}`} className="cx-shelf__title">{c.name}</h2>
            <p className="cx-shelf__meta">{m.items(all.length)} · {m.ownedOf.replace('{a}', String(own)).replace('{b}', String(all.length))}</p>
            <div className="cx-progress" role="progressbar" aria-valuemin={0} aria-valuemax={all.length} aria-valuenow={own} aria-label={`${c.name}: ${own}/${all.length}`}><div className="cx-progress__bar" style={cssv({ '--p': `${Math.round(own / all.length * 100)}%` })} /></div>
          </div>
        </div>
        {list.length === 0
          ? <p className="pg-note pg-shelf__empty">{m.emptyOwned}</p>
          : <CoverFlow key={c.id + (ownedOnly ? '-o' : '-a')} items={list.map(i => face(c, i))} rtl={rtl} label={c.name} w={150} h={170} start={start}
              onOpen={(_, i) => { const it = list[i]; if (!isOn(c.kind, it.id)) setSheet({ kind: c.kind, id: it.id, price: it.price, col: c.name }) }}
              caption={(_, i) => {
                const it = list[i]; if (!it) return null
                const on = isOn(c.kind, it.id), has = isOwned(c.kind, it.id)
                return (
                  <>
                    <h3>{avatarName(it.id, lang)}</h3>
                    <p>{c.name} · {c.kind === 'frame' ? m.kindFrame : m.kindAvatar}</p>
                    {on ? <span className="cx-badge cx-badge--solid">{m.equipped}</span>
                      : has ? <button type="button" className="cx-btn cx-btn--primary cx-btn--sm" data-store-act="equip" onClick={() => setSheet({ kind: c.kind, id: it.id, price: it.price, col: c.name })}>{m.equip}</button>
                        : <button type="button" className="cx-btn cx-btn--violet cx-btn--sm" data-store-act="buy" onClick={() => setSheet({ kind: c.kind, id: it.id, price: it.price, col: c.name })}>{m.buy} <Coin tier="silver" size={14} />{it.price}</button>}
                  </>
                )
              }} />}
      </section>
    )
  }

  return (
    <div className="pg pg-store" dir={rtl ? 'rtl' : 'ltr'}>
      <header className="cx-sh cx-sh--page">
        <div className="cx-sh__lead"><span className="cx-sh__tick" /><h1 className="cx-sh__title">{t('store')}</h1></div>
      </header>

      {/* what the player wears now and how much of the store they own */}
      <section className="cx-card cx-card--featured pg-look" aria-label={m.yourLook}>
        <Avatar avatar={save.avatar} frame={save.frame} size={112} />
        <div className="pg-look__txt">
          <span className="cx-overline">{m.yourLook}</span>
          <p className="pg-look__names">{[curAvatar, curFrame].filter(Boolean).join(' · ') || ' '}</p>
          <p className="pg-note">{m.ownedAll}: <b className="cx-num pg-best">{ownedTotal}</b> / {total}</p>
          <div className="cx-progress cx-progress--aurora" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={ownedTotal} aria-label={m.ownedAll}><div className="cx-progress__bar" style={cssv({ '--p': `${Math.round(ownedTotal / total * 100)}%` })} /></div>
        </div>
        <div className="pg-look__bal"><span className="cx-stat__label">{m.balance}</span><b className="cx-stat__value pg-bal"><Coin tier={bal.tier} size={26} />{bal.text}</b></div>
      </section>

      <div className="pg-tools">
        <div className="pg-chips" role="group" aria-label={m.collection}>
          {chips.map(([id, label]) => (
            <button key={id} type="button" className="cx-chip" aria-pressed={col === id} data-col={id} onClick={() => setCol(id)}>{label}</button>
          ))}
          <button type="button" className="cx-chip" aria-pressed={ownedOnly} data-owned-only onClick={() => setOwnedOnly(v => !v)}>{m.owned}</button>
        </div>
      </div>

      {shownCount === 0
        ? <div className="cx-empty"><h2 className="pg-h3">{m.emptyOwned}</h2><button type="button" className="cx-btn cx-btn--secondary cx-btn--sm" onClick={() => { setOwnedOnly(false); setCol('all') }}>{m.clear}</button></div>
        : visible.map(shelf)}

      {sheet && <StoreSheet sheet={sheet} save={save} lang={lang} L={L}
        onClose={() => setSheet(null)}
        onConfirm={() => { const s = sheet; setSheet(null); choose(s.kind, s.id, s.price) }} />}
    </div>
  )
}

// Buy / add-to-profile sheet: preview on the player's own picture, price, balance and balance after.
function StoreSheet({ sheet, save, lang, L, onClose, onConfirm }: { sheet: Sheet; save: Ctx['save']; lang: string; L: string; onClose: () => void; onConfirm: () => void }) {
  const m = marketText(lang), dir = L === 'AR' ? 'rtl' : 'ltr'
  const box = useRef<HTMLDivElement | null>(null)
  const has = save.owned.includes(sheet.kind + sheet.id), on = save[sheet.kind] === sheet.id
  const poor = !has && save.coins < sheet.price
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null
    box.current?.focus()
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', esc)
    return () => { window.removeEventListener('keydown', esc); opener?.focus?.() }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const name = avatarName(sheet.id, lang)
  return (
    <div className="cx cx-scrim cx-scrim--bottom app-layer pg-sheet-scrim" dir={dir} onClick={onClose}>
      <div ref={box} className="cx-sheet cx-glass app-sheet pg-sheet" role="dialog" aria-modal="true" aria-label={name} tabIndex={-1} onClick={e => e.stopPropagation()}>
        <div className="cx-sheet__grab" aria-hidden="true" />
        <div className="pg-sheet__top">
          {sheet.kind === 'frame' ? <Avatar avatar={save.avatar} frame={sheet.id} size={120} /> : <Avatar avatar={sheet.id} frame={save.frame} size={120} />}
          <div className="pg-sheet__txt">
            <span className="cx-badge cx-badge--violet">{sheet.col} · {sheet.kind === 'frame' ? m.kindFrame : m.kindAvatar}</span>
            <h2 className="pg-sheet__name">{name}</h2>
            <p className="pg-note">{m.previewOn}</p>
          </div>
        </div>
        {!has && (
          <dl className="pg-sheet__rows">
            <div><dt>{m.price}</dt><dd><CoinAmount n={sheet.price} lang={lang} size={16} /></dd></div>
            <div><dt>{m.balance}</dt><dd><CoinAmount n={save.coins} lang={lang} size={16} /></dd></div>
            {!poor && <div><dt>{m.after}</dt><dd><CoinAmount n={save.coins - sheet.price} lang={lang} size={16} /></dd></div>}
          </dl>
        )}
        {poor && <p className="pg-sheet__poor" role="alert">{m.poor}</p>}
        {has && !on && <p className="pg-note pg-sheet__has">{m.hasIt}</p>}
        <div className="pg-sheet__actions">
          {on ? <span className="cx-badge cx-badge--solid">{m.equipped}</span>
            : <button type="button" className={'cx-btn ' + (has ? 'cx-btn--primary' : 'cx-btn--violet')} data-sheet-confirm onClick={onConfirm}>{has ? m.sheetAdd : m.sheetBuy}</button>}
          <button type="button" className="cx-btn cx-btn--secondary" onClick={onClose}>{m.cancel}</button>
        </div>
      </div>
    </div>
  )
}
