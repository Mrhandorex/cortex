import { useMemo, useRef, useState } from 'react'
import { type GameProps, Shell, tr } from './shared'
import { connected, doneCount, enter, filledCount, hint, initState, isDone, makeLevel, press, score, solved } from './connectLogic'

const COLORS = ['#35d6e8', '#a78bfa', '#f5b94c', '#48d6a0', '#f472b6', '#60a5fa', '#fb923c', '#a3e635', '#e879f9']
const KEY = 'cortex-connect-level'

const readLevel = () => { try { return Math.max(1, parseInt(localStorage.getItem(KEY) || '1', 10) || 1) } catch { return 1 } }
const saveLevel = (n: number) => { try { localStorage.setItem(KEY, String(n)) } catch { /* storage unavailable */ } }

// Cell centre in board units (each cell is 1×1 in the SVG).
const pt = (size: number, i: number) => `${(i % size) + 0.5},${Math.floor(i / size) + 0.5}`

export default function ConnectLogic({ lang, onComplete, onExit }: GameProps) {
  const t = tr(lang)
  const [unlocked, setUnlocked] = useState(readLevel)
  const [n, setN] = useState(unlocked)
  const level = useMemo(() => makeLevel(n), [n])
  const [st, setSt] = useState(() => initState(level))
  const cur = useRef(st)
  const [reward, setReward] = useState(0)
  const dragging = useRef(false)
  const reported = useRef(-1)

  const put = (next: typeof st) => { cur.current = next; setSt(next) }
  const goTo = (to: number) => { setN(to); put(initState(makeLevel(to))); setReward(0); reported.current = -1; dragging.current = false }

  const cellOf = (x: number, y: number) => {
    const el = document.elementFromPoint(x, y)?.closest('[data-i]')
    return el ? Number(el.getAttribute('data-i')) : -1
  }

  const apply = (next: typeof st) => {
    put(next)
    if (solved(level, next) && reported.current !== n) {
      reported.current = n
      const s = score(level, next)
      setReward(s)
      if (n >= unlocked) {
        const up = n + 1
        setUnlocked(up); saveLevel(up)
        onComplete({ score: s, coins: Math.floor(s / 10) })
      }
    }
  }

  const { size } = level
  const done = solved(level, st)
  const total = size * size, fill = filledCount(st)
  const owner = new Map<number, number>()
  st.paths.forEach((p, k) => p.forEach(c => owner.set(c, k)))
  const msg = done ? '' : connected(level, st) ? t.conFill : ''

  return (
    <Shell lang={lang} title={t.conT} hint={t.conH} stats={`${t.level} ${n} · ${size}×${size}`} onExit={onExit}>
      <div className="cl-wrap">
        <div className="cl-top">
          <span>{doneCount(level, st)}/{level.pairs.length}</span>
          <div className="cl-bar"><i style={{ width: `${(fill / total) * 100}%` }} /></div>
          <span>{Math.round((fill / total) * 100)}%</span>
        </div>

        <div
          className={'cl-board' + (done ? ' won' : '')}
          role="grid"
          data-noswipe=""
          aria-label={t.conT}
          style={{ gridTemplateColumns: `repeat(${size},1fr)` }}
          onPointerDown={e => {
            const c = cellOf(e.clientX, e.clientY)
            if (c < 0 || done) return
            dragging.current = true
            apply(press(level, cur.current, c))
          }}
          onPointerMove={e => {
            if (!dragging.current || done) return
            const c = cellOf(e.clientX, e.clientY)
            if (c >= 0) apply(enter(level, cur.current, c))
          }}
          onPointerUp={() => { dragging.current = false }}
          onPointerCancel={() => { dragging.current = false }}
          onPointerLeave={() => { dragging.current = false }}
        >
          {Array.from({ length: total }, (_, i) => (
            <div key={i} data-i={i} role="gridcell" className="cl-cell"
              aria-label={`${Math.floor(i / size) + 1}, ${(i % size) + 1}`} />
          ))}

          <svg className="cl-svg" viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
            <defs>
              <filter id="cl-glow" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="0.12" />
              </filter>
            </defs>

            {/* grid lines */}
            {Array.from({ length: size + 1 }, (_, i) => (
              <g key={i} className="cl-grid">
                <line x1={i} y1={0} x2={i} y2={size} />
                <line x1={0} y1={i} x2={size} y2={i} />
              </g>
            ))}

            {/* cells already used by a colour get a soft tint */}
            {[...owner].map(([c, k]) => (
              <rect key={c} x={c % size + 0.06} y={Math.floor(c / size) + 0.06} width={0.88} height={0.88} rx={0.14}
                fill={COLORS[k]} opacity={0.1} />
            ))}

            {/* walls */}
            {level.walls.map(w => {
              const [a, b] = w.split('-').map(Number)
              const ra = Math.floor(a / size), ca = a % size, rb = Math.floor(b / size)
              const line = ra === rb
                ? { x1: ca + 1, y1: ra + 0.08, x2: ca + 1, y2: ra + 0.92 }
                : { x1: ca + 0.08, y1: ra + 1, x2: ca + 0.92, y2: ra + 1 }
              return <line key={w} className="cl-wall" {...line} />
            })}

            {/* paths: a blurred glow under a bright core */}
            {st.paths.map((p, k) => p.length > 1 && (
              <g key={k} className={isDone(level, st, k) ? 'cl-done' : ''}>
                <polyline points={p.map(c => pt(size, c)).join(' ')} stroke={COLORS[k]} className="cl-path-glow" filter="url(#cl-glow)" />
                <polyline points={p.map(c => pt(size, c)).join(' ')} stroke={COLORS[k]} className="cl-path" />
              </g>
            ))}

            {/* endpoints */}
            {level.pairs.map((pr, k) => [pr.a, pr.b].map(c => {
              const [x, y] = pt(size, c).split(',').map(Number)
              return (
                <g key={`${k}-${c}`} className={isDone(level, st, k) ? 'cl-end cl-done' : 'cl-end'}>
                  <circle cx={x} cy={y} r={0.36} fill={COLORS[k]} opacity={0.35} filter="url(#cl-glow)" />
                  <circle cx={x} cy={y} r={0.26} fill={COLORS[k]} />
                  <circle cx={x} cy={y} r={0.11} fill="#fff" opacity={0.85} />
                </g>
              )
            }))}
          </svg>
        </div>
      </div>

      <div className="mg-msg">{msg || `${t.moves}: ${st.moves}`}</div>

      {done ? (
        <div className="success-box" style={{ marginTop: 12 }}>
          <div>
            <strong>{t.solved} {t.perfect}</strong>
            <small>{t.score}: {reward}</small>
            <button onClick={() => goTo(n + 1)}>{t.next}</button>
          </div>
        </div>
      ) : (
        <div className="mg-btns">
          <button className="mg-btn" onClick={() => apply(hint(level, cur.current))}>💡 {t.hint}</button>
          <button className="mg-btn" onClick={() => put(initState(level))}>{t.reset}</button>
        </div>
      )}

      <div className="mg-btns">
        <button className="mg-btn" disabled={n <= 1} onClick={() => goTo(n - 1)}>‹</button>
        <button className="mg-btn" disabled={n >= unlocked} onClick={() => goTo(n + 1)}>›</button>
      </div>
    </Shell>
  )
}
