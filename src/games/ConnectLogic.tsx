import { type CSSProperties, useMemo, useRef, useState } from 'react'
import { type GameProps, Shell, tr } from './shared'
import { doneCount, enter, filled, hint, initState, makeLevel, press, score, solved } from './connectLogic'

const COLORS = ['#35d6e8', '#a78bfa', '#f5b94c', '#48d6a0', '#f472b6', '#fb7185', '#60a5fa', '#a3e635']
const KEY = 'mindora-connect-level'

const readLevel = () => { try { return Math.max(1, parseInt(localStorage.getItem(KEY) || '1', 10) || 1) } catch { return 1 } }
const saveLevel = (n: number) => { try { localStorage.setItem(KEY, String(n)) } catch { /* storage unavailable */ } }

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

  const done = solved(level, st)
  const owner = new Map<number, number>()
  st.paths.forEach((p, k) => p.forEach(c => owner.set(c, k)))
  const ends = new Map<number, number>()
  level.pairs.forEach((p, k) => { ends.set(p.a, k); ends.set(p.b, k) })

  return (
    <Shell lang={lang} title={t.conT} hint={t.conH} stats={`${t.level} ${n}`} onExit={onExit}>
      <div className="board-wrap">
        <div
          className="puzzle-board"
          role="grid"
          aria-label={t.conT}
          style={{ gridTemplateColumns: `repeat(${level.size},1fr)`, touchAction: 'none', userSelect: 'none', direction: 'ltr' }}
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
        >
          {Array.from({ length: level.size * level.size }, (_, i) => {
            const k = owner.get(i), e = ends.get(i)
            const color = e !== undefined ? COLORS[e] : k !== undefined ? COLORS[k] : undefined
            return (
              <div
                key={i}
                data-i={i}
                role="gridcell"
                aria-label={`${Math.floor(i / level.size) + 1}, ${(i % level.size) + 1}`}
                className={`board-cell ${color ? 'has-color' : ''} ${e !== undefined ? 'endpoint' : ''} ${k !== undefined ? 'path-cell' : ''}`}
                style={{ '--cell-color': color || 'transparent' } as CSSProperties}
              >
                {color && <span className={`cell-dot ${e !== undefined ? 'large' : ''}`} />}
                {k !== undefined && e === undefined && <span className="path-glow" />}
              </div>
            )
          })}
        </div>
        <div className="board-legend">{level.pairs.map((_, k) => <span key={k}><i style={{ background: COLORS[k] }} /></span>)}</div>
      </div>

      <div className="mg-msg">
        {t.moves}: {st.moves} · {doneCount(level, st)}/{level.pairs.length}
      </div>

      {done ? (
        <div className="success-box" style={{ marginTop: 12 }}>
          <div>
            <strong>{t.solved}{filled(level, st) ? ` ${t.perfect}` : ''}</strong>
            <small>{t.score}: {reward}</small>
            <button onClick={() => goTo(n + 1)}>{t.next}</button>
          </div>
        </div>
      ) : (
        <div className="mg-btns">
          <button className="mg-btn" onClick={() => apply(hint(level, cur.current))}>{t.hint}</button>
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
