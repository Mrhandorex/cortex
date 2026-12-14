import { useState } from 'react'
import { Search, X } from 'lucide-react'
import { CoverFlow, type FlowItem } from '../design/CoverFlow'
import { img, StarIcon } from '../design/parts'
import { asLang } from '../features/legalMeta'
import { flipFav } from '../features/FavStar'
import { META, todayOnline, todaySolo, type Ctx } from '../features/Sections'
import { GameTile, catOf } from './GameTile'
import { takeGamesCategory } from './gamesNav'
import { CAT_ORDER, DESC, pageText, type Cat } from './pageText'
import '../design/gaming.css'
import './pages.css'

type Filter = 'ALL' | 'FAV' | Cat

// Games page: pick a type of thinking (cover flow or chips), search by name, mark favourites.
export function GamesView({ save, setSave, open, lang, t }: Ctx) {
  const pt = pageText(lang), rtl = lang === 'AR', L = asLang(lang)
  const [filter, setFilter] = useState<Filter>(() => takeGamesCategory() ?? 'ALL')
  const [q, setQ] = useState('')
  const favs = save.favs ?? []
  const solo = todaySolo().id, onl = todayOnline().id

  const text = q.trim().toLowerCase()
  const matches = (g: typeof META[number]) =>
    (filter === 'ALL' || (filter === 'FAV' ? favs.includes(g.id) : g.tag === filter)) &&
    (!text || [g.name, DESC[g.id]?.[L] ?? '', pt.cat[catOf(g.tag)]].some(s => s.toLowerCase().includes(text)))
  const groups = CAT_ORDER.map(c => ({ c, list: META.filter(g => g.tag === c && matches(g)) })).filter(x => x.list.length > 0)
  const total = groups.reduce((n, x) => n + x.list.length, 0)

  const count = (c: Cat) => META.filter(g => g.tag === c).length
  const items: FlowItem[] = CAT_ORDER.map(c => ({
    id: c, label: pt.cat[c],
    face: <span className="cx-flow__face"><img src={img(`games/${META.find(g => g.tag === c)!.id}.webp`)} alt="" draggable={false} /><span className="cx-flow__scrim" />
      <span className="cx-flow__label"><span>{pt.cat[c]}</span><small>{pt.count(count(c))}</small></span></span>,
  }))
  const start = Math.max(0, CAT_ORDER.indexOf(filter as Cat))

  const chip = (id: Filter, label: string, n?: number) => (
    <button key={id} type="button" className="cx-chip" aria-pressed={filter === id} onClick={() => setFilter(id)} data-filter={id}>
      {id === 'FAV' && <StarIcon filled={filter === id} size={15} />}{label}{n !== undefined && <span className="pg-chip__n cx-num">{n}</span>}
    </button>
  )

  return (
    <div className="pg pg-games" dir={rtl ? 'rtl' : 'ltr'}>
      <header className="cx-sh cx-sh--page">
        <div className="cx-sh__lead"><span className="cx-sh__tick" /><div><h1 className="cx-sh__title">{t('games')}</h1><p className="cx-sh__sub">{pt.count(META.length)}</p></div></div>
      </header>

      <CoverFlow items={items} rtl={rtl} label={pt.categories} w={168} h={196} start={start}
        onOpen={it => setFilter(it.id as Cat)}
        caption={(it) => <><h3>{it.label}</h3><p>{pt.count(count(it.id as Cat))}</p>
          <button type="button" className="cx-btn cx-btn--secondary cx-btn--sm" onClick={() => setFilter(it.id as Cat)}>{pt.openCat}</button></>} />

      <div className="pg-tools">
        <div className="cx-input-wrap pg-search">
          <Search size={18} aria-hidden="true" />
          <input className="cx-input" type="search" value={q} onChange={e => setQ(e.target.value)} placeholder={pt.search} aria-label={pt.search} enterKeyHint="search" />
        </div>
        <div className="pg-chips" role="group" aria-label={pt.categories}>
          {chip('ALL', pt.all, META.length)}
          {CAT_ORDER.map(c => chip(c, pt.cat[c], count(c)))}
          {chip('FAV', pt.favourites, favs.filter(id => META.some(m => m.id === id)).length)}
        </div>
      </div>

      <p className="pg-found" aria-live="polite">{pt.results(total)}</p>

      {groups.map(({ c, list }) => (
        <section key={c} className="pg-group" aria-labelledby={`pg-g-${c}`}>
          <div className="cx-sh"><div className="cx-sh__lead"><span className="cx-sh__tick" /><h2 id={`pg-g-${c}`} className="cx-sh__title pg-cat-title" data-cat={c}>{pt.cat[c]}</h2><span className="cx-badge">{pt.count(list.length)}</span></div></div>
          <div className="cx-grid pg-grid">
            {list.map(g => (
              <GameTile key={g.id} g={g} lang={lang} best={save.best[g.id] ?? 0} daily={g.id === solo ? 'solo' : g.id === onl ? 'online' : null}
                fav={favs.includes(g.id)} onOpen={() => open(g.id)} onFav={() => setSave(o => ({ ...o, favs: flipFav(o.favs, g.id) }))} />
            ))}
          </div>
        </section>
      ))}

      {total === 0 && (
        <div className="cx-empty">
          <span className="cx-empty__icon">{filter === 'FAV' && !text ? <StarIcon size={28} /> : <Search size={28} aria-hidden="true" />}</span>
          <h2 className="pg-h3">{filter === 'FAV' && !text ? pt.noFav : pt.noResult}</h2>
          {filter === 'FAV' && !text && <p className="pg-note">{pt.noFavHint}</p>}
          <button type="button" className="cx-btn cx-btn--secondary cx-btn--sm" onClick={() => { setQ(''); setFilter('ALL') }}><X size={14} aria-hidden="true" /> {pt.clear}</button>
        </div>
      )}
    </div>
  )
}
