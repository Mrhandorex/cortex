import { asLang } from './legalMeta'
import { countryOfZone } from './tzCountry'
import type { Cloud } from './cloud'

// Optional account details (name, AKA, bio, phone, birth date, country): kept in the account when signed in, in this browser otherwise.
export type Info = { name: string; aka: string; bio: string; phone: string; birth: string; region: string }
export const NO_INFO: Info = { name: '', aka: '', bio: '', phone: '', birth: '', region: '' }
export const INFO_KEY = 'cortex-info-v1' // details typed while signed out stay in this browser only
export const toInfo = (o: Record<string, unknown>): Info => ({ name: String(o.name ?? ''), aka: String(o.aka ?? ''), bio: String(o.bio ?? ''), phone: String(o.phone ?? ''), birth: String(o.birth ?? ''), region: String(o.region ?? '') })
export const readLocal = (): Info => { try { return toInfo(JSON.parse(localStorage.getItem(INFO_KEY) || '{}')) } catch { return NO_INFO } }
export const readInfo = (cloud: Cloud): Info => (cloud.email ? toInfo(cloud.meta) : readLocal())

// ISO 3166 country / region codes; the names come from the browser in the page language.
export const REGIONS = 'AD AE AF AG AI AL AM AO AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GT GU GW GY HK HN HR HT HU ID IE IL IM IN IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG US UY UZ VA VC VE VG VI VN VU WF WS XK YE YT ZA ZM ZW'.split(' ')
type Lang4 = ReturnType<typeof asLang>
export const LOCALE: Record<Lang4, string> = { EN: 'en', FR: 'fr', ES: 'es', AR: 'ar-u-nu-latn' }

// Best guess of the user's country with no network call: the device time zone first, then the region of the browser language.
export const detectRegion = (): string => {
  const ok = (c: string) => (REGIONS.includes(c) ? c : '')
  try { const c = ok(countryOfZone(Intl.DateTimeFormat().resolvedOptions().timeZone)); if (c) return c } catch { /* no Intl */ }
  try {
    for (const l of navigator.languages?.length ? navigator.languages : [navigator.language]) {
      const c = ok(new Intl.Locale(l).region ?? ''); if (c) return c
    }
  } catch { /* no Intl.Locale */ }
  return ''
}

// Flag emoji from a country code (some systems, like Windows, show the two letters instead).
export const flagOf = (c: string) => (/^[A-Z]{2}$/.test(c) ? String.fromCodePoint(...[...c].map(ch => 0x1f1e6 + ch.charCodeAt(0) - 65)) : '')

export const regionName = (c: string, lang: string): string => {
  try { return new Intl.DisplayNames([LOCALE[asLang(lang)]], { type: 'region' }).of(c) ?? c } catch { return c }
}
