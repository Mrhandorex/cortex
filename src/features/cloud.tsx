import { useEffect, useRef, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'

export type Row = { username?: string; coins: number; xp: number; played: number; best: Record<string, number>; owned: string[]; avatar: string; frame: string; days?: number; streak?: number; best_streak?: number; last_day?: string | null; progress?: Record<string, number> }
export type DayStats = Record<string, { games: number; xp: number }>
export type Ranks = { today: Record<string, { rank: number; players: number }>; best: { rank: number; game: string; day: string; players: number } | null }
export type Invites = { count: number; coins: number }
export type BoardRow = { username: string; aka: string; score: number; coins: number; is_me: boolean; wins?: number }
export type Cloud = {
  enabled: boolean
  ready: boolean // the saved sign-in has been looked up (before that, we do not know yet whether the player is signed in)
  email: string | null
  uid: string | null
  username: string | null // the name shown in the Compete ranking
  createdAt: string | null // when the account was created
  verified: boolean // the e-mail address was confirmed (by opening a link sent to it)
  lastSignIn: string | null // ISO date of the last sign-in on this account
  meta: Record<string, string> // optional account details (name, phone, birth, region)
  signIn: (email: string) => Promise<string | null>
  signInPassword: (email: string, password: string) => Promise<string | null>
  setPassword: (password: string) => Promise<string | null>
  updateMeta: (m: Record<string, string>) => Promise<string | null>
  signInOAuth: (provider: string) => Promise<string | null>
  changeEmail: (email: string) => Promise<string | null> // sends a confirmation link to the new address
  setUsername: (name: string) => Promise<string | null>
  exportData: () => Promise<Record<string, unknown>> // everything the account holds, for the "download my data" button
  signOutOthers: () => Promise<string | null>
  deleteAccount: () => Promise<string | null>
  week: () => Promise<DayStats> // finished games and points per day, last 7 days
  ranks: () => Promise<Ranks | null> // today's rank per game and the best rank ever
  invites: () => Promise<Invites | null> // friends who joined through the player's link
  refCode: () => Promise<string | null> // personal invite code (created on first use)
  claimReferral: (code: string) => Promise<string | null> // new account used a friend's link: 1 Gold coin each
  signOut: () => Promise<void>
  submit: (game: string, score: number) => Promise<string | null>
  startGame: (game: string) => Promise<string | null> // a round begins: the server notes the time and checks the score against the time played
  saveProgress: (game: string, cleared: number) => Promise<string | null> // levels cleared in a game with levels
  claimOnline: (matchId: string) => Promise<string | null> // reward for a finished online game, decided by the server
  choose: (kind: 'avatar' | 'frame', v: string) => Promise<string | null>
  photo: (jpeg: Blob) => Promise<string | null>
  board: (game: string) => Promise<BoardRow[]>
  boardOnline: (game: string) => Promise<BoardRow[]>
  boardGlobal: (kind: 'solo' | 'online') => Promise<BoardRow[]>
}

// apply(row) puts the server profile into the UI state; apply(null) resets it after sign-out.
export function useCloud(apply: (r: Row | null) => void): Cloud {
  const [session, setSession] = useState<Session | null>(null)
  const [ready, setReady] = useState(!supabase)
  const [username, setUsername] = useState<string | null>(null)
  const last = useRef(''), gen = useRef(0) // last row applied; counts our own writes so a slow background read never overwrites a fresh answer
  const take = (r: Row) => { last.current = JSON.stringify(r); if (r.username) setUsername(r.username); apply(r) }

  useEffect(() => {
    if (!supabase) return
    supabase.auth.getSession().then(({ data }: { data: { session: Session | null } }) => { setSession(data.session); setReady(true) }, () => setReady(true))
    const { data } = supabase.auth.onAuthStateChange((_e: unknown, s: Session | null) => { setSession(s); setReady(true) })
    return () => data.subscription.unsubscribe()
  }, [])

  const uid = session?.user.id
  useEffect(() => {
    if (!supabase || !uid) return
    supabase.from('profiles').select('*').maybeSingle().then(({ data }: { data: Row | null }) => { if (data) take(data) })
  }, [uid]) // eslint-disable-line react-hooks/exhaustive-deps

  // Keeping devices in step: the profile (avatar, frame, coins, photo...) is re-read when the tab or app comes back,
  // when the window gets focus or the network returns, and every 15 s while the page is visible. A change made in the app
  // therefore shows up in the browser (and the other way round) without reloading. Unchanged rows are ignored.
  useEffect(() => {
    if (!supabase || !uid) return
    let busy = false
    const pull = () => {
      if (busy || document.visibilityState !== 'visible') return
      busy = true
      const g = gen.current
      supabase!.from('profiles').select('*').maybeSingle()
        .then(({ data }: { data: Row | null }) => {
          busy = false
          if (!data || g !== gen.current || JSON.stringify(data) === last.current) return
          take(data)
        }, () => { busy = false })
    }
    const timer = window.setInterval(pull, 15000)
    document.addEventListener('visibilitychange', pull)
    window.addEventListener('focus', pull)
    window.addEventListener('pageshow', pull)
    window.addEventListener('online', pull)
    return () => {
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', pull)
      window.removeEventListener('focus', pull)
      window.removeEventListener('pageshow', pull)
      window.removeEventListener('online', pull)
    }
  }, [uid]) // eslint-disable-line react-hooks/exhaustive-deps

  const rpc = async (fn: string, args: object) => {
    gen.current++
    const { data, error } = await supabase!.rpc(fn, args)
    if (error) return error.message as string
    take(data as Row)
    return null
  }

  return {
    enabled: !!supabase,
    ready,
    email: session?.user.email ?? null,
    uid: uid ?? null,
    username: uid ? username : null,
    createdAt: session?.user.created_at ?? null,
    verified: !!session?.user.email_confirmed_at,
    lastSignIn: session?.user.last_sign_in_at ?? null,
    meta: Object.fromEntries(Object.entries(session?.user.user_metadata ?? {}).filter(([, v]) => typeof v === 'string')) as Record<string, string>,
    signIn: async email => {
      // a friend's invite code travels with the sign-up, so it survives opening the e-mail link in another browser
      let ref = ''
      try { ref = localStorage.getItem('cortex-ref') || '' } catch { /* storage unavailable */ }
      const { error } = await supabase!.auth.signInWithOtp({ email, options: { emailRedirectTo: window.location.origin, ...(ref ? { data: { ref } } : {}) } })
      return error?.message ?? null
    },
    signInPassword: async (email, password) => {
      const { error } = await supabase!.auth.signInWithPassword({ email, password })
      return error?.message ?? null
    },
    setPassword: async password => {
      const { error } = await supabase!.auth.updateUser({ password })
      return error?.message ?? null
    },
    updateMeta: async m => {
      const { error } = await supabase!.auth.updateUser({ data: m })
      return error?.message ?? null
    },
    // "Sign out everywhere else": every other device loses its session, this one stays signed in.
    signOutOthers: async () => {
      const { error } = await supabase!.auth.signOut({ scope: 'others' })
      return error?.message ?? null
    },
    // Removes the photo, then the account itself (profile and scores go with it, see supabase/delete_account.sql).
    deleteAccount: async () => {
      if (uid) await supabase!.storage.from('avatars').remove([`${uid}/avatar.jpg`]).catch(() => null)
      const { error } = await supabase!.rpc('delete_my_account')
      if (error) return error.message as string
      await supabase!.auth.signOut().catch(() => null)
      apply(null)
      return null
    },
    signOut: async () => { await supabase!.auth.signOut(); setUsername(null); apply(null) },
    week: async () => {
      const since = new Date(Date.now() - 6 * 864e5).toISOString().slice(0, 10)
      const { data } = await supabase!.from('scores').select('day,score').gte('day', since).limit(3000)
      const out: DayStats = {}
      for (const r of (data ?? []) as { day: string; score: number }[]) { const o = out[r.day] ?? { games: 0, xp: 0 }; o.games++; o.xp += r.score; out[r.day] = o }
      return out
    },
    ranks: async () => {
      const { data, error } = await supabase!.rpc('my_ranks')
      return error ? null : (data as Ranks)
    },
    invites: async () => {
      const { data, error } = await supabase!.rpc('my_referrals')
      return error ? null : (data as Invites)
    },
    signInOAuth: async provider => {
      const { error } = await supabase!.auth.signInWithOAuth({ provider: provider as never, options: { redirectTo: window.location.origin } })
      return error?.message ?? null
    },
    changeEmail: async email => {
      const { error } = await supabase!.auth.updateUser({ email }, { emailRedirectTo: window.location.origin })
      return error?.message ?? null
    },
    setUsername: name => rpc('set_username', { p_name: name }),
    exportData: async () => {
      const profile = (await supabase!.from('profiles').select('*').maybeSingle()).data
      const scores = (await supabase!.from('scores').select('game_id,score,day,created_at').order('created_at', { ascending: true }).limit(5000)).data
      return { profile, scores: scores ?? [] }
    },
    refCode: async () => {
      const { data, error } = await supabase!.rpc('get_ref_code')
      return error ? null : (data as string)
    },
    claimReferral: code => rpc('claim_referral', { p_code: code }),
    submit: (game, score) => rpc('submit_score', { p_game: game, p_score: score }),
    startGame: async game => { const { error } = await supabase!.rpc('start_game', { p_game: game }); return error ? error.message : null },
    saveProgress: (game, cleared) => rpc('save_progress', { p_key: game, p_val: cleared }),
    claimOnline: matchId => rpc('claim_online', { p_id: matchId }),
    choose: (kind, v) => rpc('choose_item', { p_kind: kind, p_value: v }),
    photo: async jpeg => {
      const { error } = await supabase!.storage.from('avatars').upload(`${uid}/avatar.jpg`, jpeg, { upsert: true, contentType: 'image/jpeg', cacheControl: '3600' })
      if (error) return error.message as string
      return rpc('set_photo', {})
    },
    board: async game => {
      const { data } = await supabase!.rpc('daily_leaderboard', { p_game: game })
      return (data ?? []) as BoardRow[]
    },
    boardGlobal: async kind => {
      const { data } = await supabase!.rpc('global_leaderboard', { p_kind: kind })
      return (data ?? []) as BoardRow[]
    },
    boardOnline: async game => {
      const { data } = await supabase!.rpc('daily_online_leaderboard', { p_game: game })
      return (data ?? []) as BoardRow[]
    },
  }
}
