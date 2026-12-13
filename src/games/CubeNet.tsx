import { useEffect, useId, useMemo, useRef, useState } from 'react'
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

// Glossy "cover" look: each colour is a soft top-to-bottom gradient, faces have rounded corners and a light rim.
const mix = (hex: string, to: number, amt: number) => {
  const n = parseInt(hex.slice(1), 16), ch = [n >> 16, (n >> 8) & 255, n & 255]
  return '#' + ch.map(v => Math.round(v + (to - v) * amt).toString(16).padStart(2, '0')).join('')
}
const lighter = (h: string, a: number) => mix(h, 255, a)
const darker = (h: string, a: number) => mix(h, 0, a)
function GlossDefs({ id }: { id: string }) {
  return (
    <defs>
      {NCOLORS.map((c, i) => (
        <linearGradient key={i} id={`${id}-${i}`} x1="0" y1="0" x2="0.35" y2="1">
          <stop offset="0" stopColor={lighter(c, 0.34)} />
          <stop offset="0.55" stopColor={c} />
          <stop offset="1" stopColor={darker(c, 0.16)} />
        </linearGradient>
      ))}
    </defs>
  )
}
const useGlossId = () => 'g' + useId().replace(/[^a-zA-Z0-9]/g, '')

// a convex polygon with rounded corners, as an SVG path
function rounded(pts: [number, number][], r: number) {
  const n = pts.length
  let d = ''
  for (let i = 0; i < n; i++) {
    const p = pts[i], a = pts[(i + n - 1) % n], c = pts[(i + 1) % n]
    const la = Math.hypot(a[0] - p[0], a[1] - p[1]) || 1, lc = Math.hypot(c[0] - p[0], c[1] - p[1]) || 1
    const ka = Math.min(r, la * 0.42) / la, kc = Math.min(r, lc * 0.42) / lc
    const s1: [number, number] = [p[0] + (a[0] - p[0]) * ka, p[1] + (a[1] - p[1]) * ka]
    const s2: [number, number] = [p[0] + (c[0] - p[0]) * kc, p[1] + (c[1] - p[1]) * kc]
    d += `${i ? 'L' : 'M'}${s1[0].toFixed(2)},${s1[1].toFixed(2)}Q${p[0].toFixed(2)},${p[1].toFixed(2)} ${s2[0].toFixed(2)},${s2[1].toFixed(2)}`
  }
  return d + 'Z'
}
const GLYPH_FILL = { fill: INK, fillOpacity: 0.62, stroke: 'rgba(255,255,255,.5)', strokeWidth: 3, strokeLinejoin: 'round' as const }

export function Net({ round }: { round: Round }) {
  const pad = 0.1, id = useGlossId()
  return (
    <svg className="cn-net-svg" viewBox={`${-pad} ${-pad} ${round.cols + 2 * pad} ${round.rows + 2 * pad + 0.08}`} role="img" aria-label="net">
      <GlossDefs id={id} />
      {round.cells.map(({ r, c, face }) => {
        const look = round.looks[face], col = NCOLORS[look.color]
        return (
          <g key={face}>
            <rect x={c + 0.04} y={r + 0.11} width={0.92} height={0.92} rx={0.2} fill={darker(col, 0.42)} />
            <rect x={c + 0.04} y={r + 0.04} width={0.92} height={0.92} rx={0.2} fill={`url(#${id}-${look.color})`} stroke={lighter(col, 0.5)} strokeOpacity={0.6} strokeWidth={0.025} />
            {round.glyphs && <path d={GLYPHS[look.glyph]} {...GLYPH_FILL} transform={`translate(${c + 0.2} ${r + 0.2}) scale(${0.6 / 100})`} />}
          </g>
        )
      })}
    </svg>
  )
}

const SHADE = [0, 0.18, 0.34]

export function CubeView({ view, round }: { view: View; round: Round }) {
  const S = 100, id = useGlossId()
  return (
    <svg className="cn-cube" viewBox="-92 -104 184 208" role="img" aria-label="cube">
      <GlossDefs id={id} />
      <circle cx="0" cy="0" r="9" fill="#101840" />
      {view.map((seen, slot) => {
        const { n, r, u } = slotFrame(slot, round.glyphs ? seen.k : 0)
        const half = (v: V3) => v.map(x => x / 2) as V3
        const c = half(n)
        const corners = [add(add(c, neg(half(r))), half(u)), add(add(c, half(r)), half(u)), add(add(c, half(r)), neg(half(u))), add(add(c, neg(half(r))), neg(half(u)))]
        const xy = corners.map(q => { const [x, y] = proj(q); return [x * S, y * S] as [number, number] })
        const look = round.looks[seen.face], col = NCOLORS[look.color]
        // the picture sits in a 100x100 box; this matrix lays it on the face (x along r, down = -u)
        const o = add(add(c, half(neg(r)).map(x => x * 0.6) as V3), half(u).map(x => x * 0.6) as V3)
        const [ax, ay] = proj(r), [bx, by] = proj(neg(u)), [ex, ey] = proj(o)
        const k = (0.6 / 100) * S
        const d = rounded(xy, 9)
        return (
          <g key={slot}>
            <path d={d} fill={`url(#${id}-${look.color})`} stroke={lighter(col, 0.55)} strokeOpacity={0.7} strokeWidth={1.6} strokeLinejoin="round" />
            {round.glyphs && <path d={GLYPHS[look.glyph]} {...GLYPH_FILL} transform={`matrix(${ax * k} ${ay * k} ${bx * k} ${by * k} ${ex * S} ${ey * S})`} />}
            {SHADE[slot] > 0 && <path d={d} fill="#0a1030" fillOpacity={SHADE[slot] * 0.55} />}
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
  const gid = useGlossId()
  if (n === 1) return (
    <svg className="cn-tp" viewBox="0 0 140 96" aria-hidden="true">
      <GlossDefs id={gid} /><rect x="10" y="10" width="38" height="38" rx="9" fill={`url(#${gid}-0)`} />
      <rect x="51" y="10" width="38" height="38" rx="9" fill={`url(#${gid}-2)`} stroke="#fff" strokeWidth="2.5" />
      <rect x="92" y="10" width="38" height="38" rx="9" fill={`url(#${gid}-1)`} />
      <g stroke="#fff" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M29 56 V84 M22 77 L29 84 L36 77" /><path d="M111 56 V84 M104 77 L111 84 L118 77" />
      </g>
    </svg>
  )
  if (n === 2) return (
    <svg className="cn-tp" viewBox="0 0 140 96" aria-hidden="true">
      <GlossDefs id={gid} /><rect x="10" y="26" width="38" height="38" rx="9" fill={`url(#${gid}-3)`} />
      <rect x="51" y="26" width="38" height="38" rx="9" fill="rgba(255,255,255,.14)" />
      <rect x="92" y="26" width="38" height="38" rx="9" fill={`url(#${gid}-4)`} />
      <path d="M29 20 Q70 -6 111 20" stroke="#fff" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeDasharray="4 4" />
      <path d="M62 80 L78 94 M78 80 L62 94" stroke="#ef5b7a" strokeWidth="3.5" strokeLinecap="round" />
    </svg>
  )
  return (
    <svg className="cn-tp" viewBox="-92 -104 184 208" aria-hidden="true">
      <defs><marker id="cn-ar" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill="#fff" /></marker></defs>
      <GlossDefs id={gid} />
      <circle cx="0" cy="0" r="9" fill="#101840" />
      <g>{([0, 1, 2] as const).map(slot => {
        const { n: nn, r, u } = slotFrame(slot, 0)
        const h = (v: V3) => v.map(x => x / 2) as V3, c = h(nn)
        const xy = [add(add(c, neg(h(r))), h(u)), add(add(c, h(r)), h(u)), add(add(c, h(r)), neg(h(u))), add(add(c, neg(h(r))), neg(h(u)))].map(q => { const [x, y] = proj(q); return [x * 100, y * 100] as [number, number] })
        const ci = [5, 0, 2][slot], d = rounded(xy, 9)
        return <g key={slot}><path d={d} fill={`url(#${gid}-${ci})`} stroke={lighter(NCOLORS[ci], 0.55)} strokeOpacity={0.7} strokeWidth={2} strokeLinejoin="round" /><path d={d} fill="#0a1030" fillOpacity={SHADE[slot] * 0.55} /></g>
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
  const gid = useGlossId()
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
  // the picture keeps one size all along the fold (the biggest it ever needs), centred on where the net is now
  const size = useMemo(() => {
    let w = 150, h = 150
    for (let i = 0; i <= 24; i++) {
      const f = pose(pl, i / 24, 50), xs = f.flatMap(a => a.pts.map(q => q[0])), ys = f.flatMap(a => a.pts.map(q => q[1]))
      w = Math.max(w, Math.max(...xs) - Math.min(...xs) + 28); h = Math.max(h, Math.max(...ys) - Math.min(...ys) + 28)
    }
    return { w, h }
  }, [pl])
  const xs = faces.flatMap(f => f.pts.map(q => q[0])), ys = faces.flatMap(f => f.pts.map(q => q[1]))
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2
  const w = size.w, h = size.h
  return (
    <div className="cn-fold" ref={box}>
      <svg viewBox={`${cx - w / 2} ${cy - h / 2} ${w} ${h}`} role="img" aria-label="fold">
        <GlossDefs id={gid} />
        {faces.map(f => {
          const look = round.looks[f.i], col = NCOLORS[look.color], d = rounded(f.pts, 4.5)
          return (
            <g key={f.i}>
              <path d={d} fill={`url(#${gid}-${look.color})`} stroke={lighter(col, 0.55)} strokeOpacity={0.7} strokeWidth={1.4} strokeLinejoin="round" />
              {round.glyphs && f.facing && <path d={GLYPHS[look.glyph]} {...GLYPH_FILL} transform={`matrix(${f.glyph.join(' ')})`} />}
              <path d={d} fill="#0a1030" fillOpacity={f.facing ? f.shade * 0.55 : 0.5} />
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
    <Shell lang={lang} title={x.cnT} hint="" stats={`${t.level} ${level} · ${t.score} ${score}`} onExit={onExit}>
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
