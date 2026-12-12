import { useEffect, useRef, useState } from 'react'
import { End, type P, Shell, rnd, tr, withReplay } from './shared'
import { nt } from './newText'
import { MAX_LEVEL, type Feedback, cfgFor, codeScore, feedback, makeCode } from './codeLogic'

// Code Breaker: crack a secret code of coloured pegs. After each try you learn how many pegs are the right colour
// in the right place (bright dot) and how many are the right colour in the wrong place (ring).
// 12 codes that get harder (longer code, more colours, repeats allowed). 3 lives: running out of tries on a code costs one.
// 2 hints (each reveals one peg of the current code). Every colour also has its own symbol so it can be told apart without colour vision.
const COLORS = ['#22d3ee', '#a78bfa', '#fbbf24', '#f87171', '#4ade80', '#f472b6', '#fb923c', '#e2e8f0']
const SYMBOLS = ['●', '▲', '■', '◆', '★', '♥', '✚', '☾']

type Row = Feedback & { guess: number[] }

function Peg({ c, on, onClick, label }: { c: number | null; on?: boolean; onClick?: () => void; label?: string }) {
  const style = c === null ? undefined : { background: `radial-gradient(circle at 35% 30%, #fff8, ${COLORS[c]} 55%)`, boxShadow: `0 0 10px ${COLORS[c]}55` }
  const body = c === null ? '' : SYMBOLS[c]
  return onClick
    ? <button type="button" aria-label={label} className={'cb-peg' + (on ? ' on' : '')} style={style} onClick={onClick}>{body}</button>
    : <span className="cb-peg" style={style}>{body}</span>
}

function Dots({ fb, len }: { fb: Feedback; len: number }) {
  return (
    <span className="cb-fb" style={{ gridTemplateColumns: `repeat(${Math.ceil(len / 2)}, 1fr)` }}>
      {Array.from({ length: len }, (_, i) => (
        <i key={i} className={i < fb.exact ? 'ex' : i < fb.exact + fb.partial ? 'pa' : ''} />
      ))}
    </span>
  )
}

function Game({ lang, onComplete, onExit, again }: P) {
  const t = tr(lang), x = nt(lang)
  const [level, setLevel] = useState(1)
  const cfg = cfgFor(level)
  const [secret, setSecret] = useState<number[]>(() => makeCode(cfgFor(1)))
  const [rows, setRows] = useState<Row[]>([])
  const [cur, setCur] = useState<(number | null)[]>(() => Array(cfgFor(1).len).fill(null))
  const [shown, setShown] = useState<number[]>([]) // positions of the code revealed by a hint
  const [phase, setPhase] = useState<'play' | 'won' | 'lost' | 'over'>('play')
  const [lives, setLives] = useState(3), [hints, setHints] = useState(2), [score, setScore] = useState(0)
  const [gain, setGain] = useState(0)
  const alive = useRef(true)
  useEffect(() => { alive.current = true; return () => { alive.current = false } }, [])

  const full = cur.every(c => c !== null)
  const put = (c: number) => {
    if (phase !== 'play') return
    const i = cur.indexOf(null)
    if (i < 0) return
    setCur(cur.map((v, k) => (k === i ? c : v)))
  }
  const drop = (i: number) => { if (phase === 'play') setCur(cur.map((v, k) => (k === i ? null : v))) }
  const clear = () => { if (phase === 'play') setCur(Array(cfg.len).fill(null)) }

  const check = () => {
    if (phase !== 'play' || !full) return
    const guess = cur as number[]
    const fb = feedback(secret, guess)
    const next = [...rows, { ...fb, guess }]
    setRows(next)
    setCur(Array(cfg.len).fill(null))
    if (fb.exact === cfg.len) {
      const g = codeScore(level, next.length)
      setGain(g); setScore(s => s + g); setPhase('won')
    } else if (next.length >= cfg.tries) {
      setLives(l => l - 1); setPhase('lost')
    }
  }

  const useHint = () => {
    if (phase !== 'play' || hints <= 0 || shown.length >= cfg.len - 1) return
    const free = secret.map((_, i) => i).filter(i => !shown.includes(i))
    setShown([...shown, free[rnd(0, free.length - 1)]])
    setHints(hints - 1)
  }

  const nextCode = (lv: number) => {
    setLevel(lv)
    setSecret(makeCode(cfgFor(lv)))
    setRows([]); setCur(Array(cfgFor(lv).len).fill(null)); setShown([]); setGain(0)
    setPhase('play')
  }
  const proceed = () => {
    if (phase === 'won') { if (level >= MAX_LEVEL) setPhase('over'); else nextCode(level + 1) }
    else if (phase === 'lost') { if (lives <= 0) setPhase('over'); else nextCode(level) }
  }
  const last = phase === 'won' ? level >= MAX_LEVEL : phase === 'lost' && lives <= 0

  return (
    <Shell lang={lang} title={x.cbT} hint={x.cbH} stats={`${t.level} ${level} · ${t.score} ${score}`} onExit={onExit}>
      {phase === 'over' ? (
        <End lang={lang} score={score} onComplete={onComplete} again={again} onExit={onExit} />
      ) : (
        <div className="cb">
          <div className="wp-meta">
            <span>{'♥'.repeat(Math.max(0, lives))} {t.lives}</span>
            <span>{cfg.repeats ? x.cbRep : x.cbNoRep}</span>
            <span>{x.cbTries} {cfg.tries - rows.length}</span>
          </div>

          <div className="cb-box">
            <div className="cb-lab">{x.cbCode}</div>
            <div className="cb-row">
              {secret.map((c, i) => (phase === 'won' || phase === 'lost' || shown.includes(i)
                ? <Peg key={i} c={c} />
                : <span key={i} className="cb-peg unk">?</span>))}
            </div>
          </div>

          {phase === 'play' ? (
            <>
              <div className="cb-row cur">
                {cur.map((c, i) => <Peg key={i} c={c} label={String(i + 1)} onClick={() => drop(i)} on={c === null && cur.indexOf(null) === i} />)}
              </div>
              <div className="cb-pal">
                {Array.from({ length: cfg.colors }, (_, c) => (
                  <Peg key={c} c={c} label={SYMBOLS[c]} onClick={() => put(c)} />
                ))}
              </div>
              <div className="mg-btns">
                <button className="mg-btn pri" disabled={!full} onClick={check}>{x.cbCheck}</button>
                <button className="mg-btn" disabled={cur.every(c => c === null)} onClick={clear}>{x.cbClear}</button>
                <button className="mg-btn" disabled={hints <= 0 || shown.length >= cfg.len - 1} onClick={useHint}>💡 {t.hint} ({hints})</button>
              </div>
            </>
          ) : (
            <>
              <div className="mg-msg">{phase === 'won' ? `${x.cbCracked} +${gain}` : x.cbFailed}</div>
              <div className="mg-btns">
                <button className="mg-btn pri" onClick={proceed}>{last ? x.cbFinish : phase === 'won' ? t.next : t.rlRetry}</button>
              </div>
            </>
          )}

          <div className="cb-hist">
            {[...rows].reverse().map((r, k) => (
              <div className="cb-h" key={rows.length - k}>
                <b>{rows.length - k}</b>
                <span className="cb-row sm">{r.guess.map((c, i) => <Peg key={i} c={c} />)}</span>
                <Dots fb={r} len={cfg.len} />
              </div>
            ))}
          </div>
        </div>
      )}
    </Shell>
  )
}
export default withReplay(Game)
