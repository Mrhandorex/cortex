import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { useSwipeBack } from './lib/useSwipeBack'
import { Sparkles } from 'lucide-react'
import { GAMES, preloadGames, type Lang } from './games'
import { useCloud } from './features/cloud'
import { AuthGate } from './features/Auth'
import type { ProfileTab } from './features/ProfileExtras'
import { applyPrefs, feedback } from './features/prefs'
import { captureRef, useReferralClaim } from './features/Referral'
import { CoinAmount } from './features/Coin'
import { Avatar, FRAMES } from './features/Avatar'
import { FAV_EVENT, FavCtx, flipFav } from './features/FavStar'
import { readActivity, recordActivity, touchSince } from './features/activity'
import { LEGAL_LINKS, asLang } from './features/legalMeta'
import { AppNav, useNavLabels } from './shell/AppNav'
import { Logo } from './design/parts'
import { Loading } from './shell/Loading'
import { HomePage } from './pages/HomePage'
import { GamesView } from './pages/GamesView'
import { CompeteView } from './pages/CompeteView'
import { RankingView } from './pages/RankingView'
import { StoreView } from './pages/StoreView'
import { ProfileView } from './pages/ProfileView'
import { useSave, applyResult, nextStreak, streakBonus, EMPTY } from './features/Sections'

// Settings and the legal text load when first opened (same pages, same behaviour).
const SettingsPage = lazy(() => import('./features/Settings').then(m => ({ default: m.SettingsPage })))
const LegalPage = lazy(() => import('./features/Legal').then(m => ({ default: m.LegalPage })))

type GameId = keyof typeof GAMES
// Same limits as submit_score on the server (supabase/harden.sql): one round can never send more.
const SCORE_CAP: Record<GameId, number> = { connect: 80, 'odd-one-out': 2000, 'pattern-master': 3000, 'memory-flash': 5000, matchstick: 3000, 'water-pour': 3000, 'riddle-lab': 2000, 'mini-sudoku': 3000, 'drop-four': 500, 'dots-boxes': 500, 'memory-duel': 500, 'cube-net': 2000 }
const translations: Record<string, Record<string, string>> = {
  EN: { play: 'Play now', daily: 'Daily challenge', games: 'Games', compete: 'Compete', ranking: 'Ranking', store: 'Store', profile: 'Profile', settings: 'Settings', connect: 'Connect Logic', subtitle: 'Connect matching colors. Fill the board with clear paths.', level: 'LEVEL 01', moves: 'MOVES', best: 'BEST TIME', hint: 'Hint', reset: 'Reset', completed: 'Puzzle solved!', completedSub: 'Beautiful thinking. Your mind is in motion.', next: 'Next level', choose: 'Choose a game', featured: 'FEATURED PUZZLE', welcome: 'Good afternoon, thinker.', streak: 'DAY STREAK', score: 'BRAIN SCORE', coins: 'MIND COINS', dailyTitle: 'A fresh challenge is waiting', dailySub: 'A new puzzle every day.', how: 'HOW TO PLAY', howText: 'Tap a colored dot, then tap adjacent squares to draw a path to its matching dot. Paths cannot cross.', hintUsed: 'Hint used — follow the highlighted route.', resetDone: 'Board reset.', language: 'Language', menu: 'Menu', install: 'Install the app', streakDays: 'day streak', goal: 'DAILY GOAL', thisWeek: 'this week', noWeek: 'Play to grow it this week', earnMore: 'Earn more by playing', streakDone: 'Done for today ✓', streakKeep: 'Play today to keep it', streakStart: 'Finish a game to start', daysWord: 'days', bestLbl: 'Your best', coming: 'Coming soon', locked: 'In development', progress: 'Your progress', shopText: 'Cosmetics and puzzle packs are coming in the next release.' },
  FR: { play: 'Jouer', daily: 'Défi du jour', games: 'Jeux', compete: 'Compétition', ranking: 'Classement', store: 'Boutique', profile: 'Profil', settings: 'Paramètres', connect: 'Connexion logique', subtitle: 'Reliez les couleurs identiques sans croiser les chemins.', level: 'NIVEAU 01', moves: 'COUPS', best: 'MEILLEUR TEMPS', hint: 'Indice', reset: 'Recommencer', completed: 'Énigme résolue !', completedSub: 'Bravo. Votre esprit est en mouvement.', next: 'Niveau suivant', choose: 'Choisir un jeu', featured: 'ÉNIGME À LA UNE', welcome: 'Bonjour, penseur.', streak: 'JOURS DE SUITE', score: 'SCORE CÉRÉBRAL', coins: 'MIND COINS', dailyTitle: 'Un nouveau défi vous attend', dailySub: 'Une nouvelle énigme chaque jour.', how: 'COMMENT JOUER', howText: 'Touchez un point coloré, puis les cases adjacentes pour rejoindre son point correspondant. Les chemins ne peuvent pas se croiser.', hintUsed: 'Indice utilisé.', resetDone: 'Plateau réinitialisé.', language: 'Langue', menu: 'Menu', install: 'Installer l’application', streakDays: 'jours de suite', goal: 'OBJECTIF DU JOUR', thisWeek: 'cette semaine', noWeek: 'Jouez pour le faire grimper', earnMore: 'Gagnez-en plus en jouant', streakDone: 'Fait pour aujourd’hui ✓', streakKeep: 'Jouez aujourd’hui pour la garder', streakStart: 'Terminez une partie pour commencer', daysWord: 'jours', bestLbl: 'Votre record', coming: 'Bientôt disponible', locked: 'En développement', progress: 'Votre progression', shopText: 'Les éléments cosmétiques et packs arrivent bientôt.' },
  ES: { play: 'Jugar', daily: 'Desafío diario', games: 'Juegos', compete: 'Competir', ranking: 'Ranking', store: 'Tienda', profile: 'Perfil', settings: 'Ajustes', connect: 'Conexión lógica', subtitle: 'Conecta los mismos colores sin cruzar los caminos.', level: 'NIVEL 01', moves: 'MOVIMIENTOS', best: 'MEJOR TIEMPO', hint: 'Pista', reset: 'Reiniciar', completed: '¡Puzzle resuelto!', completedSub: 'Excelente. Tu mente está en movimiento.', next: 'Siguiente nivel', choose: 'Elegir juego', featured: 'PUZZLE DESTACADO', welcome: 'Buenas tardes, pensador.', streak: 'DÍAS SEGUIDOS', score: 'PUNTUACIÓN MENTAL', coins: 'MIND COINS', dailyTitle: 'Te espera un nuevo desafío', dailySub: 'Un nuevo puzzle cada día.', how: 'CÓMO JUGAR', howText: 'Toca un punto de color y luego las casillas adyacentes para llegar al punto correspondiente. Los caminos no pueden cruzarse.', hintUsed: 'Pista utilizada.', resetDone: 'Tablero reiniciado.', language: 'Idioma', menu: 'Menú', install: 'Instalar la app', streakDays: 'días seguidos', goal: 'META DIARIA', thisWeek: 'esta semana', noWeek: 'Juega para hacerla crecer', earnMore: 'Gana más jugando', streakDone: 'Hecho por hoy ✓', streakKeep: 'Juega hoy para mantenerla', streakStart: 'Termina una partida para empezar', daysWord: 'días', bestLbl: 'Tu récord', coming: 'Próximamente', locked: 'En desarrollo', progress: 'Tu progreso', shopText: 'Los elementos cosméticos y paquetes llegarán pronto.' },
  AR: { play: 'العب الآن', daily: 'تحدي اليوم', games: 'الألعاب', compete: 'المنافسة', ranking: 'الترتيب', store: 'المتجر', profile: 'الملف الشخصي', settings: 'الإعدادات', connect: 'الربط المنطقي', subtitle: 'اربط الألوان المتطابقة دون تقاطع المسارات.', level: 'المستوى 01', moves: 'الحركات', best: 'أفضل وقت', hint: 'تلميح', reset: 'إعادة', completed: 'تم حل اللغز!', completedSub: 'أحسنت. عقلك في حركة مستمرة.', next: 'المستوى التالي', choose: 'اختر لعبة', featured: 'لغز مميز', welcome: 'مرحباً أيها المفكر.', streak: 'أيام متتالية', score: 'نقاط الذكاء', coins: 'عملات مايند', dailyTitle: 'تحدٍ جديد بانتظارك', dailySub: 'لغز جديد كل يوم.', how: 'طريقة اللعب', howText: 'اضغط على نقطة ملونة، ثم على المربعات المتجاورة لرسم مسار نحو النقطة المطابقة. لا يمكن للمسارات أن تتقاطع.', hintUsed: 'تم استخدام التلميح.', resetDone: 'تمت إعادة اللوحة.', language: 'اللغة', menu: 'القائمة', install: 'ثبّت التطبيق', streakDays: 'أيام متتالية', goal: 'هدف اليوم', thisWeek: 'هذا الأسبوع', noWeek: 'العب لترفعها هذا الأسبوع', earnMore: 'اكسب المزيد باللعب', streakDone: 'أنجزت يومك ✓', streakKeep: 'العب اليوم لتحافظ عليها', streakStart: 'أنهِ لعبة لتبدأ السلسلة', daysWord: 'أيام', bestLbl: 'أفضل سلسلة', coming: 'قريباً', locked: 'قيد التطوير', progress: 'تقدمك', shopText: 'ستتوفر العناصر التجميلية وحزم الألغاز في التحديث القادم.' }
}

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
    if (mobileMenu) { setMobileMenu(false); return }
    if (document.querySelector('[role="dialog"]')) return
    const b = document.querySelector<HTMLButtonElement>('.mg-bar button[data-back]')
    if (b) { b.click(); return }
    goBack()
  })
  const t = (id: string) => translations[lang][id] || id
  // The page language follows the language switch (screen readers pick the right voice, the browser the right fonts and spell-check).
  useEffect(() => { document.documentElement.lang = lang.toLowerCase() }, [lang])
  const L4 = asLang(lang)
  // A round starts when a game opens and again after each result (replay or next level): the server checks every score against the time played.
  useEffect(() => { if (activeGame && cloud.email) void cloud.startGame(activeGame) }, [activeGame, cloud.email]) // eslint-disable-line react-hooks/exhaustive-deps
  // Once the app is idle, fetch the games in the background (see games/index.ts). With the service worker, wait until it is in charge so the files are kept for offline play.
  useEffect(() => {
    let off = false
    const go = () => { if (!off) preloadGames() }
    const idle = () => { if ('requestIdleCallback' in window) window.requestIdleCallback(go, { timeout: 4000 }); else setTimeout(go, 1500) }
    if (import.meta.env.PROD && 'serviceWorker' in navigator) navigator.serviceWorker.ready.then(() => setTimeout(idle, 1200), idle)
    else idle()
    return () => { off = true }
  }, [])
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

  const label = useNavLabels(lang, t)
  // One function for every navigation control (sidebar, rail, tab bar, More sheet): same rules as the old sidebar buttons.
  const navTo = (id: string) => { setActiveTab(id); setActiveGame(null); setMobileMenu(false); window.scrollTo(0, 0); if (location.hash) history.replaceState(null, '', location.pathname) }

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
    <div className={`app-shell cx-shell ${rtl ? 'rtl' : ''}${!activeGame || activeTab !== 'Home' ? ' has-tabbar' : ''}`}>
      <AppNav active={activeTab} inGame={!!(ActiveGame && activeTab === 'Home')} go={navTo} lang={lang} label={label} more={mobileMenu} setMore={setMobileMenu} cloud={cloud} />

      <main className="main-area">
        <header className="cx cx-glass app-top" dir={rtl ? 'rtl' : 'ltr'}>
          <button className="app-top__logo" onClick={() => navTo('Home')} aria-label="CORTEX"><Logo h={22} /></button>
          <div className="app-top__title">{activeTab === 'Privacy' ? LEGAL_LINKS[L4].privacy : activeTab === 'Terms' ? LEGAL_LINKS[L4].terms : label(activeTab)}</div>
          <div className="top-actions">
            <div className="coin-pill"><CoinAmount n={coins} lang={lang} size={22} /></div>
            <select value={lang} onChange={e => setLang(e.target.value)} aria-label={t('language')} className="language-select">
              <option value="EN">EN</option><option value="FR">FR</option><option value="ES">ES</option><option value="AR">عربي</option>
            </select>
            <button className={'avatar-button' + (framed ? ' framed' : '')} aria-label={t('profile')} onClick={() => navTo('Profile')} style={{ padding: 0, border: 0, background: 'none', width: framed ? 56 : 48, height: framed ? 56 : 48 }}><Avatar bare={!framed} size={framed ? 72 : 48} avatar={save.avatar} frame={save.frame} /></button>
          </div>
        </header>

        <div className="content-wrap">
          {activeTab === 'Home' && ActiveGame && <section className="game-panel">
            <FavCtx.Provider value={{ on: isFav(activeGame as string), toggle: () => toggleFav(activeGame as string), lang }}>
            <Suspense fallback={<Loading lang={lang} fill />}>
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
            </Suspense>
            </FavCtx.Provider>
          </section>}

          {activeTab === 'Home' && !ActiveGame && <HomePage {...ctx} activity={activity} />}

          {activeTab === 'Games' && <GamesView {...ctx} />}
          {activeTab === 'Compete' && <CompeteView {...ctx} />}
          {activeTab === 'Ranking' && <RankingView {...ctx} />}
          {activeTab === 'Store' && <StoreView {...ctx} />}
          {activeTab === 'Profile' && <ProfileView {...ctx} ptab={ptab} setPtab={setPtab} />}
          {(activeTab === 'Settings' || activeTab === 'Privacy' || activeTab === 'Terms') && <Suspense fallback={<Loading lang={lang} fill />}>
            {activeTab === 'Settings' && <SettingsPage {...ctx} />}
            {activeTab === 'Privacy' && <LegalPage kind="privacy" lang={lang} />}
            {activeTab === 'Terms' && <LegalPage kind="terms" lang={lang} />}
          </Suspense>}
        </div>
      </main>
      {toast && <div className="toast"><Sparkles size={15}/>{toast}</div>}
    </div>
  )
}

export default App
