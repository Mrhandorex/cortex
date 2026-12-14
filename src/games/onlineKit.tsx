import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { supabase } from '../lib/supabase'
import { Shell, type Lang } from './shared'
import { fmt, vt } from './versusText'

// Shared parts of the online head-to-head games (Dots & Boxes, Memory Duel). The server keeps the match and checks every move
// (supabase/online_games.sql); this kit searches for an opponent, polls the match once a second, and shows the waiting / no-opponent / error screens.
export type OMatch = {
  id: string; p1: string; p2: string | null; n1: string; n2: string; board: string; aux: string; turn: 1 | 2
  status: 'waiting' | 'playing' | 'done'; winner: 0 | 1 | 2; result: string; moves: number; last: number; line: number[]
}
export const WAIT_MS = 12000, TURN_MS = 45000
// a function that has no row to return gives back an object full of nulls, not null: only accept a real match
export const real = (x: unknown): x is OMatch => !!x && typeof (x as OMatch).id === 'string' && typeof (x as OMatch).board === 'string'

export function useOnlineMatch(game: string, claim: (id: string, est: number) => void) {
  const [m, setM] = useState<OMatch | null>(null), [me, setMe] = useState(0), [err, setErr] = useState(false), [busy, setBusy] = useState(false), [none, setNone] = useState(false)
  const [now, setNow] = useState(Date.now()), [since, setSince] = useState(Date.now())
  const uid = useRef(''), mRef = useRef<OMatch | null>(null), claimed = useRef(''), fell = useRef(false), fails = useRef(0), polling = useRef(false)
  mRef.current = m

  const take = useCallback((x: OMatch) => {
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
      const { data, error } = await sb.rpc('find_match', { p_game: game })
      if (!alive) return
      if (error || !real(data)) { setErr(true); return }
      setSince(Date.now()); take(data)
    })()
    return () => {
      alive = false
      const x = mRef.current
      if (supabase && x?.status === 'waiting') supabase.rpc('cancel_match', { p_id: x.id }).then(() => undefined)
    }
  }, [take, game])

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

  // clock for the 45 second rule: restarts whenever a move is made
  const moves = m?.moves ?? 0
  const [turnAt, setTurnAt] = useState(Date.now())
  useEffect(() => { setTurnAt(Date.now()) }, [moves, st])

  // payment for a finished game (the server decides the amount)
  useEffect(() => {
    if (m?.status === 'done' && me && claimed.current !== m.id) {
      claimed.current = m.id
      claim(m.id, m.winner === me ? 150 : m.winner === 0 ? 75 : 20)
    }
  }, [m?.status, m?.id, me]) // eslint-disable-line react-hooks/exhaustive-deps

  // one move on my turn: fn is the server function, args its arguments besides the match id
  const act = async (fn: string, args: Record<string, number>) => {
    const x = mRef.current
    if (!supabase || !x || busy || x.status !== 'playing' || x.turn !== me) return
    setBusy(true)
    const { data, error } = await supabase.rpc(fn, { p_id: x.id, ...args })
    setBusy(false)
    if (error || !real(data)) { fails.current++; return }
    take(data)
  }
  const resign = async () => {
    const x = mRef.current
    if (!supabase || !x || x.status !== 'playing') return
    const { data } = await supabase.rpc('resign_match', { p_id: x.id })
    if (real(data)) take(data)
  }
  const leave = async (onMenu: () => void) => {
    const x = mRef.current
    if (supabase && x?.status === 'playing') await supabase.rpc('resign_match', { p_id: x.id })
    onMenu()
  }

  const stage: 'err' | 'none' | 'wait' | 'play' = err ? 'err' : none ? 'none' : !m || m.status === 'waiting' ? 'wait' : 'play'
  return {
    m, me, busy, stage, act, resign, leave,
    waitLeft: Math.max(0, Math.ceil((WAIT_MS - (now - since)) / 1000)),
    turnLeft: Math.max(0, Math.ceil((TURN_MS - (now - turnAt)) / 1000)),
  }
}

type View = { lang: Lang; title: string; hint: string; onAgain: () => void; onMenu: () => void }

// what to show until the match is being played: connecting / searching / nobody found / connection problem
export function OnlineGate(p: View & { stage: 'err' | 'none' | 'wait'; searching: boolean; waitLeft: number }) {
  const t = vt(p.lang)
  const shell = (body: ReactNode) => <Shell lang={p.lang} title={p.title} hint={p.hint} stats="" onExit={p.onMenu}><div className="vs-menu">{body}</div></Shell>
  if (p.stage === 'err') return shell(<><p className="vs-note">{t.err}</p><div className="mg-msg"><button className="mg-btn pri" onClick={p.onAgain}>{t.again}</button></div></>)
  if (p.stage === 'none') return shell(<>
    <div className="vs-turn">{t.noOpp}</div>
    <p className="vs-note">{t.noOppSub}</p>
    <div className="mg-btns"><button className="mg-btn pri" onClick={p.onAgain}>{t.retry}</button><button className="mg-btn" onClick={p.onMenu}>{t.back}</button></div>
  </>)
  return shell(<>
    <div className="vs-search" aria-hidden="true"><i /><i /><i /></div>
    <div className="vs-turn">{p.searching ? t.srch : t.conn}</div>
    {p.searching && <p className="vs-note">{fmt(t.secs, { s: p.waitLeft })}</p>}
    <div className="mg-msg"><button className="mg-btn" onClick={p.onMenu}>{t.cancel}</button></div>
  </>)
}

// result panel of a finished online match
export function OnlineEnd(p: { lang: Lang; m: OMatch; me: number; oppName: string; onAgain: () => void; onMenu: () => void }) {
  const t = vt(p.lang), { m, me } = p
  const head = m.winner === 0 ? t.draw : m.winner === me ? t.youWin : fmt(t.win, { n: p.oppName })
  const why = m.result === 'timeout' ? (m.winner === me ? t.tOut2 : t.tOut1) : m.result === 'resign' ? (m.winner === me ? t.rs2 : t.rs1) : ''
  return (
    <div className="mg-end">
      <div className="mg-end__k">{head}</div>
      {why && <div className="vs-note">{why}</div>}
      <div className="mg-btns">
        <button className="mg-btn pri" onClick={p.onAgain}>{t.again}</button>
        <button className="mg-btn" onClick={p.onMenu}>{t.menu}</button>
      </div>
    </div>
  )
}
