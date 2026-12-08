import { useEffect, useState } from 'react'
import { End, HintBtn, type P, Shell, pick, rnd, tr, withReplay } from './shared'

const PAIRS = [['■', '▣'], ['●', '◉'], ['▲', '△'], ['◆', '◇'], ['★', '☆'], ['♥', '♡']]

const make = (n: number) => {
  const size = Math.min(5, 3 + (n >> 2)), [a, b] = pick(PAIRS), sw = Math.random() < 0.5
  return { size, base: sw ? b : a, odd: sw ? a : b, at: rnd(0, size * size - 1), hue: rnd(0, 360) }
}

function Game({ lang, onComplete, onExit, again }: P) {
  const t = tr(lang)
  const [n, setN] = useState(0), [time, setTime] = useState(30), [q, setQ] = useState(() => make(0))
  const [hints, setHints] = useState(3), [shown, setShown] = useState(false)
  const over = time <= 0
  useEffect(() => {
    if (over) return
    const i = setInterval(() => setTime(x => Math.max(0, x - 1)), 1000)
    return () => clearInterval(i)
  }, [over])
  const tap = (i: number) => {
    if (over) return
    if (i === q.at) { setN(n + 1); setTime(x => Math.min(30, x + 2)); setQ(make(n + 1)); setShown(false) }
    else setTime(x => Math.max(0, x - 3))
  }
  const useHint = () => { if (hints > 0 && !over) { setHints(hints - 1); setTime(x => Math.max(1, x - 3)); setShown(true) } }
  return (
    <Shell lang={lang} title={t.oddT} hint={t.oddH} stats={`${t.time} ${time} · ${t.score} ${n * 10}`} onExit={onExit}>
      {over ? (
        <End lang={lang} score={n * 10} onComplete={onComplete} again={again} onExit={onExit} />
      ) : (
        <>
        <div className="mg-grid" style={{ gridTemplateColumns: `repeat(${q.size},1fr)` }}>
          {Array.from({ length: q.size * q.size }, (_, i) => (
            <button key={i} className={'mg-cell' + (shown && i === q.at ? ' hint' : '')} style={{ color: `hsl(${q.hue} 80% 65%)`, fontSize: q.size > 4 ? '1.6rem' : '2.2rem' }} onClick={() => tap(i)}>
              {i === q.at ? q.odd : q.base}
            </button>
          ))}
        </div>
        <div className="mg-btns"><HintBtn lang={lang} left={hints} onClick={useHint} /></div>
        </>
      )}
    </Shell>
  )
}
export default withReplay(Game)
