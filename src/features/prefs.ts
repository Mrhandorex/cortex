import { useEffect, useState } from 'react'

// Device preferences (sound, vibration, reduced motion). Kept on this device only, like the language of a phone.
const KEY = 'cortex-prefs-v1'
export type Prefs = { sound: boolean; vibrate: boolean; reduceMotion: boolean }
const DEFAULT: Prefs = { sound: true, vibrate: true, reduceMotion: false }

export const readPrefs = (): Prefs => {
  try { return { ...DEFAULT, ...JSON.parse(localStorage.getItem(KEY) || '{}') } } catch { return DEFAULT }
}

// "Reduce motion" switches animations off for the whole page; the device's own setting is also respected by the CSS.
export const applyPrefs = (p: Prefs = readPrefs()) => document.documentElement.classList.toggle('reduce-motion', p.reduceMotion)

export const writePrefs = (p: Prefs) => {
  try { localStorage.setItem(KEY, JSON.stringify(p)) } catch { /* storage unavailable */ }
  applyPrefs(p)
  window.dispatchEvent(new Event('cortex-prefs'))
}

export function usePrefs(): [Prefs, (patch: Partial<Prefs>) => void] {
  const [p, setP] = useState(readPrefs)
  useEffect(() => {
    const on = () => setP(readPrefs())
    window.addEventListener('cortex-prefs', on)
    return () => window.removeEventListener('cortex-prefs', on)
  }, [])
  return [p, patch => writePrefs({ ...readPrefs(), ...patch })]
}

// Short sounds made with the browser's audio API (no files to download) and a short vibration where the phone allows it.
export type Cue = 'done' | 'buy' | 'gift'
let ac: AudioContext | null = null
const audio = (): AudioContext | null => {
  try {
    if (!ac) {
      const C = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      if (!C) return null
      ac = new C()
    }
    if (ac.state === 'suspended') void ac.resume()
    return ac
  } catch { return null }
}
const NOTES: Record<Cue, [number, number][]> = { // [frequency Hz, start s]
  done: [[523, 0], [659, 0.1], [784, 0.2]],
  buy: [[988, 0], [1319, 0.09]],
  gift: [[784, 0], [988, 0.1], [1319, 0.2]],
}
const BUZZ: Record<Cue, number[]> = { done: [40, 50, 40], buy: [30], gift: [30, 40, 30] }

export const feedback = (cue: Cue) => {
  const p = readPrefs()
  if (p.sound) {
    const a = audio()
    if (a) for (const [f, t] of NOTES[cue]) {
      const o = a.createOscillator(), g = a.createGain(), t0 = a.currentTime + t
      o.type = 'sine'; o.frequency.value = f
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.07, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.22)
      o.connect(g); g.connect(a.destination); o.start(t0); o.stop(t0 + 0.25)
    }
  }
  if (p.vibrate) { try { navigator.vibrate?.(BUZZ[cue]) } catch { /* not supported */ } }
}
export const canVibrate = () => typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function'
