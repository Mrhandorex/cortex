import { useEffect, useMemo, useRef, useState } from 'react'
import { End, type P, Shell, tr, withReplay } from './shared'
import { nt } from './newText'
import { plan, pose } from './cubeAnim'
import {
  GLYPHS, MAX_LEVEL, NCOLORS, type Round, type View, add, makeRound, neg, proj, roundScore, slotFrame, type V3,
} from './cubeLogic'

// Cube Fold: a flat net is shown, the player picks which of 4 cubes it folds into.
// 10 nets, harder each time: colours only, then pictures that also have to point the right way. 3 lives, 3 hints.
const INK = '#0a1224'
const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

export function Net({ round }: { round: Round }) {
  const pad = 0.1
  return (
    <svg className="cn-net-svg" viewBox={`${-pad} ${-pad} ${round.cols + 2 * pad} ${round.rows + 2 * pad}`} role="img" aria-label="net">
      {round.cells.map(({ r, c, face }) => {
        const look = round.looks[face]
        return (
          <g key={face}>
            <rect x={c + 0.04} y={r + 0.04} width={0.92} height={0.92} rx={0.12} fill={NCOLORS[look.color]} stroke="rgba(255,255,255,.55)" strokeWidth={0.03} />
            {round.glyphs && <path d={GLYPHS[look.glyph]} fill={INK} fillOpacity={0.85} transform={`translate(${c + 0.2} ${r + 0.2}) scale(${0.6 / 100})`} />}
          </g>
        )
      })}
    </svg>
  )
}

const pt = (p: V3, s: number) => { const [x, y] = proj(p); return `${(x * s).toFixed(2)},${(y * s).toFixed(2)}` }
const SHADE = [0, 0.18, 0.34]

export function CubeView({ view, round }: { view: View; round: Round }) {
  const S = 100
  return (
    <svg className="cn-cube" viewBox="-92 -104 184 208" role="img" aria-label="cube">
      {view.map((seen, slot) => {
        const { n, r, u } = slotFrame(slot, round.glyphs ? seen.k : 0)
        const half = (v: V3) => v.map(x => x / 2) as V3
        const c = half(n)
        const corners = [add(add(c, neg(half(r))), half(u)), add(add(c, half(r)), half(u)), add(add(c, half(r)), neg(half(u))), add(add(c, neg(half(r))), neg(half(u)))]
        const look = round.looks[seen.face]
        // the picture sits in a 100x100 box; this matrix lays it on the face (x along r, down = -u)
        const o = add(add(c, half(neg(r)).map(x => x * 0.6) as V3), half(u).map(x => x * 0.6) as V3)
        const [ax, ay] = proj(r), [bx, by] = proj(neg(u)), [ex, ey] = proj(o)
        const k = (0.6 / 100) * S
        return (
          <g key={slot}>
            <polygon points={corners.map(p => pt(p, S)).join(' ')} fill={NCOLORS[look.color]} stroke="rgba(255,255,255,.7)" strokeWidth={2} strokeLinejoin="round" />
            {round.glyphs && <path d={GLYPHS[look.glyph]} fill={INK} fillOpacity={0.85} transform={`matrix(${ax * k} ${ay * k} ${bx * k} ${by * k} ${ex * S} ${ey * S})`} />}
            {SHADE[slot] > 0 && <polygon points={corners.map(p => pt(p, S)).join(' ')} fill="#000" fillOpacity={SHADE[slot]} />}
          </g>
        )
      })}
    </svg>
  )
}


// First-time (and on request) help: the three ideas that make folding in your head reliable.
const TUT_KEY = 'cortex-cube-tut-v1'
const seenTut = () => { try { return localStorage.getItem(TUT_KEY) === '1' } catch { return false } }
const markTut = () => { try { localStorage.setItem(TUT_KEY, '1') } catch { /* private mode */ } }

function TutPics({ n }: { n: 1 | 2 | 3 }) {
  
  if (n === 1) return (
    <svg className="cn-tp" viewBox="0 0 140 96" aria-hidden="true">
      <rect x="10" y="10" width="38" height="38" rx="5" fill={NCOLORS[0]} />
      <rect x="51" y="10" width="38" height="38" rx="5" fill={NCOLORS[2]} stroke="#fff" strokeWidth="2.5" />
      <rect x="92" y="10" width="38" height="38" rx="5" fill={NCOLORS[1]} />
      <g stroke="#fff" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M29 56 V84 M22 77 L29 84 L36 77" /><path d="M111 56 V84 M104 77 L111 84 L118 77" />
      </g>
    </svg>
  )
  if (n === 2) return (
    <svg className="cn-tp" viewBox="0 0 140 96" aria-hidden="true">
      <rect x="10" y="26" width="38" height="38" rx="5" fill={NCOLORS[3]} />
      <rect x="51" y="26" width="38" height="38" rx="5" fill="rgba(255,255,255,.14)" />
      <rect x="92" y="26" width="38" height="38" rx="5" fill={NCOLORS[4]} />
      <path d="M29 20 Q70 -6 111 20" stroke="#fff" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeDasharray="4 4" />
      <path d="M62 80 L78 94 M78 80 L62 94" stroke="#ef5b7a" strokeWidth="3.5" strokeLinecap="round" />
    </svg>
  )
  return (
    <svg className="cn-tp" viewBox="-92 -104 184 208" aria-hidden="true">
      <defs><marker id="cn-ar" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill="#fff" /></marker></defs>
      <g>{([0, 1, 2] as const).map(slot => {
        const { n: nn, r, u } = slotFrame(slot, 0)
        const h = (v: V3) => v.map(x => x / 2) as V3, c = h(nn)
        const pts = [add(add(c, neg(h(r))), h(u)), add(add(c, h(r)), h(u)), add(add(c, h(r)), neg(h(u))), add(add(c, neg(h(r))), neg(h(u)))].map(q => pt(q, 100)).join(' ')
        return <g key={slot}><polygon points={pts} fill={NCOLORS[[5, 0, 2][slot]]} stroke="rgba(255,255,255,.7)" strokeWidth={2} strokeLinejoin="round" /><polygon points={pts} fill="#000" fillOpacity={SHADE[slot]} /></g>
      })}</g>
      <path d="M0 -34 A34 34 0 1 0 29 17" stroke="#fff" strokeWidth="4" fill="none" strokeLinecap="round" markerEnd="url(#cn-ar)" />
      <circle cx="0" cy="-34" r="4.5" fill="#fff" />
    </svg>
  )
}

function Tutorial({ lang, onClose }: { lang: P['lang']; onClose: () => void }) {
  const x = nt(lang)
  return (
    <div className="cn-tut">
      <h3>{x.cnTut}</h3>
      {([[1, x.cnS1], [2, x.cnS2], [3, x.cnS3]] as const).map(([n, text]) => (
        <div className="cn-step" key={n}><TutPics n={n} /><p><b>{n}</b> {text}</p></div>
      ))}
      <div className="mg-btns"><button className="mg-btn pri" onClick={onClose}>{x.cnGo}</button></div>
    </div>
  )
}

// The net folding into the right cube, played slowly; the slider moves it by hand.
export function FoldAnim({ round, lang }: { round: Round; lang: P['lang'] }) {
  const x = nt(lang)
  const pl = useMemo(() => plan(round.cells.map(c => [c.r, c.c]), round.top.face, round.top.k), [round])
  const [p, setP] = useState(0)
  const raf = useRef(0), box = useRef<HTMLDivElement>(null)
  const play = () => {
    cancelAnimationFrame(raf.current)
    const t0 = performance.now(), dur = 3600
    const step = (now: number) => {
      const q = Math.min(1, (now - t0) / dur)
      setP(q)
      if (q < 1) raf.current = requestAnimationFrame(step)
    }
    setP(0); raf.current = requestAnimationFrame(step)
  }
  useEffect(() => { play(); box.current?.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' }); return () => cancelAnimationFrame(raf.current) }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const faces = pose(pl, p, 50)
  const xs = faces.flatMap(f => f.pts.map(q => q[0])), ys = faces.flatMap(f => f.pts.map(q => q[1]))
  const x0 = Math.min(...xs) - 14, x1 = Math.max(...xs) + 14, y0 = Math.min(...ys) - 14, y1 = Math.max(...ys) + 14
  const w = Math.max(x1 - x0, 150), h = Math.max(y1 - y0, 150)
  return (
    <div className="cn-fold" ref={box}>
      <svg viewBox={`${(x0 + x1) / 2 - w / 2} ${(y0 + y1) / 2 - h / 2} ${w} ${h}`} role="img" aria-label="fold">
        {faces.map(f => {
          const look = round.looks[f.i], pts = f.pts.map(q => q.join(',')).join(' ')
          return (
            <g key={f.i}>
              <polygon points={pts} fill={NCOLORS[look.color]} stroke="rgba(255,255,255,.75)" strokeWidth={1.6} strokeLinejoin="round" />
              {round.glyphs && f.facing && <path d={GLYPHS[look.glyph]} fill={INK} fillOpacity={0.85} transform={`matrix(${f.glyph.join(' ')})`} />}
              <polygon points={pts} fill="#000" fillOpacity={f.facing ? f.shade : 0.5} />
            </g>
          )
        })}
      </svg>
      <input className="cn-range" type="range" min={0} max={1000} value={Math.round(p * 1000)} aria-label="fold progress"
        onChange={e => { cancelAnimationFrame(raf.current); setP(Number(e.target.value) / 1000) }} />
      <div className="cn-fold-note">{x.cnFoldNote}</div>
      <button className="mg-btn" onClick={play}>↻ {x.cnReplay}</button>
    </div>
  )
}

function Game({ lang, onComplete, onExit, again }: P) {
  const t = tr(lang), x = nt(lang)
  const [level, setLevel] = useState(1)
  const [round, setRound] = useState<Round>(() => makeRound(1))
  const [picked, setPicked] = useState<number | null>(null)
  const [gone, setGone] = useState<number[]>([])
  const [lives, setLives] = useState(3), [hints, setHints] = useState(3), [score, setScore] = useState(0)
  const [phase, setPhase] = useState<'play' | 'shown' | 'over'>('play')
  const [tut, setTut] = useState(() => !seenTut()), paused = useRef(0)
  const [showFold, setShowFold] = useState(false)
  const [gain, setGain] = useState(0), [secs, setSecs] = useState(0)
  const started = useRef(Date.now()), alive = useRef(true)
  useEffect(() => { alive.current = true; return () => { alive.current = false } }, [])
  useEffect(() => {
    if (phase !== 'play' || tut) return
    const id = setInterval(() => setSecs(Math.floor((Date.now() - started.current) / 1000)), 500)
    return () => clearInterval(id)
  }, [phase, level, tut])

  const pickOne = (i: number) => {
    if (phase !== 'play' || gone.includes(i)) return
    const s = Math.floor((Date.now() - started.current) / 1000)
    setPicked(i); setSecs(s); setPhase('shown')
    if (i === round.answer) {
      const add = roundScore(level, s)
      setGain(add); setScore(v => v + add)
    } else {
      setGain(0)
      const left = lives - 1
      setLives(left)
    }
  }
  const useHint = () => {
    if (phase !== 'play' || hints <= 0) return
    const wrong = round.options.map((_, i) => i).filter(i => i !== round.answer && !gone.includes(i))
    if (wrong.length <= 1) return
    setGone(g => [...g, wrong[Math.floor(Math.random() * wrong.length)]])
    setHints(h => h - 1)
  }
  const next = () => {
    if (level >= MAX_LEVEL) { setPhase('over'); return }
    const lv = level + 1
    setLevel(lv); setRound(makeRound(lv)); setPicked(null); setGone([]); setGain(0); setSecs(0); setShowFold(false)
    started.current = Date.now()
    setPhase('play')
  }

  const openTut = () => { paused.current = Date.now(); setTut(true) }
  const closeTut = () => {
    markTut()
    // the round clock does not run while the help is open
    started.current = paused.current ? started.current + (Date.now() - paused.current) : Date.now()
    paused.current = 0
    setTut(false)
  }
  const lastOne = lives <= 0 || level >= MAX_LEVEL

  return (
    <Shell lang={lang} title={x.cnT} hint={x.cnH} stats={`${t.level} ${level} · ${t.score} ${score}`} onExit={onExit}>
      {tut ? (
        <Tutorial lang={lang} onClose={closeTut} />
      ) : phase === 'over' ? (
        <End lang={lang} score={score} onComplete={onComplete} again={again} onExit={onExit} />
      ) : (
        <div className="cn">
          <div className="wp-meta">
            <span>{'♥'.repeat(Math.max(0, lives))} {t.lives}</span>
            <span>{level}/{MAX_LEVEL}</span>
            <span>{t.time} {fmt(secs)}</span>
          </div>
          <div className="cn-net"><Net round={round} /></div>
          <div className="cn-q">{x.cnQ}</div>
          <div className="cn-opts">
            {round.options.map((v, i) => {
              const cls = ['cn-opt']
              if (gone.includes(i)) cls.push('gone')
              if (phase !== 'play' && i === round.answer) cls.push('ok')
              else if (phase !== 'play' && i === picked) cls.push('bad')
              return (
                <button key={i} type="button" className={cls.join(' ')} disabled={phase !== 'play' || gone.includes(i)} onClick={() => pickOne(i)} aria-label={`${i + 1}`}>
                  <CubeView view={v} round={round} />
                </button>
              )
            })}
          </div>
          {phase === 'play' && <div className="mg-btns"><button className="mg-btn" disabled={hints <= 0} onClick={useHint}>💡 {t.hint} ({hints})</button><button className="mg-btn" onClick={openTut}>❔ {x.cnHelp}</button></div>}
          {phase === 'shown' && (
            <>
              <div className={`mg-msg ${picked === round.answer ? 'cn-good' : 'cn-miss'}`}>{picked === round.answer ? `${t.solved} +${gain}` : x.cnNo}</div>
              {showFold && <FoldAnim round={round} lang={lang} />}
              <div className="mg-btns">
                <button className="mg-btn" onClick={() => setShowFold(v => !v)}>🎞 {x.cnShow}</button>
                <button className="mg-btn pri" onClick={() => (lives <= 0 ? setPhase('over') : next())}>{lastOne ? x.cnFinish : x.cnNext}</button>
              </div>
            </>
          )}
        </div>
      )}
    </Shell>
  )
}
export default withReplay(Game)
