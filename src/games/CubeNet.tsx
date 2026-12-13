import { useEffect, useRef, useState } from 'react'
import { End, type P, Shell, tr, withReplay } from './shared'
import { nt } from './newText'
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

function Game({ lang, onComplete, onExit, again }: P) {
  const t = tr(lang), x = nt(lang)
  const [level, setLevel] = useState(1)
  const [round, setRound] = useState<Round>(() => makeRound(1))
  const [picked, setPicked] = useState<number | null>(null)
  const [gone, setGone] = useState<number[]>([])
  const [lives, setLives] = useState(3), [hints, setHints] = useState(3), [score, setScore] = useState(0)
  const [phase, setPhase] = useState<'play' | 'shown' | 'over'>('play')
  const [gain, setGain] = useState(0), [secs, setSecs] = useState(0)
  const started = useRef(Date.now()), alive = useRef(true)
  useEffect(() => { alive.current = true; return () => { alive.current = false } }, [])
  useEffect(() => {
    if (phase !== 'play') return
    const id = setInterval(() => setSecs(Math.floor((Date.now() - started.current) / 1000)), 500)
    return () => clearInterval(id)
  }, [phase, level])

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
      if (left <= 0) setTimeout(() => { if (alive.current) setPhase('over') }, 1400)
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
    setLevel(lv); setRound(makeRound(lv)); setPicked(null); setGone([]); setGain(0); setSecs(0)
    started.current = Date.now()
    setPhase('play')
  }

  const showNext = phase === 'shown' && lives > 0

  return (
    <Shell lang={lang} title={x.cnT} hint={x.cnH} stats={`${t.level} ${level} · ${t.score} ${score}`} onExit={onExit}>
      {phase === 'over' ? (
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
          {phase === 'play' && <div className="mg-btns"><button className="mg-btn" disabled={hints <= 0} onClick={useHint}>💡 {t.hint} ({hints})</button></div>}
          {phase === 'shown' && (
            <>
              <div className={`mg-msg ${picked === round.answer ? 'cn-good' : 'cn-miss'}`}>{picked === round.answer ? `${t.solved} +${gain}` : x.cnNo}</div>
              {showNext && <div className="mg-btns"><button className="mg-btn pri" onClick={next}>{level >= MAX_LEVEL ? x.cnFinish : x.cnNext}</button></div>}
            </>
          )}
        </div>
      )}
    </Shell>
  )
}
export default withReplay(Game)
