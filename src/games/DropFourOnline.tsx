import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import { supabase } from '../lib/supabase'
import { Shell, type Lang } from './shared'
import { PCOL, PSYM } from './VersusKit'
import { C4C, C4R } from './versusEngines'
import { fmt, vt } from './versusText'

// Drop Four against a real player. Every rule is checked on the server (supabase/online_drop4.sql);
// this screen only asks to search, to drop a disc, to resign, and shows what the server says (polled once a second).
type Match = {
  id: string; p1: string; p2: string | null; n1: string; n2: string; board: string; turn: 1 | 2
  status: 'waiting' | 'playing' | 'done'; winner: 0 | 1 | 2; result: string; moves: number; last: number; line: number[]
}
const WAIT_MS = 12000, TURN_MS = 45000
// a function that has no row to return gives back an object full of nulls, not null: only accept a real match
const real = (x: unknown): x is Match => !!x && typeof (x as Match).id === 'string' && typeof (x as Match).board === 'string'

export default function DropFourOnline(p: { lang: Lang; claim: (id: string, est: number) => void; onAgain: () => void; onMenu: () => void }) {
  const t = vt(p.lang)
  const [m, setM] = useState<Match | null>(null), [me, setMe] = useState(0), [err, setErr] = useState(false), [busy, setBusy] = useState(false), [none, setNone] = useState(false)
  const [now, setNow] = useState(Date.now()), [since, setSince] = useState(Date.now())
  const uid = useRef(''), mRef = useRef<Match | null>(null), claimed = useRef(''), fell = useRef(false), fails = useRef(0), polling = useRef(false)
  mRef.current = m

  const take = useCallback((x: Match) => {
    setM(x)
    if (uid.current) setMe(x.p1 === uid.current ? 1 : 2)
  }, [])

  // find an opponent
  useEffect(() => {
    let alive = true
    ;(async () => {
      const sb = supabase
      if (!sb) { setErr(true); return }
      const s = await sb.auth.getSession()
      uid.current = s.data.session?.user.id ?? ''
      const { data, error } = await sb.rpc('find_match')
      if (!alive) return
      if (error || !real(data)) { setErr(true); return }
      setSince(Date.now()); take(data)
    })()
    return () => {
      alive = false
      const x = mRef.current
      if (supabase && x?.status === 'waiting') supabase.rpc('cancel_match', { p_id: x.id }).then(() => undefined)
    }
  }, [take])

  // poll the match once a second while it is waiting or being played
  const st = m?.status, id = m?.id
  useEffect(() => {
    if (!supabase || !id || st === 'done' || none) return
    const sb = supabase
    const tick = async () => {
      setNow(Date.now())
      const x = mRef.current
      if (!x || polling.current) return
      if (x.status === 'waiting' && Date.now() - since > WAIT_MS && !fell.current) {
        fell.current = true
        polling.current = true
        const { data } = await sb.rpc('cancel_match', { p_id: x.id })
        polling.current = false
        if (real(data)) take(data); else setNone(true)
        return
      }
      polling.current = true
      const { data, error } = await sb.rpc('get_match', { p_id: x.id })
      polling.current = false
      if (error || !real(data)) { if (++fails.current >= 6) setErr(true); return }
      fails.current = 0
      const y = data
      if (mRef.current && mRef.current.id === x.id && y.id === x.id && y.moves === x.moves && y.status === x.status && y.turn === x.turn) return
      take(y)
    }
    const iv = setInterval(tick, 1000)
    return () => clearInterval(iv)
  }, [id, st, since, none, take]) // eslint-disable-line react-hooks/exhaustive-deps

  // clock for the 45 second rule: restarts whenever a disc is dropped
  const moves = m?.moves ?? 0
  const [turnAt, setTurnAt] = useState(Date.now())
  useEffect(() => { setTurnAt(Date.now()) }, [moves, st])

  // payment for a finished game (the server decides the amount)
  useEffect(() => {
    if (m?.status === 'done' && me && claimed.current !== m.id) {
      claimed.current = m.id
      p.claim(m.id, m.winner === me ? 150 : m.winner === 0 ? 75 : 20)
    }
  }, [m?.status, m?.id, me]) // eslint-disable-line react-hooks/exhaustive-deps

  const drop = async (col: number) => {
    if (!supabase || !m || busy || m.status !== 'playing' || m.turn !== me) return
    setBusy(true)
    const { data, error } = await supabase.rpc('play_move', { p_id: m.id, p_col: col })
    setBusy(false)
    if (error || !real(data)) { fails.current++; return }
    take(data)
  }
  const resign = async () => {
    if (!supabase || !m || m.status !== 'playing') return
    const { data } = await supabase.rpc('resign_match', { p_id: m.id })
    if (real(data)) take(data)
  }
  const leave = async () => {
    if (supabase && m?.status === 'playing') await supabase.rpc('resign_match', { p_id: m.id })
    p.onMenu()
  }

  const title = t.cT
  if (err) return (
    <Shell lang={p.lang} title={title} hint={t.cH} stats="" onExit={p.onMenu}>
      <div className="vs-menu"><p className="vs-note">{t.err}</p><div className="mg-msg"><button className="mg-btn pri" onClick={p.onAgain}>{t.again}</button></div></div>
    </Shell>
  )
  if (none) return (
    <Shell lang={p.lang} title={title} hint={t.cH} stats="" onExit={p.onMenu}>
      <div className="vs-menu">
        <div className="vs-turn">{t.noOpp}</div>
        <p className="vs-note">{t.noOppSub}</p>
        <div className="mg-btns">
          <button className="mg-btn pri" onClick={p.onAgain}>{t.retry}</button>
          <button className="mg-btn" onClick={p.onMenu}>{t.back}</button>
        </div>
      </div>
    </Shell>
  )
  if (!m || m.status === 'waiting') {
    const left = Math.max(0, Math.ceil((WAIT_MS - (now - since)) / 1000))
    return (
      <Shell lang={p.lang} title={title} hint={t.cH} stats="" onExit={p.onMenu}>
        <div className="vs-menu">
          <div className="vs-search" aria-hidden="true"><i /><i /><i /></div>
          <div className="vs-turn">{m ? t.srch : t.conn}</div>
          {m && <p className="vs-note">{fmt(t.secs, { s: left })}</p>}
          <div className="mg-msg"><button className="mg-btn" onClick={p.onMenu}>{t.cancel}</button></div>
        </div>
      </Shell>
    )
  }

  const oppName = (me === 1 ? m.n2 : m.n1) || t.cpu
  const mine = m.turn === me, done = m.status === 'done'
  const left = Math.max(0, Math.ceil((TURN_MS - (now - turnAt)) / 1000))
  const head = m.winner === 0 ? t.draw : m.winner === me ? t.youWin : fmt(t.win, { n: oppName })
  const why = m.result === 'timeout' ? (m.winner === me ? t.tOut2 : t.tOut1) : m.result === 'resign' ? (m.winner === me ? t.rs2 : t.rs1) : ''
  const line = new Set(m.line)
  return (
    <Shell lang={p.lang} title={title} hint={t.cH} stats="" onExit={leave} swipe={false}>
      <div className="vs-final" style={{ marginBottom: 4, display: 'flex', justifyContent: 'center', gap: 18 }}>
        <span style={{ color: PCOL[me - 1] }}>{PSYM[me - 1]} {t.you}</span>
        <span style={{ color: PCOL[2 - me] }}>{PSYM[2 - me]} {oppName}</span>
      </div>
      <div className="vs-turn" style={{ color: PCOL[m.turn - 1] }}>{done ? ' ' : `${PSYM[m.turn - 1]} ${mine ? t.yourTurn : fmt(t.oppMove, { n: oppName })} · ${fmt(t.secs, { s: left })}`}</div>
      <div className="c4-board" dir="ltr">
        {Array.from({ length: C4C }, (_, col) => (
          <button key={col} className="c4-col" disabled={done || !mine || busy || m.board[col] !== '0'} onClick={() => drop(col)} aria-label={`${col + 1}`}>
            {Array.from({ length: C4R }, (_, r) => {
              const i = r * C4C + col, v = Number(m.board[i])
              return <i key={r} className={'c4-cell' + (v ? ' p' + v : '') + (line.has(i) ? ' win' : '') + (i === m.last ? ' last' : '')} style={{ '--r': r } as CSSProperties}>{v ? PSYM[v - 1] : ''}</i>
            })}
          </button>
        ))}
      </div>
      {!done && <div className="mg-msg"><button className="mg-btn" onClick={resign}>{t.resign}</button></div>}
      {done && (
        <div className="mg-end">
          <div>{head}</div>
          {why && <div className="vs-note">{why}</div>}
          <div className="mg-btns">
            <button className="mg-btn pri" onClick={p.onAgain}>{t.again}</button>
            <button className="mg-btn" onClick={p.onMenu}>{t.menu}</button>
          </div>
        </div>
      )}
    </Shell>
  )
}
