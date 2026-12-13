import { useEffect, useRef, useState } from 'react'
import { useSwipeBack } from './lib/useSwipeBack'
import { Brain, House, Trophy, Medal, Target, Store, UserRound, Sparkles, Play, ChevronRight, Zap, Menu, X, Settings as SettingsIcon } from 'lucide-react'
import { GAMES, type Lang } from './games'
import { useCloud } from './features/cloud'
import { SidebarAuth, AuthGate } from './features/Auth'
import { SettingsPage } from './features/Settings'
import { ProfileExtras, ProfileTabs, ScoreExtras, type ProfileTab } from './features/ProfileExtras'
import { InstallButton } from './features/Install'
import { applyPrefs, feedback } from './features/prefs'
import { ShareCard, captureRef, useReferralClaim } from './features/Referral'
import { Coin, CoinAmount, coinAmount } from './features/Coin'
import { Avatar, FRAMES } from './features/Avatar'
import { GameCover } from './features/GameCover'
import { FAV_EVENT, FavCtx, FavStar, flipFav } from './features/FavStar'
import { readActivity, recordActivity, touchSince } from './features/activity'
import { LegalPage, LEGAL_LINKS, asLang } from './features/Legal'
import { useSave, applyResult, nextStreak, streakBonus, EMPTY, GamesPage, CompetePage, RankingPage, StorePage, ProfilePage } from './features/Sections'

type GameId = keyof typeof GAMES
// Same limits as submit_score on the server (supabase/harden.sql): one round can never send more.
const SCORE_CAP: Record<GameId, number> = { connect: 80, 'odd-one-out': 2000, 'pattern-master': 3000, 'memory-flash': 5000, matchstick: 3000, 'water-pour': 3000, 'riddle-lab': 2000, 'mini-sudoku': 3000, 'drop-four': 500, 'dots-boxes': 500, 'memory-duel': 500, 'cube-net': 2000 }
const translations: Record<string, Record<string, string>> = {
  EN: { play: 'Play now', daily: 'Daily challenge', games: 'Games', compete: 'Compete', ranking: 'Ranking', store: 'Store', profile: 'Profile', settings: 'Settings', connect: 'Connect Logic', subtitle: 'Connect matching colors. Fill the board with clear paths.', level: 'LEVEL 01', moves: 'MOVES', best: 'BEST TIME', hint: 'Hint', reset: 'Reset', completed: 'Puzzle solved!', completedSub: 'Beautiful thinking. Your mind is in motion.', next: 'Next level', choose: 'Choose a game', featured: 'FEATURED PUZZLE', welcome: 'Good afternoon, thinker.', streak: 'DAY STREAK', score: 'BRAIN SCORE', coins: 'MIND COINS', dailyTitle: 'A fresh challenge is waiting', dailySub: 'A new puzzle every day.', how: 'HOW TO PLAY', howText: 'Tap a colored dot, then tap adjacent squares to draw a path to its matching dot. Paths cannot cross.', hintUsed: 'Hint used — follow the highlighted route.', resetDone: 'Board reset.', language: 'Language', menu: 'Menu', install: 'Install the app', streakDays: 'day streak', goal: 'DAILY GOAL', thisWeek: 'this week', noWeek: 'Play to grow it this week', earnMore: 'Earn more by playing', streakDone: 'Done for today ✓', streakKeep: 'Play today to keep it', streakStart: 'Finish a game to start', daysWord: 'days', bestLbl: 'Your best', coming: 'Coming soon', locked: 'In development', progress: 'Your progress', shopText: 'Cosmetics and puzzle packs are coming in the next release.' },
  FR: { play: 'Jouer', daily: 'Défi du jour', games: 'Jeux', compete: 'Compétition', ranking: 'Classement', store: 'Boutique', profile: 'Profil', settings: 'Paramètres', connect: 'Connexion logique', subtitle: 'Reliez les couleurs identiques sans croiser les chemins.', level: 'NIVEAU 01', moves: 'COUPS', best: 'MEILLEUR TEMPS', hint: 'Indice', reset: 'Recommencer', completed: 'Énigme résolue !', completedSub: 'Bravo. Votre esprit est en mouvement.', next: 'Niveau suivant', choose: 'Choisir un jeu', featured: 'ÉNIGME À LA UNE', welcome: 'Bonjour, penseur.', streak: 'JOURS DE SUITE', score: 'SCORE CÉRÉBRAL', coins: 'MIND COINS', dailyTitle: 'Un nouveau défi vous attend', dailySub: 'Une nouvelle énigme chaque jour.', how: 'COMMENT JOUER', howText: 'Touchez un point coloré, puis les cases adjacentes pour rejoindre son point correspondant. Les chemins ne peuvent pas se croiser.', hintUsed: 'Indice utilisé.', resetDone: 'Plateau réinitialisé.', language: 'Langue', menu: 'Menu', install: 'Installer l’application', streakDays: 'jours de suite', goal: 'OBJECTIF DU JOUR', thisWeek: 'cette semaine', noWeek: 'Jouez pour le faire grimper', earnMore: 'Gagnez-en plus en jouant', streakDone: 'Fait pour aujourd’hui ✓', streakKeep: 'Jouez aujourd’hui pour la garder', streakStart: 'Terminez une partie pour commencer', daysWord: 'jours', bestLbl: 'Votre record', coming: 'Bientôt disponible', locked: 'En développement', progress: 'Votre progression', shopText: 'Les éléments cosmétiques et packs arrivent bientôt.' },
  ES: { play: 'Jugar', daily: 'Desafío diario', games: 'Juegos', compete: 'Competir', ranking: 'Ranking', store: 'Tienda', profile: 'Perfil', settings: 'Ajustes', connect: 'Conexión lógica', subtitle: 'Conecta los mismos colores sin cruzar los caminos.', level: 'NIVEL 01', moves: 'MOVIMIENTOS', best: 'MEJOR TIEMPO', hint: 'Pista', reset: 'Reiniciar', completed: '¡Puzzle resuelto!', completedSub: 'Excelente. Tu mente está en movimiento.', next: 'Siguiente nivel', choose: 'Elegir juego', featured: 'PUZZLE DESTACADO', welcome: 'Buenas tardes, pensador.', streak: 'DÍAS SEGUIDOS', score: 'PUNTUACIÓN MENTAL', coins: 'MIND COINS', dailyTitle: 'Te espera un nuevo desafío', dailySub: 'Un nuevo puzzle cada día.', how: 'CÓMO JUGAR', howText: 'Toca un punto de color y luego las casillas adyacentes para llegar al punto correspondiente. Los caminos no pueden cruzarse.', hintUsed: 'Pista utilizada.', resetDone: 'Tablero reiniciado.', language: 'Idioma', menu: 'Menú', install: 'Instalar la app', streakDays: 'días seguidos', goal: 'META DIARIA', thisWeek: 'esta semana', noWeek: 'Juega para hacerla crecer', earnMore: 'Gana más jugando', streakDone: 'Hecho por hoy ✓', streakKeep: 'Juega hoy para mantenerla', streakStart: 'Termina una partida para empezar', daysWord: 'días', bestLbl: 'Tu récord', coming: 'Próximamente', locked: 'En desarrollo', progress: 'Tu progreso', shopText: 'Los elementos cosméticos y paquetes llegarán pronto.' },
  AR: { play: 'العب الآن', daily: 'تحدي اليوم', games: 'الألعاب', compete: 'المنافسة', ranking: 'الترتيب', store: 'المتجر', profile: 'الملف الشخصي', settings: 'الإعدادات', connect: 'الربط المنطقي', subtitle: 'اربط الألوان المتطابقة دون تقاطع المسارات.', level: 'المستوى 01', moves: 'الحركات', best: 'أفضل وقت', hint: 'تلميح', reset: 'إعادة', completed: 'تم حل اللغز!', completedSub: 'أحسنت. عقلك في حركة مستمرة.', next: 'المستوى التالي', choose: 'اختر لعبة', featured: 'لغز مميز', welcome: 'مرحباً أيها المفكر.', streak: 'أيام متتالية', score: 'نقاط الذكاء', coins: 'عملات مايند', dailyTitle: 'تحدٍ جديد بانتظارك', dailySub: 'لغز جديد كل يوم.', how: 'طريقة اللعب', howText: 'اضغط على نقطة ملونة، ثم على المربعات المتجاورة لرسم مسار نحو النقطة المطابقة. لا يمكن للمسارات أن تتقاطع.', hintUsed: 'تم استخدام التلميح.', resetDone: 'تمت إعادة اللوحة.', language: 'اللغة', menu: 'القائمة', install: 'ثبّت التطبيق', streakDays: 'أيام متتالية', goal: 'هدف اليوم', thisWeek: 'هذا الأسبوع', noWeek: 'العب لترفعها هذا الأسبوع', earnMore: 'اكسب المزيد باللعب', streakDone: 'أنجزت يومك ✓', streakKeep: 'العب اليوم لتحافظ عليها', streakStart: 'أنهِ لعبة لتبدأ السلسلة', daysWord: 'أيام', bestLbl: 'أفضل سلسلة', coming: 'قريباً', locked: 'قيد التطوير', progress: 'تقدمك', shopText: 'ستتوفر العناصر التجميلية وحزم الألغاز في التحديث القادم.' }
}

// Headings of the two groups of games on the home page.
const HG = {
  multi: { eyebrow: { EN: 'MULTIPLAYER', FR: 'MULTIJOUEUR', ES: 'MULTIJUGADOR', AR: 'متعدد اللاعبين' }, title: { EN: 'Multiplayer games', FR: 'Jeux multijoueurs', ES: 'Juegos multijugador', AR: 'ألعاب متعددة اللاعبين' } },
  solo: { eyebrow: { EN: 'SOLO', FR: 'SOLO', ES: 'INDIVIDUAL', AR: 'فردي' }, title: { EN: 'Single-player games', FR: 'Jeux en solo', ES: 'Juegos individuales', AR: 'ألعاب فردية' } },
} as const

function App() {
  const [lang, setLang] = useState('EN')
  // Direct links: /#privacy and /#terms open the legal pages.
  const tabFromHash = () => (location.hash === '#privacy' ? 'Privacy' : location.hash === '#terms' ? 'Terms' : 'Home')
  const [activeTab, setActiveTab] = useState(tabFromHash)
  useEffect(() => {
    const on = () => { const t = tabFromHash(); if (t !== 'Home') { setActiveTab(t); setActiveGame(null); window.scrollTo(0, 0) } }
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  const [mobileMenu, setMobileMenu] = useState(false)
  const [save, setSave] = useSave()
  const isFav = (id: string) => (save.favs ?? []).includes(id)
  const toggleFav = (id: string) => setSave(o => ({ ...o, favs: flipFav(o.favs, id) }))
  const cloud = useCloud(r => setSave(s => r ? { ...s, coins: r.coins, xp: r.xp, played: r.played, best: r.best, owned: r.owned, avatar: r.avatar, frame: r.frame, days: r.days ?? s.days, streak: r.streak ?? s.streak, bestStreak: r.best_streak ?? s.bestStreak, lastDay: r.last_day ?? s.lastDay, progress: r.progress ?? s.progress } : EMPTY))
  const coins = save.coins
  const [toast, setToast] = useState('')
  const [ptab, setPtab] = useState<ProfileTab>('activity')
  const [activeGame, setActiveGame] = useState<GameId | null>(null)
  // Back goes one page at a time. Every change of page (tab and open game) is remembered; going back returns to the page before.
  // A move to the page that is on top of the memory counts as going back (so the on-screen Back buttons and menu clicks stay consistent).
  type Page = { tab: string; game: GameId | null }
  const trail = useRef<Page[]>([]), here = useRef<Page>({ tab: activeTab, game: activeGame }), backing = useRef(false)
  useEffect(() => {
    const prev = here.current
    if (prev.tab === activeTab && prev.game === activeGame) return
    here.current = { tab: activeTab, game: activeGame }
    if (backing.current) { backing.current = false; return }
    const top = trail.current[trail.current.length - 1]
    if (top && top.tab === activeTab && top.game === activeGame) trail.current.pop()
    else { trail.current.push(prev); if (trail.current.length > 40) trail.current.shift() }
  }, [activeTab, activeGame])
  const goBack = () => {
    let prev = trail.current.pop()
    while (prev && prev.tab === here.current.tab && prev.game === here.current.game) prev = trail.current.pop()
    if (!prev) { if (here.current.tab !== 'Home' || here.current.game) prev = { tab: 'Home', game: null }; else return } // nothing before: the first page is Home
    backing.current = true
    setActiveTab(prev.tab); setActiveGame(prev.game); window.scrollTo(0, 0)
    if (location.hash) history.replaceState(null, '', location.pathname)
  }
  // swipe right = back: close the menu, else the open game's own Back button (it steps back inside the game), else the previous page (not while a dialog is open)
  useSwipeBack(() => {
    if (document.querySelector('[role="dialog"]')) return
    if (mobileMenu) { setMobileMenu(false); return }
    const b = document.querySelector<HTMLButtonElement>('.mg-bar button[data-back]')
    if (b) { b.click(); return }
    goBack()
  })
  const t = (id: string) => translations[lang][id] || id
  const L4 = asLang(lang)
  // A round starts when a game opens and again after each result (replay or next level): the server checks every score against the time played.
  useEffect(() => { if (activeGame && cloud.email) void cloud.startGame(activeGame) }, [activeGame, cloud.email]) // eslint-disable-line react-hooks/exhaustive-deps
  // Time spent in each game: counted while a game is open and this tab is visible, saved every 10 seconds and when the game closes.
  useEffect(() => {
    if (!activeGame) return
    let pending = 0
    const flush = () => {
      if (!pending) return
      const n = pending; pending = 0
      setSave(s => ({ ...s, time: { ...s.time, [activeGame]: (s.time?.[activeGame] ?? 0) + n } }))
    }
    const tick = window.setInterval(() => { if (document.visibilityState === 'visible') { pending += 1; if (pending >= 10) flush() } }, 1000)
    return () => { window.clearInterval(tick); flush() }
  }, [activeGame]) // eslint-disable-line react-hooks/exhaustive-deps
  const [activity, setActivity] = useState(readActivity)
  const framed = FRAMES.some(f => f.id === save.frame) // top bar shows the whole frame when one is equipped
  const rtl = lang === 'AR'

  const toastTimer = useRef(0)
  const notify = (message: string) => {
    setToast(message)
    window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToast(''), 2300)
  }
  // the favourite star (cover, inside a game, profile) says what it did
  useEffect(() => {
    const h = (e: Event) => notify(String((e as CustomEvent).detail ?? ''))
    window.addEventListener(FAV_EVENT, h)
    return () => window.removeEventListener(FAV_EVENT, h)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(captureRef, [])
  useEffect(touchSince, [])
  useEffect(() => { applyPrefs() }, [])
  useReferralClaim(cloud, lang, notify)

  const navItems = [
    { id: 'Home', label: 'Home', icon: House },
    { id: 'Games', label: t('games'), icon: Target },
    { id: 'Compete', label: t('compete'), icon: Trophy },
    { id: 'Ranking', label: t('ranking'), icon: Medal },
    { id: 'Store', label: t('store'), icon: Store },
    { id: 'Profile', label: t('profile'), icon: UserRound },
    { id: 'Settings', label: t('settings'), icon: SettingsIcon },
  ]

  const ActiveGame = activeGame ? GAMES[activeGame] : null
  const ctx = {
    save, setSave, t, lang, setLang, notify, cloud,
    go: (tab: string) => { setActiveTab(tab); setActiveGame(null); window.scrollTo(0, 0) },
    open: (id: string) => {
      setActiveTab('Home')
      setActiveGame(id as GameId)
    },
  }

  // The app opens only for signed-in players (when the online service is configured).
  if (cloud.enabled && !cloud.ready) return <div className="gate" aria-busy="true"><img src={`${import.meta.env.BASE_URL ?? '/'}favicon.svg`} width={56} height={56} alt="" /></div>
  if (cloud.enabled && !cloud.email) return <AuthGate cloud={cloud} lang={lang} setLang={setLang} />

  return (
    <div className={`app-shell ${rtl ? 'rtl' : ''}`}>
      <aside className={`sidebar ${mobileMenu ? 'open' : ''}`}>
        <div className="brand">
          <Brain className="brand-logo" size={36} color="url(#cortex-grad)" strokeWidth={2.2} aria-hidden="true" />
          <img className="brand-wordmark" src={`${import.meta.env.BASE_URL ?? '/'}brand/cortex-wordmark.png`} alt="CORTEX" />
          <button className="mobile-close icon-button" onClick={() => setMobileMenu(false)} aria-label="Close menu"><X size={18}/></button>
        </div>
        <div className="sidebar-label">{t('menu')}</div>
        <nav>
          {navItems.map(item => {
            const Icon = item.icon
            return <button key={item.id} className={`nav-item ${activeTab === item.id ? 'active' : ''}`} onClick={() => { setActiveTab(item.id); setActiveGame(null); setMobileMenu(false); if (location.hash) history.replaceState(null, '', location.pathname) }}>
              <Icon size={18} /><span>{item.id === 'Home' ? 'Home' : item.label}</span>{item.id === 'Compete' && <span className="nav-live">LIVE</span>}
            </button>
          })}
        </nav>
        <div className="sidebar-bottom">
          <InstallButton lang={lang} />
          <SidebarAuth cloud={cloud} lang={lang} onOpen={() => setMobileMenu(false)} />
          {/* gradient shared by the Home icon: same colours as the CORTEX logo */}
          <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true"><defs>
            <linearGradient id="cortex-grad" gradientUnits="userSpaceOnUse" x1="2" y1="2" x2="22" y2="22">
              <stop offset="0" stopColor="#35d6e8" /><stop offset=".55" stopColor="#a78bfa" /><stop offset="1" stopColor="#f5b94c" />
            </linearGradient>
          </defs></svg>
          <div className="sidebar-legal" onClick={() => setMobileMenu(false)}><a href="#privacy">{LEGAL_LINKS[asLang(lang)].privacy}</a><span>·</span><a href="#terms">{LEGAL_LINKS[asLang(lang)].terms}</a></div>
          <div className="sidebar-footer"><span className="status-dot"/> CORTEX v0.1.0 <span>•</span> Preview</div>
        </div>
      </aside>

      {mobileMenu && <button className="scrim" onClick={() => setMobileMenu(false)} aria-label="Close menu" />}

      <main className="main-area">
        <header className="topbar">
          <button className="mobile-menu icon-button" onClick={() => setMobileMenu(true)} aria-label="Open menu"><Menu size={20}/></button>
          <div className="breadcrumb"><span>Workspace</span><ChevronRight size={14}/><strong>{activeTab}</strong></div>
          <div className="top-actions">
            <div className="coin-pill"><CoinAmount n={coins} lang={lang} size={22} /></div>
            <select value={lang} onChange={e => setLang(e.target.value)} aria-label={t('language')} className="language-select">
              <option value="EN">EN</option><option value="FR">FR</option><option value="ES">ES</option><option value="AR">عربي</option>
            </select>
            <button className={'avatar-button' + (framed ? ' framed' : '')} aria-label="Profile" onClick={() => { setActiveTab('Profile'); setActiveGame(null) }} style={{ padding: 0, border: 0, background: 'none', width: framed ? 56 : 48, height: framed ? 56 : 48 }}><Avatar bare={!framed} size={framed ? 72 : 48} avatar={save.avatar} frame={save.frame} /></button>
          </div>
        </header>

        <div className="content-wrap">
          {activeTab === 'Home' && ActiveGame && <section className="game-panel">
            <FavCtx.Provider value={{ on: isFav(activeGame as string), toggle: () => toggleFav(activeGame as string), lang }}>
            <ActiveGame
              lang={lang.toLowerCase() as Lang}
              onExit={goBack}
              progress={save.progress?.[activeGame as string] ?? 0}
              signedIn={!!cloud.email}
              claimOnline={(id, est) => {
                setActivity(recordActivity(est))
                feedback('done')
                cloud.claimOnline(id).then(err => { if (err) notify(err) })
              }}
              onProgress={n => {
                const id = activeGame as string
                setSave(s => ({ ...s, progress: { ...s.progress, [id]: Math.max(s.progress?.[id] ?? 0, n) } }))
                if (cloud.email) cloud.saveProgress(id, n)
              }}
              onComplete={({ score, coins: earned }) => {
                // Streak bonus is added on the first finished game of a new day (same rule on the server).
                setActivity(recordActivity(score))
                feedback('done')
                const bonus = streakBonus(save), msg = bonus ? `🔥 ${nextStreak(save)} ${t('streakDays')}! +${earned + bonus} MIND` : earned > 0 ? `+${earned} MIND` : ''
                if (cloud.email) cloud.submit(activeGame as GameId, Math.min(score, SCORE_CAP[activeGame as GameId])).then(err => { if (err) notify(err); else if (msg) notify(msg); void cloud.startGame(activeGame as GameId) })
                else { setSave(s => applyResult(s, activeGame as GameId, score, earned)); if (msg) notify(msg) }
              }}
            />
            </FavCtx.Provider>
          </section>}

          {activeTab === 'Home' && !ActiveGame && <>
            <section className="welcome-row">
              <div><div className="eyebrow"><Sparkles size={14}/> YOUR DAILY MINDSET</div><h1>{t('welcome')}</h1><p>Small challenges. Sharper thinking. Better every day.</p></div>
            </section>
            <section className="stats-grid">
              <div className="stat-card"><div className="stat-icon cyan"><Zap size={18}/></div><div><small>{t('score')}</small><strong>{save.xp.toLocaleString('en-US')}</strong>{activity.weekXp > 0 ? <span className="stat-trend">↑ +{activity.weekXp.toLocaleString('en-US')} {t('thisWeek')}</span> : <span className="stat-muted">{t('noWeek')}</span>}</div></div>
              <div className="stat-card"><div className="stat-icon amber"><Coin tier={coinAmount(coins).tier} size={30} /></div><div><small>{t('coins')}</small><strong>{coinAmount(coins).text}</strong><span className="stat-muted">{t('earnMore')}</span></div></div>
            </section>

            <section className="daily-banner">
              <div className="daily-copy"><div className="eyebrow"><span className="live-dot"/> {t('daily')}</div><h2>{t('dailyTitle')}</h2><p>{t('dailySub')}</p><button className="primary-button" onClick={() => { setActiveTab('Compete'); window.scrollTo(0, 0) }}><Play size={15} fill="currentColor"/> {t('play')}</button></div>
              <img className="banner-cover" src={`${import.meta.env.BASE_URL ?? '/'}games/daily.webp`} alt="" decoding="async" draggable={false} />
            </section>

            <section className="section-heading"><div><div className="eyebrow">{HG.multi.eyebrow[L4]}</div><h2>{HG.multi.title[L4]}</h2></div><button className="text-button" onClick={() => setActiveTab('Games')}>View all <ChevronRight size={15}/></button></section>
            <section className="game-grid">
              {([
                {id:'drop-four', name:'Drop Four', desc:'Line up four, online or vs computer', tag:'ONLINE', icon:'●', color:'drop-art'},
                {id:'dots-boxes', name:'Dots & Boxes', desc:'Close boxes, online or 2 to 4 players', tag:'ONLINE', icon:'▦', color:'dots-art'},
                {id:'memory-duel', name:'Memory Duel', desc:'Match pairs, online or 2 to 4 players', tag:'ONLINE', icon:'◈', color:'duel-art'},
              ] as const).map(g => <div className="gc" key={g.id}><button className="game-card" onClick={() => setActiveGame(g.id)}>
                <div className={`game-art ${g.color}`}><span className="abstract-icon">{g.icon}</span><GameCover id={g.id} /></div>
                <div className="game-info"><div><span className="game-tag">{g.tag}</span><h3>{g.name}</h3><p>{g.desc}</p></div></div>
              </button><FavStar className="fav-cover" lang={lang} on={isFav(g.id)} onToggle={() => toggleFav(g.id)} /></div>)}
            </section>

            <section className="section-heading"><div><div className="eyebrow">{HG.solo.eyebrow[L4]}</div><h2>{HG.solo.title[L4]}</h2></div></section>
            <section className="game-grid">
              <div className="gc">
              <button className="game-card featured-game" onClick={() => setActiveGame('connect')}>
                <div className="game-art connect-art"><div className="mini-grid">{Array.from({length: 9}, (_,i) => <span key={i} className={`mini-cell m${i}`}/>)}</div><GameCover id="connect" /></div>
                <div className="game-info"><div><span className="game-tag">LOGIC</span><h3>Connect Logic</h3><p>Link matching colors</p></div></div>
              </button>
              <FavStar className="fav-cover" lang={lang} on={isFav('connect')} onToggle={() => toggleFav('connect')} />
              </div>
              {([
                {id:'odd-one-out', name:'Odd One Out', desc:'Spot the difference', tag:'VISUAL', icon:'◈', color:'visual-art'},
                {id:'pattern-master', name:'Pattern Master', desc:'Find the hidden rule', tag:'PATTERN', icon:'⌁', color:'pattern-art'},
                {id:'memory-flash', name:'Memory Flash', desc:'Remember the sequence', tag:'MEMORY', icon:'▦', color:'memory-art'},
                {id:'matchstick', name:'Matchstick', desc:'Move. Think. Solve.', tag:'LOGIC', icon:'╱', color:'match-art'},
                {id:'water-pour', name:'Water Pour', desc:'Sort the colours', tag:'LOGIC', icon:'◍', color:'water-art'},
                {id:'riddle-lab', name:'Riddle Lab', desc:'30 levels of riddles', tag:'LOGIC', icon:'?', color:'riddle-art'},
                {id:'mini-sudoku', name:'Mini Sudoku', desc:'Fill the grid, 4x4 and 6x6', tag:'LOGIC', icon:'⊞', color:'sudoku-art'},
                {id:'cube-net', name:'Cube Fold', desc:'Fold the net in your mind', tag:'SPATIAL', icon:'⬡', color:'cube-art'},
              ] as const).map(g => <div className="gc" key={g.id}><button className="game-card" onClick={() => setActiveGame(g.id)}>
                <div className={`game-art ${g.color}`}><span className="abstract-icon">{g.icon}</span><GameCover id={g.id} /></div>
                <div className="game-info"><div><span className="game-tag">{g.tag}</span><h3>{g.name}</h3><p>{g.desc}</p></div></div>
              </button><FavStar className="fav-cover" lang={lang} on={isFav(g.id)} onToggle={() => toggleFav(g.id)} /></div>)}
            </section>

            <ShareCard cloud={cloud} lang={lang} notify={notify} />

            <footer className="page-footer"><span>© 2026 CORTEX · <a href="#privacy">{LEGAL_LINKS[asLang(lang)].privacy}</a> · <a href="#terms">{LEGAL_LINKS[asLang(lang)].terms}</a></span><span>THINK. SOLVE. COMPETE.</span><span>BUILT FOR CURIOUS MINDS</span></footer>
          </>}

          {activeTab === 'Games' && <GamesPage {...ctx} />}
          {activeTab === 'Compete' && <CompetePage {...ctx} />}
          {activeTab === 'Ranking' && <RankingPage {...ctx} />}
          {activeTab === 'Store' && <StorePage {...ctx} />}
          {activeTab === 'Profile' && <><ProfilePage {...ctx} extra={<ScoreExtras {...ctx} />} tabs={<ProfileTabs lang={lang} tab={ptab} setTab={setPtab} />} hideScore={ptab === 'wallet'} /><ProfileExtras {...ctx} tab={ptab} /></>}
          {activeTab === 'Settings' && <SettingsPage {...ctx} />}
          {activeTab === 'Privacy' && <LegalPage kind="privacy" lang={lang} />}
          {activeTab === 'Terms' && <LegalPage kind="terms" lang={lang} />}
        </div>
      </main>
      {toast && <div className="toast"><Sparkles size={15}/>{toast}</div>}
    </div>
  )
}

export default App
