import { useMemo, useState, type CSSProperties } from 'react'
import { Brain, Trophy, Target, Store, UserRound, Settings2, Sparkles, RotateCcw, Lightbulb, Play, ChevronRight, Flame, Zap, Crown, Menu, X, CheckCircle2 } from 'lucide-react'
import { GAMES, type Lang } from './games'
import { useCloud } from './features/cloud'
import { useSave, applyResult, EMPTY, GamesPage, CompetePage, StorePage, ProfilePage } from './features/Sections'

type GameId = keyof typeof GAMES
type Point = { r: number; c: number }
type Pair = { id: string; name: string; color: string; start: Point; end: Point }
type Paths = Record<string, Point[]>

const SIZE = 5
const pairs: Pair[] = [
  { id: 'cyan', name: 'AQUA', color: '#35d6e8', start: { r: 0, c: 0 }, end: { r: 2, c: 2 } },
  { id: 'violet', name: 'VIOLET', color: '#a78bfa', start: { r: 0, c: 4 }, end: { r: 2, c: 4 } },
  { id: 'amber', name: 'AMBER', color: '#f5b94c', start: { r: 4, c: 0 }, end: { r: 4, c: 4 } },
]
const same = (a: Point, b: Point) => a.r === b.r && a.c === b.c
const key = (p: Point) => `${p.r}-${p.c}`
const adjacent = (a: Point, b: Point) => Math.abs(a.r - b.r) + Math.abs(a.c - b.c) === 1

const copyPaths = (paths: Paths): Paths => Object.fromEntries(Object.entries(paths).map(([k, v]) => [k, [...v]]))

const translations: Record<string, Record<string, string>> = {
  EN: { play: 'Play now', daily: 'Daily challenge', games: 'Games', compete: 'Compete', store: 'Store', profile: 'Profile', connect: 'Connect Logic', subtitle: 'Connect matching colors. Fill the board with clear paths.', level: 'LEVEL 01', moves: 'MOVES', best: 'BEST TIME', hint: 'Hint', reset: 'Reset', completed: 'Puzzle solved!', completedSub: 'Beautiful thinking. Your mind is in motion.', next: 'Next level', choose: 'Choose a game', featured: 'FEATURED PUZZLE', welcome: 'Good afternoon, thinker.', streak: 'DAY STREAK', score: 'BRAIN SCORE', coins: 'MIND COINS', dailyTitle: 'A fresh challenge is waiting', dailySub: 'A new puzzle every day. Keep your streak alive.', how: 'HOW TO PLAY', howText: 'Tap a colored dot, then tap adjacent squares to draw a path to its matching dot. Paths cannot cross.', hintUsed: 'Hint used — follow the highlighted route.', resetDone: 'Board reset.', language: 'Language', menu: 'Menu', coming: 'Coming soon', locked: 'In development', progress: 'Your progress', shopText: 'Cosmetics and puzzle packs are coming in the next release.' },
  FR: { play: 'Jouer', daily: 'Défi du jour', games: 'Jeux', compete: 'Compétition', store: 'Boutique', profile: 'Profil', connect: 'Connexion logique', subtitle: 'Reliez les couleurs identiques sans croiser les chemins.', level: 'NIVEAU 01', moves: 'COUPS', best: 'MEILLEUR TEMPS', hint: 'Indice', reset: 'Recommencer', completed: 'Énigme résolue !', completedSub: 'Bravo. Votre esprit est en mouvement.', next: 'Niveau suivant', choose: 'Choisir un jeu', featured: 'ÉNIGME À LA UNE', welcome: 'Bonjour, penseur.', streak: 'JOURS DE SUITE', score: 'SCORE CÉRÉBRAL', coins: 'MIND COINS', dailyTitle: 'Un nouveau défi vous attend', dailySub: 'Une nouvelle énigme chaque jour.', how: 'COMMENT JOUER', howText: 'Touchez un point coloré, puis les cases adjacentes pour rejoindre son point correspondant. Les chemins ne peuvent pas se croiser.', hintUsed: 'Indice utilisé.', resetDone: 'Plateau réinitialisé.', language: 'Langue', menu: 'Menu', coming: 'Bientôt disponible', locked: 'En développement', progress: 'Votre progression', shopText: 'Les éléments cosmétiques et packs arrivent bientôt.' },
  ES: { play: 'Jugar', daily: 'Desafío diario', games: 'Juegos', compete: 'Competir', store: 'Tienda', profile: 'Perfil', connect: 'Conexión lógica', subtitle: 'Conecta los mismos colores sin cruzar los caminos.', level: 'NIVEL 01', moves: 'MOVIMIENTOS', best: 'MEJOR TIEMPO', hint: 'Pista', reset: 'Reiniciar', completed: '¡Puzzle resuelto!', completedSub: 'Excelente. Tu mente está en movimiento.', next: 'Siguiente nivel', choose: 'Elegir juego', featured: 'PUZZLE DESTACADO', welcome: 'Buenas tardes, pensador.', streak: 'DÍAS SEGUIDOS', score: 'PUNTUACIÓN MENTAL', coins: 'MIND COINS', dailyTitle: 'Te espera un nuevo desafío', dailySub: 'Un nuevo puzzle cada día.', how: 'CÓMO JUGAR', howText: 'Toca un punto de color y luego las casillas adyacentes para llegar al punto correspondiente. Los caminos no pueden cruzarse.', hintUsed: 'Pista utilizada.', resetDone: 'Tablero reiniciado.', language: 'Idioma', menu: 'Menú', coming: 'Próximamente', locked: 'En desarrollo', progress: 'Tu progreso', shopText: 'Los elementos cosméticos y paquetes llegarán pronto.' },
  AR: { play: 'العب الآن', daily: 'تحدي اليوم', games: 'الألعاب', compete: 'المنافسة', store: 'المتجر', profile: 'الملف الشخصي', connect: 'الربط المنطقي', subtitle: 'اربط الألوان المتطابقة دون تقاطع المسارات.', level: 'المستوى 01', moves: 'الحركات', best: 'أفضل وقت', hint: 'تلميح', reset: 'إعادة', completed: 'تم حل اللغز!', completedSub: 'أحسنت. عقلك في حركة مستمرة.', next: 'المستوى التالي', choose: 'اختر لعبة', featured: 'لغز مميز', welcome: 'مرحباً أيها المفكر.', streak: 'أيام متتالية', score: 'نقاط الذكاء', coins: 'عملات مايند', dailyTitle: 'تحدٍ جديد بانتظارك', dailySub: 'لغز جديد كل يوم. حافظ على استمراريتك.', how: 'طريقة اللعب', howText: 'اضغط على نقطة ملونة، ثم على المربعات المتجاورة لرسم مسار نحو النقطة المطابقة. لا يمكن للمسارات أن تتقاطع.', hintUsed: 'تم استخدام التلميح.', resetDone: 'تمت إعادة اللوحة.', language: 'اللغة', menu: 'القائمة', coming: 'قريباً', locked: 'قيد التطوير', progress: 'تقدمك', shopText: 'ستتوفر العناصر التجميلية وحزم الألغاز في التحديث القادم.' }
}

function App() {
  const [lang, setLang] = useState('EN')
  const [activeTab, setActiveTab] = useState('Home')
  const [paths, setPaths] = useState<Paths>({})
  const [activeColor, setActiveColor] = useState<string | null>(null)
  const [moves, setMoves] = useState(0)
  const [hinted, setHinted] = useState(false)
  const [showHow, setShowHow] = useState(false)
  const [mobileMenu, setMobileMenu] = useState(false)
  const [save, setSave] = useSave()
  const cloud = useCloud(r => setSave(s => r ? { ...s, coins: r.coins, xp: r.xp, played: r.played, best: r.best, owned: r.owned, avatar: r.avatar, frame: r.frame } : EMPTY))
  const coins = save.coins
  const setCoins = (f: (c: number) => number) => setSave(s => ({ ...s, coins: f(s.coins) }))
  const [completed, setCompleted] = useState(false)
  const [toast, setToast] = useState('')
  const [activeGame, setActiveGame] = useState<GameId | null>(null)
  const t = (id: string) => translations[lang][id] || id
  const rtl = lang === 'AR'

  const completeCount = useMemo(() => pairs.filter(pair => {
    const p = paths[pair.id] || []
    return p.length > 1 && same(p[p.length - 1], pair.end)
  }).length, [paths])
  const isComplete = completeCount === pairs.length

  const notify = (message: string) => {
    setToast(message)
    window.setTimeout(() => setToast(''), 2300)
  }

  const reset = () => {
    setPaths({})
    setActiveColor(null)
    setMoves(0)
    setHinted(false)
    setCompleted(false)
    notify(t('resetDone'))
  }

  const handleCell = (cell: Point) => {
    if (completed || isComplete) return
    const endpoint = pairs.find(p => same(p.start, cell) || same(p.end, cell))
    if (endpoint) {
      if (activeColor === endpoint.id) {
        const current = paths[endpoint.id] || []
        if (same(cell, endpoint.end) && current.length > 1 && adjacent(current[current.length - 1], cell)) {
          const next = copyPaths(paths)
          next[endpoint.id] = [...current, cell]
          setPaths(next)
          setMoves(m => m + 1)
          if (pairs.every(pair => {
            const p = next[pair.id] || []
            return p.length > 1 && same(p[p.length - 1], pair.end)
          })) {
            setCompleted(true)
            setCoins(c => c + 25)
          }
        }
        return
      }
      if (same(cell, endpoint.start)) {
        setActiveColor(endpoint.id)
        setPaths(prev => ({ ...prev, [endpoint.id]: [endpoint.start] }))
        setMoves(m => m + 1)
      }
      return
    }
    if (!activeColor) return
    const current = paths[activeColor] || []
    if (!current.length || !adjacent(current[current.length - 1], cell)) return

    const occupiedByOther = pairs.some(pair => pair.id !== activeColor && (paths[pair.id] || []).some(p => same(p, cell)))
    if (occupiedByOther) return

    const existingIndex = current.findIndex(p => same(p, cell))
    const next = copyPaths(paths)
    if (existingIndex >= 0) {
      next[activeColor] = current.slice(0, existingIndex + 1)
    } else {
      const target = pairs.find(p => p.id === activeColor)!
      if (same(cell, target.start)) return
      next[activeColor] = [...current, cell]
    }
    setPaths(next)
    setMoves(m => m + 1)
  }

  const useHint = () => {
    if (hinted || coins < 15) {
      notify(hinted ? 'You have already used this hint.' : 'Not enough MIND Coins.')
      return
    }
    const target = pairs.find(p => !(paths[p.id]?.length && same(paths[p.id][paths[p.id].length - 1], p.end)))
    if (!target) return
    setCoins(c => c - 15)
    setHinted(true)
    setActiveColor(target.id)
    setPaths(prev => ({ ...prev, [target.id]: [target.start, ...(
      target.id === 'cyan' ? [{ r: 1, c: 0 }, { r: 1, c: 1 }, { r: 1, c: 2 }, target.end] :
      target.id === 'violet' ? [{ r: 1, c: 4 }, target.end] :
      [{ r: 4, c: 1 }, { r: 4, c: 2 }, { r: 4, c: 3 }, target.end]
    )] }))
    setMoves(m => m + 1)
    notify(t('hintUsed'))
  }

  const navItems = [
    { id: 'Home', label: 'Home', icon: Brain },
    { id: 'Games', label: t('games'), icon: Target },
    { id: 'Compete', label: t('compete'), icon: Trophy },
    { id: 'Store', label: t('store'), icon: Store },
    { id: 'Profile', label: t('profile'), icon: UserRound },
  ]

  const boardCells = Array.from({ length: SIZE * SIZE }, (_, i) => ({ r: Math.floor(i / SIZE), c: i % SIZE }))
  const getCellColor = (cell: Point) => {
    const pair = pairs.find(p => same(p.start, cell) || same(p.end, cell))
    if (pair) return pair.color
    const pathPair = pairs.find(p => (paths[p.id] || []).some(point => same(point, cell)))
    return pathPair?.color
  }
  const getCellState = (cell: Point) => {
    const pair = pairs.find(p => same(p.start, cell) || same(p.end, cell))
    const pathPair = pairs.find(p => (paths[p.id] || []).some(point => same(point, cell)))
    return { pair, pathPair }
  }

  const ActiveGame = activeGame ? GAMES[activeGame] : null
  const ctx = {
    save, setSave, t, lang, notify, cloud,
    open: (id: string) => {
      setActiveTab('Home')
      if (id === 'connect') { setActiveGame(null); window.setTimeout(() => document.getElementById('connect-game')?.scrollIntoView({ behavior: 'smooth' }), 80) }
      else setActiveGame(id as GameId)
    },
  }

  return (
    <div className={`app-shell ${rtl ? 'rtl' : ''}`}>
      <aside className={`sidebar ${mobileMenu ? 'open' : ''}`}>
        <div className="brand">
          <div className="brand-mark"><Brain size={24} strokeWidth={1.8}/><span /></div>
          <span className="brand-name">MINDORA</span>
          <button className="mobile-close icon-button" onClick={() => setMobileMenu(false)} aria-label="Close menu"><X size={18}/></button>
        </div>
        <div className="sidebar-label">{t('menu')}</div>
        <nav>
          {navItems.map(item => {
            const Icon = item.icon
            return <button key={item.id} className={`nav-item ${activeTab === item.id ? 'active' : ''}`} onClick={() => { setActiveTab(item.id); setActiveGame(null); setMobileMenu(false) }}>
              <Icon size={18}/><span>{item.id === 'Home' ? 'Home' : item.label}</span>{item.id === 'Compete' && <span className="nav-live">LIVE</span>}
            </button>
          })}
        </nav>
        <div className="sidebar-bottom">
          <div className="streak-card">
            <div className="streak-icon"><Flame size={18}/></div>
            <div><strong>3 day streak</strong><small>Keep your mind active</small></div>
          </div>
          <div className="sidebar-footer"><span className="status-dot"/> MINDORA v0.1.0 <span>•</span> Preview</div>
        </div>
      </aside>

      {mobileMenu && <button className="scrim" onClick={() => setMobileMenu(false)} aria-label="Close menu" />}

      <main className="main-area">
        <header className="topbar">
          <button className="mobile-menu icon-button" onClick={() => setMobileMenu(true)} aria-label="Open menu"><Menu size={20}/></button>
          <div className="breadcrumb"><span>Workspace</span><ChevronRight size={14}/><strong>{activeTab}</strong></div>
          <div className="top-actions">
            <div className="coin-pill"><span className="coin-glyph">✦</span><strong>{coins}</strong><small>MIND</small></div>
            <select value={lang} onChange={e => setLang(e.target.value)} aria-label={t('language')} className="language-select">
              <option value="EN">EN</option><option value="FR">FR</option><option value="ES">ES</option><option value="AR">عربي</option>
            </select>
            <button className="avatar-button" aria-label="Profile" onClick={() => { setActiveTab('Profile'); setActiveGame(null) }} style={save.frame ? { borderColor: save.frame } : undefined}>{save.avatar || 'M'}</button>
          </div>
        </header>

        <div className="content-wrap">
          {activeTab === 'Home' && ActiveGame && <section className="game-panel">
            <ActiveGame
              lang={lang.toLowerCase() as Lang}
              onExit={() => setActiveGame(null)}
              onComplete={({ score, coins: earned }) => {
                if (cloud.email) cloud.submit(activeGame as GameId, score).then(err => { if (err) notify(err); else if (earned > 0) notify(`+${earned} MIND`) })
                else { setSave(s => applyResult(s, activeGame as GameId, score, earned)); if (earned > 0) notify(`+${earned} MIND`) }
              }}
            />
          </section>}

          {activeTab === 'Home' && !ActiveGame && <>
            <section className="welcome-row">
              <div><div className="eyebrow"><Sparkles size={14}/> YOUR DAILY MINDSET</div><h1>{t('welcome')}</h1><p>Small challenges. Sharper thinking. Better every day.</p></div>
              <div className="date-chip"><span className="date-dot"/> DAILY SESSION <strong>01 / 03</strong></div>
            </section>
            <section className="stats-grid">
              <div className="stat-card"><div className="stat-icon cyan"><Zap size={18}/></div><div><small>{t('score')}</small><strong>1,240</strong><span className="stat-trend">↑ 8% this week</span></div></div>
              <div className="stat-card"><div className="stat-icon violet"><Flame size={18}/></div><div><small>{t('streak')}</small><strong>03 <em>days</em></strong><span className="stat-muted">Your best: 7 days</span></div></div>
              <div className="stat-card"><div className="stat-icon amber"><span>✦</span></div><div><small>{t('coins')}</small><strong>{coins}</strong><span className="stat-muted">Earn more by playing</span></div></div>
            </section>

            <section className="daily-banner">
              <div className="daily-copy"><div className="eyebrow"><span className="live-dot"/> {t('daily')}</div><h2>{t('dailyTitle')}</h2><p>{t('dailySub')}</p><button className="primary-button" onClick={() => document.getElementById('connect-game')?.scrollIntoView({ behavior: 'smooth' })}><Play size={15} fill="currentColor"/> {t('play')}</button></div>
              <div className="banner-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="brain-orb"><Brain size={72} strokeWidth={1.2}/></div><span className="spark spark-a">✦</span><span className="spark spark-b">✧</span></div>
            </section>

            <section className="section-heading"><div><div className="eyebrow">{t('featured')}</div><h2>{t('choose')}</h2></div><button className="text-button" onClick={() => setActiveTab('Games')}>View all <ChevronRight size={15}/></button></section>
            <section className="game-grid">
              <button className="game-card featured-game" onClick={() => document.getElementById('connect-game')?.scrollIntoView({ behavior: 'smooth' })}>
                <div className="game-art connect-art"><div className="mini-grid">{Array.from({length: 9}, (_,i) => <span key={i} className={`mini-cell m${i}`}/>)}</div></div>
                <div className="game-info"><div><span className="game-tag">LOGIC</span><h3>Connect Logic</h3><p>Link matching colors</p></div><span className="arrow-circle"><ChevronRight size={17}/></span></div>
              </button>
              {([
                {id:'odd-one-out', name:'Odd One Out', desc:'Spot the difference', tag:'VISUAL', icon:'◈', color:'visual-art'},
                {id:'pattern-master', name:'Pattern Master', desc:'Find the hidden rule', tag:'PATTERN', icon:'⌁', color:'pattern-art'},
                {id:'memory-flash', name:'Memory Flash', desc:'Remember the sequence', tag:'MEMORY', icon:'▦', color:'memory-art'},
                {id:'matchstick', name:'Matchstick', desc:'Move. Think. Solve.', tag:'LOGIC', icon:'╱', color:'match-art'},
              ] as const).map(g => <button className="game-card" key={g.id} onClick={() => setActiveGame(g.id)}>
                <div className={`game-art ${g.color}`}><span className="abstract-icon">{g.icon}</span></div>
                <div className="game-info"><div><span className="game-tag">{g.tag}</span><h3>{g.name}</h3><p>{g.desc}</p></div><span className="arrow-circle"><ChevronRight size={17}/></span></div>
              </button>)}
            </section>

            <section className="game-panel" id="connect-game">
              <div className="panel-heading"><div><div className="eyebrow"><span className="live-dot"/> PLAYABLE PROTOTYPE</div><h2>{t('connect')}</h2><p>{t('subtitle')}</p></div><span className="level-pill">{t('level')}</span></div>
              <div className="game-layout">
                <div className="board-wrap">
                  <div className="board-topline"><span>CONNECT THE PAIRS</span><span className="board-difficulty">BEGINNER</span></div>
                  <div className="puzzle-board" role="grid" aria-label="Connect Logic puzzle board">
                    {boardCells.map(cell => {
                      const { pair, pathPair } = getCellState(cell)
                      const color = getCellColor(cell)
                      const isStart = pair && same(pair.start, cell)
                      const isEnd = pair && same(pair.end, cell)
                      const path = pathPair ? paths[pathPair.id] || [] : []
                      const pathIndex = path.findIndex(p => same(p, cell))
                      return <button key={key(cell)} role="gridcell" aria-label={`Row ${cell.r+1}, column ${cell.c+1}`} className={`board-cell ${color ? 'has-color' : ''} ${pair ? 'endpoint' : ''} ${pathPair ? 'path-cell' : ''}`} onClick={() => handleCell(cell)} style={{ '--cell-color': color || 'transparent' } as CSSProperties}>
                        {color && <span className={`cell-dot ${isStart || isEnd ? 'large' : ''} ${pathIndex === 0 ? 'path-start' : ''}`}/>}
                        {pathPair && !pair && <span className="path-glow"/>}
                      </button>
                    })}
                  </div>
                  <div className="board-legend">{pairs.map(p => <span key={p.id}><i style={{background:p.color}}/>{p.name}</span>)}</div>
                </div>
                <div className="game-controls">
                  <div className="control-stat"><span>{t('moves')}</span><strong>{moves.toString().padStart(2,'0')}</strong></div>
                  <div className="control-stat"><span>PAIRS CONNECTED</span><strong>{completeCount} <small>/ 3</small></strong></div>
                  <div className="progress-track"><span style={{width:`${completeCount/3*100}%`}}/></div>
                  <div className="control-help"><div className="help-icon"><Lightbulb size={17}/></div><div><strong>{t('how')}</strong><p>{t('howText')}</p></div></div>
                  <button className="secondary-button" onClick={useHint}><Lightbulb size={16}/>{t('hint')} <span>15 ✦</span></button>
                  <button className="ghost-button" onClick={reset}><RotateCcw size={15}/>{t('reset')}</button>
                  {isComplete && <div className="success-box"><CheckCircle2 size={18}/><div><strong>{t('completed')}</strong><small>{t('completedSub')}</small><button onClick={reset}>{t('next')} <ChevronRight size={13}/></button></div></div>}
                </div>
              </div>
            </section>
            <footer className="page-footer"><span>© 2026 MINDORA</span><span>THINK. SOLVE. COMPETE.</span><span>BUILT FOR CURIOUS MINDS</span></footer>
          </>}

          {activeTab === 'Games' && <GamesPage {...ctx} />}
          {activeTab === 'Compete' && <CompetePage {...ctx} />}
          {activeTab === 'Store' && <StorePage {...ctx} />}
          {activeTab === 'Profile' && <ProfilePage {...ctx} />}
        </div>
      </main>
      {toast && <div className="toast"><Sparkles size={15}/>{toast}</div>}
    </div>
  )
}

export default App
