import { useState } from 'react'
import { META, type Ctx } from './Sections'
import { Avatar, AVATARS, FRAMES, LEGACY_AVATARS } from './Avatar'
import { asLang } from './Legal'
import { GameCover } from './GameCover'
import { Coin, coinName, coinText, UNIT, type Tier } from './Coin'

// Profile page, below the statistics: Activity center and Wallet.
const EN = {
  share: 'Share profile', shareText: 'Send your CORTEX score to your friends.', shareMsg: 'CORTEX: {coins} in my wallet and a total best score of {best}. Come and beat me!', copied: 'Message copied.',
  tabActivity: 'Activity center',
  tabWallet: 'Wallet',
  fav: 'Favourite games',
  favHint: 'Tap the star to add or remove a favourite.',
  timeT: 'Time spent per game',
  noTime: 'No play time recorded yet.',
  total: 'Total',
  bestT: 'Best score per game',
  coins: 'Coins',
  coinsSub: 'Silver is the base coin: 1 Gold = 1,000 Silver and 1 Platinum = 1,000 Gold.',
  icons: 'Icons',
  frames: 'Frames',
  none: 'Nothing bought yet.',
  equipped: 'Equipped',
  openStore: 'Open the store',
  uh: 'h',
  um: 'min',
  us: 's',
}
type Str = typeof EN
type Lang4 = ReturnType<typeof asLang>
const S: Record<Lang4, Str> = {
  EN,
  FR: { share: 'Partager le profil', shareText: 'Envoyez votre score CORTEX à vos amis.', shareMsg: 'CORTEX : {coins} dans mon portefeuille et un total de meilleurs scores de {best}. Venez me battre !', copied: 'Message copié.', tabActivity: 'Centre d’activité', tabWallet: 'Portefeuille', fav: 'Jeux préférés', favHint: 'Touchez l’étoile pour ajouter ou retirer un jeu préféré.', timeT: 'Temps passé sur chaque jeu', noTime: 'Aucun temps de jeu enregistré pour l’instant.', total: 'Total', bestT: 'Meilleur score pour chaque jeu', coins: 'Coins', coinsSub: 'L’argent est la pièce de base : 1 Or = 1 000 Argent et 1 Platine = 1 000 Or.', icons: 'Icônes', frames: 'Cadres', none: 'Rien d’acheté pour l’instant.', equipped: 'Équipé', openStore: 'Ouvrir la boutique', uh: 'h', um: 'min', us: 's' },
  ES: { share: 'Compartir perfil', shareText: 'Envía tu puntuación de CORTEX a tus amigos.', shareMsg: 'CORTEX: {coins} en mi cartera y una suma de mejores puntuaciones de {best}. ¡Ven a ganarme!', copied: 'Mensaje copiado.', tabActivity: 'Centro de actividad', tabWallet: 'Cartera', fav: 'Juegos favoritos', favHint: 'Toca la estrella para añadir o quitar un favorito.', timeT: 'Tiempo dedicado a cada juego', noTime: 'Aún no hay tiempo de juego registrado.', total: 'Total', bestT: 'Mejor puntuación de cada juego', coins: 'Monedas', coinsSub: 'La plata es la moneda base: 1 Oro = 1.000 Plata y 1 Platino = 1.000 Oro.', icons: 'Iconos', frames: 'Marcos', none: 'Aún no has comprado nada.', equipped: 'Equipado', openStore: 'Abrir la tienda', uh: 'h', um: 'min', us: 's' },
  AR: { share: 'مشاركة الملف الشخصي', shareText: 'أرسل نتيجتك في CORTEX إلى أصدقائك.', shareMsg: 'CORTEX: {coins} في محفظتي ومجموع أفضل النتائج {best}. تعال وتحدَّني!', copied: 'تم نسخ الرسالة.', tabActivity: 'مركز النشاط', tabWallet: 'المحفظة', fav: 'الألعاب المفضلة', favHint: 'اضغط النجمة لإضافة لعبة إلى المفضلة أو إزالتها.', timeT: 'الوقت المقضي في كل لعبة', noTime: 'لا يوجد وقت لعب مسجّل بعد.', total: 'المجموع', bestT: 'أفضل نتيجة لكل لعبة', coins: 'العملات', coinsSub: 'الفضة هي العملة الأساسية: 1 ذهب = 1000 فضة و1 بلاتين = 1000 ذهب.', icons: 'الأيقونات', frames: 'الإطارات', none: 'لم تشترِ شيئًا بعد.', equipped: 'مُفعّل', openStore: 'افتح المتجر', uh: 'س', um: 'د', us: 'ث' },
}

type P = Ctx & { s: Str; L: Lang4 }
const fmtTime = (sec: number, s: Str) =>
  sec < 60 ? `${sec} ${s.us}` : sec < 3600 ? `${Math.floor(sec / 60)} ${s.um}` : `${Math.floor(sec / 3600)} ${s.uh} ${String(Math.floor((sec % 3600) / 60)).padStart(2, '0')} ${s.um}`


export function ProfileExtras(ctx: Ctx) {
  const L = asLang(ctx.lang), s = S[L]
  const [tab, setTab] = useState<'activity' | 'wallet'>('activity')
  const p: P = { ...ctx, s, L }
  const share = async () => {
    // the name is optional: signed in it lives in the account details, otherwise in this browser
    let who = ''
    try { who = String((ctx.cloud.email ? ctx.cloud.meta?.name : JSON.parse(localStorage.getItem('cortex-info-v1') || '{}').name) ?? '').trim() } catch { /* no name */ }
    const total = Object.values(ctx.save.best).reduce((a, b) => a + b, 0)
    const text = (who ? who + ' — ' : '') + s.shareMsg.replace('{coins}', coinText(ctx.save.coins, L)).replace('{best}', String(total))
    const url = location.origin
    try { if (navigator.share) { await navigator.share({ title: 'CORTEX', text, url }); return } } catch (e) { if ((e as Error).name === 'AbortError') return }
    try { await navigator.clipboard.writeText(`${text} ${url}`); ctx.notify(s.copied) } catch { ctx.notify(url) }
  }
  return (
    <>
      <section className="st-card st-line">
        <div><h3>{s.share}</h3><p className="st-note">{s.shareText}</p></div>
        <button className="secondary-button" onClick={share}>{s.share}</button>
      </section>
      <div className="st-tabs" role="tablist">
        <button role="tab" aria-selected={tab === 'activity'} className={'st-tab' + (tab === 'activity' ? ' on' : '')} onClick={() => setTab('activity')}>{s.tabActivity}</button>
        <button role="tab" aria-selected={tab === 'wallet'} className={'st-tab' + (tab === 'wallet' ? ' on' : '')} onClick={() => setTab('wallet')}>{s.tabWallet}</button>
      </div>
      {tab === 'activity' ? <ActivityTab {...p} /> : <WalletTab {...p} />}
    </>
  )
}

function ActivityTab({ save, setSave, s }: P) {
  const favs = save.favs ?? []
  const time = save.time ?? {}
  const toggle = (id: string) => setSave(o => { const f = o.favs ?? []; return { ...o, favs: f.includes(id) ? f.filter(x => x !== id) : [...f, id] } })
  const byFav = [...META].sort((a, b) => Number(favs.includes(b.id)) - Number(favs.includes(a.id)))
  const maxT = Math.max(1, ...META.map(g => time[g.id] ?? 0))
  const sumT = META.reduce((a, g) => a + (time[g.id] ?? 0), 0)
  return (
    <>
      <section className="st-card">
        <h3>{s.fav}</h3>
        <p className="st-note">{s.favHint}</p>
        {byFav.map(g => {
          const on = favs.includes(g.id)
          return (
            <div key={g.id} className="st-row">
              <div className="st-orb">{g.icon}<GameCover id={g.id} /></div>
              <div className="st-grow"><strong>{g.name}</strong><small>{g.tag}</small></div>
              <button className={'st-star' + (on ? ' on' : '')} aria-pressed={on} aria-label={g.name} onClick={() => toggle(g.id)}>{on ? '★' : '☆'}</button>
            </div>
          )
        })}
      </section>

      <section className="st-card">
        <h3>{s.timeT}</h3>
        {sumT === 0 && <p className="st-note">{s.noTime}</p>}
        {META.map(g => {
          const v = time[g.id] ?? 0
          return (
            <div key={g.id} className="st-row">
              <div className="st-orb">{g.icon}<GameCover id={g.id} /></div>
              <div className="st-grow"><strong>{g.name}</strong><div className="st-bar"><span style={{ width: `${(v / maxT) * 100}%` }} /></div></div>
              <b className="st-val">{v ? fmtTime(v, s) : '—'}</b>
            </div>
          )
        })}
        {sumT > 0 && <p className="st-total">{s.total}: <b>{fmtTime(sumT, s)}</b></p>}
      </section>

      <section className="st-card">
        <h3>{s.bestT}</h3>
        {META.map(g => (
          <div key={g.id} className="st-row">
            <div className="st-orb">{g.icon}<GameCover id={g.id} /></div>
            <div className="st-grow"><strong>{g.name}</strong></div>
            <b className="st-val">{save.best[g.id] ?? '—'}</b>
          </div>
        ))}
      </section>
    </>
  )
}

function WalletTab({ save, go, s, L }: P) {
  const icons = save.owned.filter(o => o.startsWith('avatar')).map(o => o.slice(6)).filter(id => AVATARS.some(a => a.id === id) || LEGACY_AVATARS.includes(id))
  const frames = save.owned.filter(o => o.startsWith('frame')).map(o => o.slice(5)).filter(id => FRAMES.some(f => f.id === id))
  return (
    <>
      <section className="st-card">
        <h3>{s.coins}</h3>
        <div className="st-purse">
          {([['platinum', Math.floor(save.coins / UNIT.platinum)], ['gold', Math.floor((save.coins % UNIT.platinum) / UNIT.gold)], ['silver', save.coins % UNIT.gold]] as [Tier, number][]).map(([tier, n]) => (
            <div key={tier} className={'st-purse-item' + (n ? '' : ' zero')}>
              <Coin tier={tier} size={72} />
              <b>{n}</b>
              <small>{coinName(L, tier)}</small>
            </div>
          ))}
        </div>
        <p className="st-note">{s.coinsSub}</p>
      </section>

      <section className="st-card">
        <h3>{s.icons} <small>{icons.length} / {AVATARS.length}</small></h3>
        {icons.length === 0
          ? <p className="st-note">{s.none}</p>
          : <div className="st-items">{icons.map(id => (
              <div key={id} className={'st-item' + (save.avatar === id ? ' on' : '')}>
                <Avatar size={84} avatar={id} />
                {save.avatar === id && <small>{s.equipped}</small>}
              </div>
            ))}</div>}
      </section>

      <section className="st-card">
        <h3>{s.frames} <small>{frames.length} / {FRAMES.length}</small></h3>
        {frames.length === 0
          ? <p className="st-note">{s.none}</p>
          : <div className="st-items">{frames.map(id => (
              <div key={id} className={'st-item' + (save.frame === id ? ' on' : '')}>
                <Avatar size={84} frame={id} empty />
                {save.frame === id && <small>{s.equipped}</small>}
              </div>
            ))}</div>}
      </section>

      <button className="secondary-button" onClick={() => go('Store')}>{s.openStore}</button>
    </>
  )
}
