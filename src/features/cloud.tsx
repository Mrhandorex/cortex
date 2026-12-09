import { useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'

export type Row = { coins: number; xp: number; played: number; best: Record<string, number>; owned: string[]; avatar: string; frame: string; days?: number; streak?: number; best_streak?: number; last_day?: string | null }
export type BoardRow = { username: string; score: number; is_me: boolean }
export type Cloud = {
  enabled: boolean
  email: string | null
  signIn: (email: string) => Promise<string | null>
  signOut: () => Promise<void>
  submit: (game: string, score: number) => Promise<string | null>
  choose: (kind: 'avatar' | 'frame', v: string) => Promise<string | null>
  photo: (jpeg: Blob) => Promise<string | null>
  board: (game: string) => Promise<BoardRow[]>
}

// apply(row) puts the server profile into the UI state; apply(null) resets it after sign-out.
export function useCloud(apply: (r: Row | null) => void): Cloud {
  const [session, setSession] = useState<Session | null>(null)

  useEffect(() => {
    if (!supabase) return
    supabase.auth.getSession().then(({ data }: { data: { session: Session | null } }) => setSession(data.session))
    const { data } = supabase.auth.onAuthStateChange((_e: unknown, s: Session | null) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])

  const uid = session?.user.id
  useEffect(() => {
    if (!supabase || !uid) return
    supabase.from('profiles').select('*').maybeSingle().then(({ data }: { data: Row | null }) => { if (data) apply(data) })
  }, [uid]) // eslint-disable-line react-hooks/exhaustive-deps

  const rpc = async (fn: string, args: object) => {
    const { data, error } = await supabase!.rpc(fn, args)
    if (error) return error.message as string
    apply(data as Row)
    return null
  }

  return {
    enabled: !!supabase,
    email: session?.user.email ?? null,
    signIn: async email => {
      const { error } = await supabase!.auth.signInWithOtp({ email, options: { emailRedirectTo: window.location.origin } })
      return error?.message ?? null
    },
    signOut: async () => { await supabase!.auth.signOut(); apply(null) },
    submit: (game, score) => rpc('submit_score', { p_game: game, p_score: score }),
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
  }
}

export function AuthBox({ cloud, x }: { cloud: Cloud; x: Record<string, string> }) {
  const [email, setEmail] = useState(''), [msg, setMsg] = useState('')
  if (!cloud.enabled) return null
  if (cloud.email) {
    return (
      <div className="sx-auth">
        <span>{x.as} {cloud.email}</span>
        <button className="ghost-button" onClick={cloud.signOut}>{x.signout}</button>
      </div>
    )
  }
  return (
    <div className="sx-auth">
      <p>{x.cloud}</p>
      <input type="email" value={email} placeholder={x.email} onChange={e => setEmail(e.target.value)} />
      <button className="primary-button" onClick={async () => setMsg((await cloud.signIn(email.trim())) ?? x.sent)}>{x.send}</button>
      {msg && <p className="sx-note">{msg}</p>}
    </div>
  )
}
