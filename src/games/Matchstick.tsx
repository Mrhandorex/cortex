import { useState } from 'react'
import { End, HintBtn, type P, Shell, pick, tr, withReplay } from './shared'

// 7-segment masks for digits 0-9 (a=1,b=2,c=4,d=8,e=16,f=32,g=64)
const D = [63, 6, 91, 79, 102, 109, 125, 7, 127, 111]
const G = [[8, 2, 24, 7], [33, 10, 7, 24], [33, 38, 7, 24], [8, 63, 24, 7], [1, 38, 7, 24], [1, 10, 7, 24], [8, 32.5, 24, 7]]
const O = [[8, 32.5, 24, 7], [16.5, 20, 7, 24]] // operator: bit0 = horizontal, bit1 = vertical ('+' = 3, '−' = 1)
const SYM: ([number, number[][]] | null)[] = [[0, G], [7, O], [9, G], null, [16, G]] // a op b = c

const bits = (m: number, n: number) => Array.from({ length: n }, (_, i) => !!((m >> i) & 1))
const mask = (s: boolean[], o: number, n: number) => s.slice(o, o + n).reduce((x, v, i) => x | (v ? 1 << i : 0), 0)
const build = (a: number, o: number, b: number, c: number) => [...bits(D[a], 7), ...bits(o, 2), ...bits(D[b], 7), ...bits(D[c], 7)]
const parse = (s: boolean[]) => {
  const a = D.indexOf(mask(s, 0, 7)), o = mask(s, 7, 2), b = D.indexOf(mask(s, 9, 7)), c = D.indexOf(mask(s, 16, 7))
  return a < 0 || b < 0 || c < 0 || (o !== 1 && o !== 3) ? null : { a, o, b, c }
}
const ok = (s: boolean[]) => {
  const p = parse(s)
  return !!p && (p.o === 3 ? p.a + p.b : p.a - p.b) === p.c
}

const EQS: number[][] = []
for (let a = 0; a < 10; a++)
  for (let b = 0; b < 10; b++)
    for (const o of [1, 3]) { const c = o === 3 ? a + b : a - b; if (c >= 0 && c < 10) EQS.push([a, o, b, c]) }

// Start from a true equation, move one stick so that it becomes false but still readable:
// the original equation is therefore always a valid solution.
function gen(): boolean[] {
  for (;;) {
    const [a, o, b, c] = pick(EQS), s = build(a, o, b, c), out: boolean[][] = []
    s.forEach((x, i) => { if (x) s.forEach((y, j) => { if (!y) { const t = [...s]; t[i] = false; t[j] = true; if (parse(t) && !ok(t)) out.push(t) } }) })
    if (out.length) return pick(out)
  }
}

// One way to finish the puzzle from the current position (or null if the player must put the stick back first).
function advise(s: boolean[], held: number | null): { from: number | null; to: number } | null {
  if (held === null) {
    for (let i = 0; i < s.length; i++) if (s[i])
      for (let j = 0; j < s.length; j++) if (!s[j]) { const t = [...s]; t[i] = false; t[j] = true; if (ok(t)) return { from: i, to: j } }
    return null
  }
  for (let j = 0; j < s.length; j++) if (!s[j] && j !== held) { const t = [...s]; t[j] = true; if (ok(t)) return { from: null, to: j } }
  return { from: null, to: held } // wrong stick in hand: put it back
}

function Game({ lang, onComplete, onExit, again }: P) {
  const t = tr(lang)
  const [n, setN] = useState(0), [st, setSt] = useState(gen), [held, setHeld] = useState<number | null>(null)
  const [first, setFirst] = useState(st), [moved, setMoved] = useState(false), [msg, setMsg] = useState('')
  const [hints, setHints] = useState(3), [used, setUsed] = useState(0), [tip, setTip] = useState<number | null>(null)
  const reset = () => { setSt(first); setHeld(null); setMoved(false); setMsg(''); setTip(null) }
  const useHint = () => {
    if (hints <= 0 || msg === t.solved) return
    const a = moved && held === null ? advise(first, null) : advise(st, held)
    if (!a) return
    if (moved && held === null) { setSt(first); setMoved(false); setMsg('') }
    setHints(hints - 1); setUsed(used + 1)
    setTip(held === null ? a.from : a.to)
  }

  const click = (i: number) => {
    if (msg === t.solved) return
    const s = [...st]
    setTip(null)
    if (held === null) { if (!moved && s[i]) { s[i] = false; setSt(s); setHeld(i) } return }
    if (s[i]) return
    s[i] = true; setSt(s); setHeld(null)
    if (i === held) return // put it back where it was
    setMoved(true)
    if (ok(s)) {
      setMsg(t.solved)
      setTimeout(() => { const g = gen(); setN(x => x + 1); setFirst(g); setSt(g); setMoved(false); setMsg(''); setTip(null) }, 900)
    } else setMsg(t.wrong)
  }

  return (
    <Shell lang={lang} title={t.mchT} hint={t.mchH} stats={`${n}/5`} onExit={onExit}>
      {n >= 5 ? (
        <End lang={lang} score={100 - used * 10} onComplete={onComplete} again={again} onExit={onExit} />
      ) : (
        <>
          <div className="mg-eq">
            {SYM.map((x, k) => x ? (
              <svg key={k} viewBox="0 0 41 72">
                {x[1].map((r, j) => {
                  const i = x[0] + j
                  return <rect key={j} x={r[0]} y={r[1]} width={r[2]} height={r[3]} rx="3"
                    className={'mg-st' + (st[i] ? ' on' : '') + (held === i ? ' held' : '') + (tip === i ? ' hint' : '')} onClick={() => click(i)} />
                })}
              </svg>
            ) : (
              <svg key={k} viewBox="0 0 41 72">
                <rect x="8" y="22" width="24" height="7" rx="3" className="mg-st on fixed" />
                <rect x="8" y="43" width="24" height="7" rx="3" className="mg-st on fixed" />
              </svg>
            ))}
          </div>
          <div className="mg-msg">{msg}</div>
          <div className="mg-btns">
            <HintBtn lang={lang} left={hints} onClick={useHint} />
            <button className="mg-btn" onClick={reset}>{t.reset}</button>
          </div>
        </>
      )}
    </Shell>
  )
}
export default withReplay(Game)
