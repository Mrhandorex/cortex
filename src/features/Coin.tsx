import { asLang } from './legalMeta'

// One balance, three coins: Silver is the base unit, 1 Gold = 1,000 Silver, 1 Platinum = 1,000 Gold.
// The balance is shown with the highest coin it reaches (640 -> Silver, 1,500 -> 1.5 Gold, 2,300,000 -> 2.3 Platinum).
const BASE = (import.meta.env.BASE_URL as string | undefined) ?? '/'

export type Tier = 'silver' | 'gold' | 'platinum'
export const UNIT: Record<Tier, number> = { silver: 1, gold: 1000, platinum: 1_000_000 }

const NAMES: Record<ReturnType<typeof asLang>, Record<Tier, string>> = {
  EN: { silver: 'Silver', gold: 'Gold', platinum: 'Platinum' },
  FR: { silver: 'Argent', gold: 'Or', platinum: 'Platine' },
  ES: { silver: 'Plata', gold: 'Oro', platinum: 'Platino' },
  AR: { silver: 'فضة', gold: 'ذهب', platinum: 'بلاتين' },
}
export const coinName = (lang: string, tier: Tier) => NAMES[asLang(lang)][tier]

export const tierOf = (n: number): Tier => (n >= UNIT.platinum ? 'platinum' : n >= UNIT.gold ? 'gold' : 'silver')

// Amount in the highest coin, cut (never rounded up) to 2 decimals: 1,150 -> "1.15", 999,999 -> "999.99"
export function coinAmount(n: number): { tier: Tier; text: string } {
  const v = Math.max(0, Math.floor(Number.isFinite(n) ? n : 0))
  const tier = tierOf(v)
  return { tier, text: tier === 'silver' ? String(v) : String(Math.floor(v / (UNIT[tier] / 100)) / 100) }
}
export const coinText = (n: number, lang: string) => { const a = coinAmount(n); return `${a.text} ${coinName(lang, a.tier)}` }

export function Coin({ tier, size = 18 }: { tier: Tier; size?: number }) {
  return <img className="coin-img" src={`${BASE}coins/${tier}.webp`} width={size} height={size} alt="" draggable={false} />
}

export function CoinAmount({ n, lang, size = 18 }: { n: number; lang: string; size?: number }) {
  const a = coinAmount(n)
  return (
    <span className="coin-amt" title={`${coinName(lang, a.tier)} · ${Math.floor(n).toLocaleString('en')} ${coinName(lang, 'silver')}`}>
      <Coin tier={a.tier} size={size} /><b>{a.text}</b>
    </span>
  )
}
