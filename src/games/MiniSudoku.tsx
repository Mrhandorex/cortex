import { useEffect, useRef, useState } from 'react'
import { End, type P, Shell, rnd, tr, withReplay } from './shared'
import { nt } from './newText'
import { MAX_LEVEL, type Puzzle, makePuzzle, puzzleScore } from './sudokuLogic'

// Mini Sudoku: 4x4 grids first, then 6x6 grids (boxes drawn with thicker lines). Every grid has exactly one solution.
// 10 grids, each worth 100 + 25 per level + a time bonus. 3 lives: a wrong number is refused and costs one.
// 3 hints (each fills one cell: the selected one, or a random empty one).
const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

function Game({ lang, onComplete, onExit, again }: P) {
  const t = tr(lang), x = nt(lang)
  const [level, setLevel] = useState(1)
  const [pz, setPz] = useState<Puzzle>(() => makePuzzle(1))
  const [grid, setGrid] = useState<number[]>(pz.puzzle)
  const [sel, setSel] = useState<number | null>(() => pz.puzzle.indexOf(0))
  const [bad, setBad] = useState<number | null>(null)
  const [lives, setLives] = useState(3), [hints, setHints] = useState(3), [score, setScore] = useState(0)
  const [phase, setPhase] = useState<'play' | 'solved' | 'over'>('play')
  const [gain, setGain] = useState(0), [secs, setSecs] = useState(0)
  const started = useRef(Date.now()), alive = useRef(true)
  useEffect(() => { alive.current = true; return () => { alive.current = false } }, [])
  useEffect(() => {
    if (phase !== 'play') return
    const id = setInterval(() => setSecs(Math.floor((Date.now() - started.current) / 1000)), 500)
    return () => clearInterval(id)
  }, [phase, level])

  const { n, br, bc } = pz.spec
  const given = (i: number) => pz.puzzle[i] !== 0

  const finishIfDone = (g: number[]) => {
    if (g.some((v, i) => v !== pz.solution[i])) return
    const s = Math.floor((Date.now() - started.current) / 1000)
    const add = puzzleScore(level, pz.spec, s)
    setSecs(s); setGain(add); setScore(v => v + add); setPhase('solved'); setSel(null)
  }
  const place = (i: number, v: number) => {
    const g = grid.map((c, k) => (k === i ? v : c))
    setGrid(g)
    finishIfDone(g)
  }
  const digit = (v: number) => {
    if (phase !== 'play' || sel === null || grid[sel] !== 0) return
    if (pz.solution[sel] === v) { place(sel, v); return }
    const i = sel
    setBad(i); setLives(l => l - 1)
    setTimeout(() => { if (alive.current) setBad(b => (b === i ? null : b)) }, 600)
    if (lives <= 1) setTimeout(() => { if (alive.current) setPhase('over') }, 700)
  }
  const useHint = () => {
    if (phase !== 'play' || hints <= 0) return
    const empty = grid.map((v, i) => (v === 0 ? i : -1)).filter(i => i >= 0)
    if (!empty.length) return
    const i = sel !== null && grid[sel] === 0 ? sel : empty[rnd(0, empty.length - 1)]
    setHints(hints - 1); setSel(i)
    place(i, pz.solution[i])
  }
  const next = () => {
    if (level >= MAX_LEVEL) { setPhase('over'); return }
    const lv = level + 1, p = makePuzzle(lv)
    setLevel(lv); setPz(p); setGrid(p.puzzle); setSel(p.puzzle.indexOf(0)); setBad(null); setGain(0); setSecs(0)
    started.current = Date.now()
    setPhase('play')
  }

  const selVal = sel !== null ? grid[sel] : 0
  const inGroup = (i: number) => {
    if (sel === null) return false
    const r = Math.floor(i / n), c = i % n, sr = Math.floor(sel / n), sc = sel % n
    return r === sr || c === sc || (Math.floor(r / br) === Math.floor(sr / br) && Math.floor(c / bc) === Math.floor(sc / bc))
  }
  const left = (v: number) => n - grid.filter(g => g === v).length

  return (
    <Shell lang={lang} title={x.sdT} hint={x.sdH} stats={`${t.level} ${level} · ${t.score} ${score}`} onExit={onExit}>
      {phase === 'over' ? (
        <End lang={lang} score={score} onComplete={onComplete} again={again} onExit={onExit} />
      ) : (
        <div className="sd">
          <div className="wp-meta">
            <span>{'♥'.repeat(Math.max(0, lives))} {t.lives}</span>
            <span>{n}×{n}</span>
            <span>{t.time} {fmt(secs)}</span>
          </div>
          <div className="sd-grid" style={{ gridTemplateColumns: `repeat(${n}, 1fr)` }}>
            {grid.map((v, i) => {
              const r = Math.floor(i / n), c = i % n
              const cls = ['sd-cell']
              if (given(i)) cls.push('given')
              if (i === sel) cls.push('sel')
              else if (inGroup(i)) cls.push('grp')
              if (v !== 0 && v === selVal) cls.push('same')
              if (i === bad) cls.push('bad')
              if ((c + 1) % bc === 0 && c < n - 1) cls.push('bR')
              if ((r + 1) % br === 0 && r < n - 1) cls.push('bB')
              return (
                <button key={i} type="button" className={cls.join(' ')} aria-label={`${r + 1},${c + 1}`}
                  disabled={phase !== 'play'} onClick={() => setSel(i)}>{v || ''}</button>
              )
            })}
          </div>

          {phase === 'play' ? (
            <>
              <div className="sd-pad" style={{ gridTemplateColumns: `repeat(${n}, 1fr)` }}>
                {Array.from({ length: n }, (_, k) => k + 1).map(v => (
                  <button key={v} type="button" disabled={left(v) <= 0 || sel === null || grid[sel] !== 0} onClick={() => digit(v)}>
                    {v}<small>{left(v)}</small>
                  </button>
                ))}
              </div>
              <div className="mg-btns">
                <button className="mg-btn" disabled={hints <= 0} onClick={useHint}>💡 {t.hint} ({hints})</button>
              </div>
            </>
          ) : (
            <>
              <div className="mg-msg">{t.solved} +{gain}</div>
              <div className="mg-btns">
                <button className="mg-btn pri" onClick={next}>{level >= MAX_LEVEL ? x.sdFinish : x.sdNext}</button>
              </div>
            </>
          )}
        </div>
      )}
    </Shell>
  )
}
export default withReplay(Game)
