import { useEffect, useMemo, useRef, useState } from 'react'
import { Shell, type P, tr, withReplay } from './shared'
import { LEVELS, PER_LEVEL, levelQuestions } from './riddleGen'

// Riddle Lab: 30 levels of 10 word problems, four choices each, no timer.
// A level opens when the one before it is cleared with 10 right answers out of 10. Progress is kept on this device
// and (for signed-in players) on the account, so the player comes back to the level where they stopped, even a long time later.
const KEY = 'cortex-riddle-v1'
type Cur = { lv: number; seed: number; i: number }
type Saved = { done: number; cur?: Cur }

const load = (): Saved => {
  try {
    const j = JSON.parse(localStorage.getItem(KEY) || '{}'), done = Math.max(0, Math.min(LEVELS, Math.floor(Number(j.done) || 0)))
    const c = j.cur, ok = c && Number.isInteger(c.lv) && c.lv >= 1 && c.lv <= LEVELS && Number.isInteger(c.seed) && Number.isInteger(c.i) && c.i > 0 && c.i < PER_LEVEL
    return { done, cur: ok ? { lv: c.lv, seed: c.seed, i: c.i } : undefined }
  } catch { return { done: 0 } }
}
const store = (s: Saved) => { try { localStorage.setItem(KEY, JSON.stringify(s)) } catch { /* private mode: progress then lives only in this visit */ } }
const newSeed = () => 1 + Math.floor(Math.random() * 999999999)

function Game({ lang, onComplete, onExit, progress, onProgress }: P) {
  const t = tr(lang)
  const [sv, setSv] = useState<Saved>(load)
  const done = Math.max(sv.done, Math.min(LEVELS, progress ?? 0))
  const cur = sv.cur && sv.cur.lv <= done + 1 ? sv.cur : undefined
  const [phase, setPhase] = useState<'map' | 'play' | 'win' | 'lose'>('map')
  const [lv, setLv] = useState(1), [seed, setSeed] = useState(1), [i, setI] = useState(0)
  const [chosen, setChosen] = useState<number | null>(null), [note, setNote] = useState(''), [first, setFirst] = useState(false), [pts, setPts] = useState(0)
  const alive = useRef(true)
  useEffect(() => { alive.current = true; return () => { alive.current = false } }, [])
  // the progress kept on this device is also sent to the account (the server keeps the highest number)
  useEffect(() => { if (onProgress && sv.done > (progress ?? 0)) onProgress(sv.done) }, [progress]) // eslint-disable-line react-hooks/exhaustive-deps

  const qs = useMemo(() => (phase === 'map' ? [] : levelQuestions(lv, seed, lang)), [phase === 'map', lv, seed, lang]) // eslint-disable-line react-hooks/exhaustive-deps
  const q = qs[i]

  const start = (n: number) => {
    const resume = cur && cur.lv === n ? cur : undefined
    setLv(n); setSeed(resume ? resume.seed : newSeed()); setI(resume ? resume.i : 0); setChosen(null); setNote(''); setPhase('play')
  }
  const finish = () => {
    const isFirst = lv === done + 1, score = isFirst ? 50 + 10 * lv : 20, nd = Math.max(done, lv)
    setSv({ done: nd }); store({ done: nd }); if (nd > done) onProgress?.(nd)
    setFirst(isFirst); setPts(score); setPhase('win')
    onComplete({ score, coins: Math.floor(score / 10) })
  }
  const answer = (k: number) => {
    if (phase !== 'play' || chosen !== null) return
    const right = k === q.correct
    setChosen(k)
    setTimeout(() => {
      if (!alive.current) return
      if (!right) { setSv(s => { const n = { done: s.done }; store(n); return n }); setPhase('lose'); return }
      if (i + 1 >= PER_LEVEL) { finish(); return }
      const nx = { done: sv.done, cur: { lv, seed, i: i + 1 } }
      setSv(nx); store(nx); setI(i + 1); setChosen(null)
    }, right ? 700 : 1500)
  }
  const tapLevel = (n: number) => { if (n > done + 1) { setNote(t.rlLock.replace('{n}', String(done + 1))); return } setNote(''); start(n) }

  const wide = !!q && q.opts.some(o => o.length > 12)
  const stats = phase === 'map' ? `${done}/${LEVELS}` : `${t.level} ${lv}`
  const back = phase === 'play' ? () => setPhase('map') : onExit

  return (
    <Shell lang={lang} title={t.rlT} hint={t.rlH} stats={stats} onExit={back}>
      {phase === 'map' && (
        <>
          <div className="rl-top"><span>{done}/{LEVELS} {t.rlCleared}</span><div className="rl-prog"><i style={{ width: `${(done / LEVELS) * 100}%` }} /></div></div>
          {done >= LEVELS
            ? <p className="rl-all">{t.rlAllDone}</p>
            : <div className="mg-msg"><button className="mg-btn pri" onClick={() => start(done + 1)}>{cur && cur.lv === done + 1 ? t.rlResume.replace('{n}', String(cur.i + 1)) : t.rlStartLv.replace('{n}', String(done + 1))}</button></div>}
          <div className="rl-map" role="list">
            {Array.from({ length: LEVELS }, (_, k) => k + 1).map(n => {
              const st = n <= done ? 'ok' : n === done + 1 ? 'cur' : 'lock'
              return (
                <button key={n} role="listitem" className={`rl-lv ${st}`} onClick={() => tapLevel(n)} aria-label={`${t.level} ${n}${st === 'lock' ? ' 🔒' : ''}`}>
                  <b>{n}</b><span aria-hidden>{st === 'ok' ? '✓' : st === 'lock' ? '🔒' : '▶'}</span>
                </button>
              )
            })}
          </div>
          <div className="rl-note">{note}</div>
        </>
      )}
      {phase === 'play' && q && (
        <>
          <div className="rl-dots" aria-hidden>{Array.from({ length: PER_LEVEL }, (_, k) => <b key={k} className={k < i ? 'ok' : k === i ? 'now' : ''} />)}</div>
          <div className="rl-meta"><span>{t.level} {lv} · {t.qNo} {i + 1}/{PER_LEVEL}</span></div>
          <div className="rl-body">{q.body}</div>
          <div className={'mg-opts rl-opts' + (wide ? ' wide' : '')}>
            {q.opts.map((o, k) => (
              <button key={`${i}-${k}`} disabled={chosen !== null}
                className={chosen === null ? '' : k === q.correct ? 'good' : k === chosen ? 'bad' : 'dim'} onClick={() => answer(k)}>{o}</button>
            ))}
          </div>
          <div className="mg-msg">{chosen === null ? '' : chosen === q.correct ? t.rlRight : t.rlWrongAns}</div>
        </>
      )}
      {phase === 'win' && (
        <div className="mg-end">
          <div>{t.rlWin}</div>
          <div className="big">{t.level} {lv}</div>
          <div>+{Math.floor(pts / 10)} {t.coins}</div>
          {lv < LEVELS && first && <div className="rl-unl">🔓 {t.rlUnl.replace('{n}', String(lv + 1))}</div>}
          {lv >= LEVELS && <div className="rl-unl">{t.rlAllDone}</div>}
          <div className="mg-btns">
            {lv < LEVELS && <button className="mg-btn pri" onClick={() => start(lv + 1)}>{t.rlNext}</button>}
            <button className="mg-btn" onClick={() => setPhase('map')}>{t.rlMapBtn}</button>
          </div>
        </div>
      )}
      {phase === 'lose' && (
        <div className="mg-end">
          <div>{t.rlLose}</div>
          <div className="big">{t.level} {lv}</div>
          <div className="rl-sub">{t.rlLoseSub}</div>
          <div className="mg-btns">
            <button className="mg-btn pri" onClick={() => start(lv)}>{t.rlRetry}</button>
            <button className="mg-btn" onClick={() => setPhase('map')}>{t.rlMapBtn}</button>
          </div>
        </div>
      )}
    </Shell>
  )
}
export default withReplay(Game)
