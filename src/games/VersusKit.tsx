import { useRef, useState, type ReactNode } from 'react'
import { Shell, type GameProps, type Lang } from './shared'
import type { Level } from './versusEngines'
import { fmt, vt } from './versusText'

// Shared pieces of the head-to-head games: the menu (who plays, how hard), player names and colours, the result panel.
export type Cfg = { mode: 'bot' | 'local'; level: Level; n: number } // n = number of players, in bot mode player 1 is the human
export const PCOL = ['#35d6e8', '#fbbf24', '#4ade80', '#c084fc']
export const PSYM = ['●', '■', '▲', '◆']

export function playerName(lang: Lang, cfg: Cfg, i: number): string {
  const t = vt(lang)
  if (cfg.mode === 'local') return fmt(t.plr, { n: i + 1 })
  if (i === 0) return t.you
  return cfg.n > 2 ? `${t.cpu} ${i}` : t.cpu
}
export const isBot = (cfg: Cfg, i: number) => cfg.mode === 'bot' && i > 0

// score for a finished game against the computer (null for a game on the same device)
export function scoreFor(cfg: Cfg, outcome: 'win' | 'draw' | 'loss'): number | null {
  if (cfg.mode !== 'bot') return null
  const base = [100, 200, 300][cfg.level]
  return outcome === 'win' ? base + 50 * (cfg.n - 2) : outcome === 'draw' ? Math.round(base / 2) : 20
}
// how player 0 did, given every player's points
export function outcomeOf(points: number[]): 'win' | 'draw' | 'loss' {
  const top = Math.max(...points)
  if (points[0] < top) return 'loss'
  return points.filter(p => p === top).length > 1 ? 'draw' : 'win'
}

function Opt(o: { on: boolean; click: () => void; children: ReactNode }) {
  return <button className={'vs-opt' + (o.on ? ' on' : '')} onClick={o.click}>{o.children}</button>
}

export function Menu(p: { lang: Lang; title: string; hint: string; maxPlayers: number; onStart: (c: Cfg) => void; onExit: () => void; online?: { signedIn: boolean; start: () => void } }) {
  const t = vt(p.lang)
  const [mode, setMode] = useState<'bot' | 'local'>('bot'), [level, setLevel] = useState<Level>(1), [n, setN] = useState(2), [need, setNeed] = useState(false)
  return (
    <Shell lang={p.lang} title={p.title} hint={p.hint} stats="" onExit={p.onExit}>
      <div className="vs-menu">
        <div className="vs-row">
          <Opt on={mode === 'bot'} click={() => setMode('bot')}>🤖 {t.modeBot}</Opt>
          <Opt on={mode === 'local'} click={() => setMode('local')}>👥 {t.modeLocal}</Opt>
        </div>
        {mode === 'bot' && (
          <div className="vs-group"><div className="vs-label">{t.diff}</div>
            <div className="vs-row">{([0, 1, 2] as Level[]).map(l => <Opt key={l} on={level === l} click={() => setLevel(l)}>{[t.easy, t.medium, t.hard][l]}</Opt>)}</div></div>
        )}
        {p.maxPlayers > 2 && (
          <div className="vs-group"><div className="vs-label">{mode === 'bot' ? t.opp : t.plrs}</div>
            <div className="vs-row">{Array.from({ length: p.maxPlayers - 1 }, (_, k) => k + 2).map(c => <Opt key={c} on={n === c} click={() => setN(c)}>{mode === 'bot' ? c - 1 : c}</Opt>)}</div></div>
        )}
        <p className="vs-note">{mode === 'local' ? `${t.friendly}. ${t.local}` : ''}</p>
        <div className="mg-msg"><button className="mg-btn pri" onClick={() => p.onStart({ mode, level, n: p.maxPlayers > 2 ? n : 2 })}>{t.start}</button></div>
        {p.online && (
          <div className="mg-msg">
            <button className="mg-btn" onClick={() => (p.online!.signedIn ? p.online!.start() : setNeed(true))}>🌐 {t.online}</button>
            <p className="vs-note">{need ? t.onNeed : t.onNote}</p>
          </div>
        )}
      </div>
    </Shell>
  )
}

export function Result(p: { lang: Lang; cfg: Cfg; points: number[]; onAgain: () => void; onMenu: () => void }) {
  const t = vt(p.lang), top = Math.max(...p.points), winners = p.points.map((v, i) => (v === top ? i : -1)).filter(i => i >= 0)
  const out = outcomeOf(p.points), sc = scoreFor(p.cfg, out)
  const head = p.cfg.mode === 'bot' ? (out === 'win' ? t.youWin : out === 'draw' ? t.draw : t.youLose) : winners.length > 1 ? t.draw : fmt(t.win, { n: playerName(p.lang, p.cfg, winners[0]) })
  return (
    <div className="mg-end">
      <div className="mg-end__k">{head}</div>
      <div className="vs-final">{p.points.map((v, i) => <span key={i} style={{ color: PCOL[i] }}>{PSYM[i]} {playerName(p.lang, p.cfg, i)}: {v}</span>)}</div>
      <div className={sc === null ? 'vs-note' : 'mg-end__reward'}>{sc === null ? t.friendly : fmt(t.coins, { c: Math.floor(sc / 10) })}</div>
      <div className="mg-btns">
        <button className="mg-btn pri" onClick={p.onAgain}>{t.again}</button>
        <button className="mg-btn" onClick={p.onMenu}>{t.menu}</button>
      </div>
    </div>
  )
}

// reports the score once when a game against the computer ends; reset() before a rematch
export function useReport(onComplete: GameProps['onComplete']) {
  const sent = useRef(false)
  return {
    report: (cfg: Cfg, points: number[]) => {
      if (sent.current) return
      sent.current = true
      const sc = scoreFor(cfg, outcomeOf(points))
      if (sc !== null) onComplete({ score: sc, coins: Math.floor(sc / 10) })
    },
    reset: () => { sent.current = false },
  }
}
