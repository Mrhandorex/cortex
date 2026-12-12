import { useEffect, useRef, useState } from 'react'
import { Shell, withReplay, type P } from './shared'
import { Menu, PCOL, PSYM, Result, isBot, playerName, useReport, type Cfg } from './VersusKit'
import { memFirst, memForget, memNew, memSecond, memSee, type Mem } from './versusEngines'
import { fmt, vt } from './versusText'
import { supabase } from '../lib/supabase'
import MemoryDuelOnline from './MemoryDuelOnline'

const FACES = ['🍎', '🚀', '🐱', '⚽', '🎸', '🌙', '🔑', '🍕', '🎈', '🐢']
const deal = (pairs: number): number[] => { const a: number[] = []; for (let i = 0; i < pairs; i++) a.push(i, i); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a }

// Memory Duel: flip two cards per turn, a pair is yours and you play again. Two to four players (the others can be the computer).
function Game({ lang, onComplete, onExit, signedIn, claimOnline }: P) {
  const t = vt(lang)
  const [cfg, setCfg] = useState<Cfg | null>(null)
  const [cards, setCards] = useState<number[]>([]), [owner, setOwner] = useState<number[]>([]), [up, setUp] = useState<number[]>([]), [turn, setTurn] = useState(0), [busy, setBusy] = useState(false)
  const mem = useRef<Mem>(memNew(0))
  const { report, reset } = useReport(onComplete)
  const [online, setOnline] = useState(0) // 0 = off, otherwise a counter that restarts the search
  const points = cfg ? Array.from({ length: cfg.n }, (_, i) => owner.filter(o => o === i).length / 2) : []
  const over = !!cfg && cards.length > 0 && owner.every(o => o >= 0)
  const taken = owner.map(o => o >= 0)

  const flip = (i: number) => {
    if (!cfg || busy || up.length >= 2 || up.includes(i) || owner[i] >= 0) return
    if (cfg.mode === 'bot') for (let b = 0; b < cfg.n - 1; b++) memSee({ known: [mem.current.known[b]] }, i, cards[i], cfg.level, Math.random)
    setUp(u => [...u, i])
  }
  // two cards are up: check them after a pause
  useEffect(() => {
    if (!cfg || up.length !== 2) return
    setBusy(true)
    const [a, b] = up, hit = cards[a] === cards[b]
    const id = setTimeout(() => {
      if (hit) {
        const o = owner.slice(); o[a] = o[b] = turn; setOwner(o); memForget(mem.current, [a, b])
        if (o.every(x => x >= 0)) report(cfg, Array.from({ length: cfg.n }, (_, i) => o.filter(x => x === i).length / 2))
      } else setTurn((turn + 1) % cfg.n)
      setUp([]); setBusy(false)
    }, hit ? 700 : 1100)
    return () => clearTimeout(id)
  }, [up]) // eslint-disable-line react-hooks/exhaustive-deps
  // the computer flips its cards
  useEffect(() => {
    if (!cfg || over || busy || !isBot(cfg, turn) || up.length >= 2) return
    const id = setTimeout(() => {
      const k = turn - 1
      flip(up.length === 0 ? memFirst(mem.current, k, cards, taken, Math.random) : memSecond(mem.current, k, up[0], cards[up[0]], taken, Math.random))
    }, up.length === 0 ? 700 : 850)
    return () => clearTimeout(id)
  }, [turn, up, busy, over, cards]) // eslint-disable-line react-hooks/exhaustive-deps

  const start = (c: Cfg) => {
    reset(); setCfg(c); const pairs = c.n > 2 ? 10 : 8, d = deal(pairs)
    setCards(d); setOwner(d.map(() => -1)); setUp([]); setTurn(0); setBusy(false); mem.current = memNew(c.mode === 'bot' ? c.n - 1 : 0)
  }
  if (online) return <MemoryDuelOnline key={online} lang={lang} claim={(id, est) => claimOnline?.(id, est)} onAgain={() => setOnline(o => o + 1)} onMenu={() => setOnline(0)} />
  if (!cfg) return <Menu lang={lang} title={t.mT} hint={t.mH} maxPlayers={4} onStart={start} onExit={onExit} online={supabase ? { signedIn: !!signedIn, start: () => setOnline(1) } : undefined} />

  const humanTurn = !over && !isBot(cfg, turn) && !busy
  const status = !isBot(cfg, turn) && cfg.mode === 'bot' ? t.yourTurn : fmt(t.turnOf, { n: playerName(lang, cfg, turn) })
  return (
    <Shell lang={lang} title={t.mT} hint={t.mH} stats="" onExit={() => setCfg(null)}>
      <div className="vs-chips">{points.map((v, i) => <span key={i} className={'vs-chip' + (!over && i === turn ? ' on' : '')} style={{ borderColor: PCOL[i], color: PCOL[i] }}>{PSYM[i]} {playerName(lang, cfg, i)} · {v}</span>)}</div>
      <div className="vs-turn" style={{ color: PCOL[turn] }}>{over ? ' ' : status}</div>
      <div className={'md-grid' + (cards.length > 16 ? ' five' : '')} dir="ltr">
        {cards.map((c, i) => {
          const shown = up.includes(i) || owner[i] >= 0
          return (
            <button key={i} disabled={!humanTurn || shown} className={'md-card' + (shown ? ' up' : '') + (owner[i] >= 0 ? ' got' : '')}
              style={owner[i] >= 0 ? { borderColor: PCOL[owner[i]] } : undefined} onClick={() => flip(i)} aria-label={shown ? FACES[c] : '?'}>
              <span>{shown ? FACES[c] : '?'}</span>
            </button>
          )
        })}
      </div>
      {cfg.mode === 'local' && !over && <p className="vs-note">{t.local}</p>}
      {over && <Result lang={lang} cfg={cfg} points={points} onAgain={() => start(cfg)} onMenu={() => setCfg(null)} />}
    </Shell>
  )
}
export default withReplay(Game)
