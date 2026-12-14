import { useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { blobToDataUrl, squarePhoto } from '../features/photo'
import { Avatar, FRAMES, GOD_AVATARS, ZODIAC_AVATARS, avatarName } from '../features/Avatar'
import { CoinAmount } from '../features/Coin'
import { META, STREAK_BONUS, liveStreak, type Ctx } from '../features/Sections'
import { ProfileExtras, ProfileTabs, ScoreExtras, type ProfileTab } from '../features/ProfileExtras'
import { LOCALE, flagOf, readInfo, regionName } from '../features/info'
import { asLang } from '../features/legalMeta'
import { fillText, profileText } from './accountText'
import '../design/gaming.css'
import './pages.css'
import './account.css'

// Profile: who the player is (photo, frame, name, bio, country), their real numbers, milestones worked out from those numbers,
// and the two existing sections (Activity center and Wallet). Nothing here is invented: every figure is read from the player's own save.
export function ProfileView(ctx: Ctx & { ptab: ProfileTab; setPtab: (t: ProfileTab) => void }) {
  const { save, setSave, t, lang, cloud, notify, go, ptab, setPtab } = ctx
  const p = profileText(lang), L = asLang(lang), rtl = lang === 'AR'
  const pick = useRef<HTMLInputElement | null>(null)
  const [busy, setBusy] = useState(false)

  // Same upload as before: a signed-in player's photo goes to the account, otherwise it stays on this device.
  const upload = async (file?: File) => {
    if (!file) return
    setBusy(true)
    try {
      const jpeg = await squarePhoto(file)
      if (cloud.email) {
        const err = await cloud.photo(jpeg)
        notify(err ?? p.photoOk)
      } else {
        try { localStorage.setItem('cortex-photo', await blobToDataUrl(jpeg)) } catch { notify(p.photoBad); return }
        setSave(s => ({ ...s, avatar: 'photo:local' }))
        notify(p.photoOk)
      }
    } catch { notify(p.photoBad) } finally { setBusy(false); if (pick.current) pick.current.value = '' }
  }

  const info = readInfo(cloud), aka = info.aka.trim(), bio = info.bio.trim(), user = cloud.username?.trim() ?? ''
  const shown = aka || user, region = /^[A-Z]{2}$/.test(info.region) ? info.region : ''
  const since = cloud.createdAt ? (() => { try { return new Date(cloud.createdAt).toLocaleDateString(LOCALE[L], { month: 'long', year: 'numeric' }) } catch { return '' } })() : ''
  const look = [save.avatar && !save.avatar.startsWith('photo:') ? avatarName(save.avatar, lang) : '', save.frame ? avatarName(save.frame, lang) : ''].filter(Boolean).join(' · ')

  const totalBest = Object.values(save.best).reduce((a, b) => a + b, 0)
  const streakNow = liveStreak(save), streakBest = Math.max(save.bestStreak ?? 0, streakNow)
  const stats: [string, ReactNode, string][] = [
    ['brain', save.xp.toLocaleString('en-US'), p.brain],
    ['played', save.played.toLocaleString('en-US'), p.played],
    ['best', totalBest.toLocaleString('en-US'), p.bestTotal],
    ['coins', <CoinAmount key="c" n={save.coins} lang={lang} size={24} />, p.coins],
    ['streak', streakNow, p.streakNow],
    ['streakBest', streakBest, p.streakBest],
    ['days', save.days, p.daysPlayed],
  ]

  // Milestones, all worked out from the player's own save: the streak lengths that pay a bonus (STREAK_BONUS), how much of each
  // store collection is owned, and how many of the games have a best score.
  const has = (kind: 'avatar' | 'frame', id: string) => save.owned.includes(kind + id) || save[kind] === id
  const cols = [
    { id: 'mythos', name: p.mythos, n: ZODIAC_AVATARS.filter(i => has('avatar', i.id)).length, of: ZODIAC_AVATARS.length },
    { id: 'pantheon', name: p.pantheon, n: GOD_AVATARS.filter(i => has('avatar', i.id)).length, of: GOD_AVATARS.length },
    { id: 'aura', name: p.aura, n: FRAMES.filter(i => has('frame', i.id)).length, of: FRAMES.length },
  ]
  const tried = META.filter(g => (save.best[g.id] ?? 0) > 0).length
  const bar = (n: number, of: number) => ({ '--p': `${Math.min(100, Math.round((n / Math.max(1, of)) * 100))}%` }) as CSSProperties
  type Ms = { key: string; title: string; desc: string; n: number; of: number; done: boolean; note: string; badge?: string }
  const streaks: Ms[] = Object.entries(STREAK_BONUS).map(([d, bonus]) => {
    const need = Number(d), done = streakBest >= need
    return { key: 'st' + d, title: `${need} ${p.msDays}`, desc: `${fillText(p.msStreakDesc, { n: need })} · ${fillText(p.msBonus, { n: bonus })}`, n: Math.min(streakBest, need), of: need, done, note: done ? p.msReached : fillText(p.msLeft, { n: need - streakBest }) }
  })
  const owns: Ms[] = cols.map(c => ({ key: c.id, title: c.name, desc: fillText(p.msColDesc, { name: c.name }), n: c.n, of: c.of, done: c.n === c.of, note: c.n === c.of ? p.msColAll : fillText(p.msOf, { a: c.n, b: c.of }) }))
  const tryAll: Ms = { key: 'games', title: p.msGames, desc: p.msGamesDesc, n: tried, of: META.length, done: tried === META.length, note: fillText(p.msOf, { a: tried, b: META.length }) }

  const row = (m: Ms, glyph: string) => (
    <li key={m.key} className={'cx-ach cx-r--rare pa-ms' + (m.done ? ' is-done' : ' cx-ach--locked')} data-ms={m.key} data-done={m.done ? 'yes' : 'no'}>
      <span className={'cx-medal' + (m.done ? '' : ' cx-medal--locked')} style={{ '--m': '44px' } as CSSProperties} aria-hidden="true"><b className="cx-num">{m.done ? '✓' : glyph}</b></span>
      <div className="pa-ms__txt">
        <h4 className="cx-ach__title">{m.title}</h4>
        <p className="cx-ach__desc">{m.desc}</p>
        <div className="cx-progress" role="progressbar" aria-label={m.title} aria-valuemin={0} aria-valuemax={m.of} aria-valuenow={m.n}><div className="cx-progress__bar" style={bar(m.n, m.of)} /></div>
      </div>
      <span className={'cx-badge ' + (m.done ? 'cx-badge--success' : 'cx-badge--glass')}>{m.note}</span>
    </li>
  )

  return (
    <div className="pg pa pa-profile" dir={rtl ? 'rtl' : 'ltr'}>
      <header className="cx-sh cx-sh--page">
        <div className="cx-sh__lead"><span className="cx-sh__tick" /><h1 className="cx-sh__title">{t('profile')}</h1></div>
      </header>

      {/* the picture is the upload button, as before: tap it to choose a photo */}
      <section className="cx-card cx-card--hero pa-hero" aria-label={t('profile')}>
        <input ref={pick} type="file" accept="image/*" hidden onChange={e => upload(e.target.files?.[0])} />
        <button type="button" className="pa-avatar" disabled={busy} onClick={() => pick.current?.click()} aria-label={p.photo} title={p.photo}>
          <Avatar size={176} avatar={save.avatar} frame={save.frame} />
        </button>
        <div className="pa-id">
          {shown && <h2 className="pa-name" data-profile-name>{shown}</h2>}
          {aka && user && aka !== user && <p className="pa-user">{user}</p>}
          {bio && <p className="pa-bio" dir="auto">{bio}</p>}
          <ul className="pa-meta">
            {region && <li><span aria-hidden="true">{flagOf(region)}</span> {regionName(region, lang)}</li>}
            {since && <li>{p.since} <b>{since}</b></li>}
            <li data-look>{p.wearing}: <b>{look || p.noLook}</b></li>
          </ul>
          <div className="pa-actions">
            <button type="button" className="cx-btn cx-btn--secondary cx-btn--sm" disabled={busy} onClick={() => pick.current?.click()}>{p.photo}</button>
            <button type="button" className="cx-btn cx-btn--ghost cx-btn--sm" onClick={() => go('Settings')}>{p.edit}</button>
            <button type="button" className="cx-btn cx-btn--ghost cx-btn--sm" onClick={() => go('Store')}>{p.fromStore}</button>
          </div>
        </div>
      </section>

      <section aria-labelledby="pa-stats-h">
        <h2 id="pa-stats-h" className="pa-h2">{p.statsT}</h2>
        <div className="pa-stats">
          {stats.map(([id, v, label]) => (
            <div key={id} className="cx-stat" data-stat={id}>
              <div><div className="cx-stat__label">{label}</div><span className="cx-stat__value">{v}</span></div>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="pa-ms-h">
        <h2 id="pa-ms-h" className="pa-h2">{p.msT}</h2>
        <p className="pg-note pa-ms-sub">{p.msSub}</p>
        <ul className="pa-ms-list" data-milestones>
          {streaks.map(m => row(m, String(m.of)))}
          {owns.map(m => row(m, String(m.n)))}
          {row(tryAll, String(tryAll.n))}
        </ul>
      </section>

      <section className="pa-tabs">
        <ProfileTabs lang={lang} tab={ptab} setTab={setPtab} />
        {ptab === 'activity' && <ScoreExtras {...ctx} />}
        <ProfileExtras {...ctx} tab={ptab} />
      </section>
    </div>
  )
}
