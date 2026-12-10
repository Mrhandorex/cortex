import { VERBAL } from './riddleBank'
import type { Lang } from './shared'

// Riddle Lab: 30 levels of 10 word problems. Every level is built from a seed, so the same seed gives the same ten
// questions in every language (this is how a half-finished level can be resumed). In every Item the FIRST option is correct.
export type L4 = Record<Lang, string>
export type Item = { q: L4; o: L4[] }
export type Question = { body: string; opts: string[]; correct: number }
export const LEVELS = 30, PER_LEVEL = 10

type Rng = () => number
export const rng = (seed: number): Rng => {
  let a = seed >>> 0
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
}
const ri = (r: Rng, a: number, b: number) => a + Math.floor(r() * (b - a + 1))
const pk = <T,>(r: Rng, a: T[]): T => a[ri(r, 0, a.length - 1)]
const sh = <T,>(r: Rng, a: T[]): T[] => { const x = [...a]; for (let i = x.length - 1; i > 0; i--) { const j = ri(r, 0, i); [x[i], x[j]] = [x[j], x[i]] } return x }
const same = (s: string | number): L4 => ({ en: String(s), fr: String(s), es: String(s), ar: String(s) })
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a)

// ---- words ----
const NAMES: L4[] = [
  { en: 'Ali', fr: 'Ali', es: 'Ali', ar: 'علي' }, { en: 'Omar', fr: 'Omar', es: 'Omar', ar: 'عمر' }, { en: 'Youssef', fr: 'Youssef', es: 'Youssef', ar: 'يوسف' },
  { en: 'Karim', fr: 'Karim', es: 'Karim', ar: 'كريم' }, { en: 'Hamza', fr: 'Hamza', es: 'Hamza', ar: 'حمزة' }, { en: 'Adam', fr: 'Adam', es: 'Adam', ar: 'آدم' },
  { en: 'Bilal', fr: 'Bilal', es: 'Bilal', ar: 'بلال' }, { en: 'Chadi', fr: 'Chadi', es: 'Chadi', ar: 'شادي' }, { en: 'Sami', fr: 'Sami', es: 'Sami', ar: 'سامي' },
  { en: 'Rayan', fr: 'Rayan', es: 'Rayan', ar: 'ريان' }, { en: 'Nabil', fr: 'Nabil', es: 'Nabil', ar: 'نبيل' }, { en: 'Zaid', fr: 'Zaid', es: 'Zaid', ar: 'زيد' },
]
const names = (r: Rng, k: number) => sh(r, NAMES).slice(0, k)

const DAYS: L4[] = [
  { en: 'Monday', fr: 'lundi', es: 'lunes', ar: 'الاثنين' }, { en: 'Tuesday', fr: 'mardi', es: 'martes', ar: 'الثلاثاء' }, { en: 'Wednesday', fr: 'mercredi', es: 'miércoles', ar: 'الأربعاء' },
  { en: 'Thursday', fr: 'jeudi', es: 'jueves', ar: 'الخميس' }, { en: 'Friday', fr: 'vendredi', es: 'viernes', ar: 'الجمعة' }, { en: 'Saturday', fr: 'samedi', es: 'sábado', ar: 'السبت' },
  { en: 'Sunday', fr: 'dimanche', es: 'domingo', ar: 'الأحد' },
]

// Countable things: [singular, plural] in each language; f = feminine in Spanish (for "cuántas").
type Noun = { en: [string, string]; fr: [string, string]; es: [string, string]; ar: [string, string]; f?: boolean }
const THINGS: Noun[] = [
  { en: ['pen', 'pens'], fr: ['stylo', 'stylos'], es: ['bolígrafo', 'bolígrafos'], ar: ['قلم', 'أقلام'] },
  { en: ['notebook', 'notebooks'], fr: ['cahier', 'cahiers'], es: ['cuaderno', 'cuadernos'], ar: ['دفتر', 'دفاتر'] },
  { en: ['apple', 'apples'], fr: ['pomme', 'pommes'], es: ['manzana', 'manzanas'], ar: ['تفاحة', 'تفاحات'], f: true },
  { en: ['book', 'books'], fr: ['livre', 'livres'], es: ['libro', 'libros'], ar: ['كتاب', 'كتب'] },
  { en: ['marble', 'marbles'], fr: ['bille', 'billes'], es: ['canica', 'canicas'], ar: ['كرة', 'كرات'], f: true },
  { en: ['sticker', 'stickers'], fr: ['autocollant', 'autocollants'], es: ['pegatina', 'pegatinas'], ar: ['ملصق', 'ملصقات'], f: true },
  { en: ['card', 'cards'], fr: ['carte', 'cartes'], es: ['carta', 'cartas'], ar: ['بطاقة', 'بطاقات'], f: true },
  { en: ['balloon', 'balloons'], fr: ['ballon', 'ballons'], es: ['globo', 'globos'], ar: ['بالون', 'بالونات'] },
  { en: ['egg', 'eggs'], fr: ['œuf', 'œufs'], es: ['huevo', 'huevos'], ar: ['بيضة', 'بيضات'], f: true },
]
// "5 pens" in the right form for the language (Arabic: plural up to 10, singular from 11).
const cnt = (n: number, w: Noun, l: Lang): string => l === 'ar' ? `${n} ${n <= 10 ? w.ar[1] : w.ar[0]}` : `${n} ${(l === 'fr' ? n < 2 : n === 1) ? w[l][0] : w[l][1]}`
const C = (n: number, w: Noun): L4 => ({ en: cnt(n, w, 'en'), fr: cnt(n, w, 'fr'), es: cnt(n, w, 'es'), ar: cnt(n, w, 'ar') })
const arU = (n: number, pl: string, sg: string) => `${n} ${n <= 10 ? pl : sg}`
const cuantos = (w: Noun) => (w.f ? '¿Cuántas' : '¿Cuántos')

// numeric options: the right answer first, then three wrong ones (likely mistakes first, then close numbers)
function nums(r: Rng, ans: number, likely: number[], lo = 0, hi = Infinity): L4[] {
  const seen = new Set<number>([ans]), good: number[] = [], near: number[] = []
  const ok = (x: number) => Number.isInteger(x) && x >= lo && x <= hi && !seen.has(x)
  for (const x of likely) if (ok(x)) { seen.add(x); good.push(x) }
  const step = Math.max(1, Math.round(Math.abs(ans) * 0.1))
  for (const d of [1, -1, 2, -2, step, -step, 2 * step, -2 * step, 3, -3, 5, -5, 10, -10]) { const x = ans + d; if (ok(x)) { seen.add(x); near.push(x) } }
  const out = [...sh(r, good).slice(0, 3)]
  for (const x of sh(r, near)) { if (out.length >= 3) break; out.push(x) }
  return [ans, ...out].map(same)
}
const NONE_OK = { en: 'Cannot be known', fr: 'On ne peut pas savoir', es: 'No se puede saber', ar: 'لا يمكن معرفته' }
const withNames = (ans: L4, others: L4[]): L4[] => [ans, ...others]
const hh = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`

type Gen = { min: number; gen: (r: Rng, L: number) => Item }
const G: Gen[] = []
const add = (min: number, gen: Gen['gen']) => G.push({ min, gen })
const sc = (L: number) => (L < 10 ? 0 : L < 20 ? 1 : 2) // numbers grow with the level

// ===== from level 1 =====
add(1, (r, L) => { // change from a note
  const [a] = names(r, 1), th = pk(r, THINGS), n = ri(r, 3, 9), p = ri(r, 2, sc(L) ? 19 : 9), tot = n * p
  const bill = tot <= 50 ? Math.ceil((tot + 1) / 10) * 10 : Math.ceil((tot + 1) / 50) * 50, c = C(n, th)
  return { q: {
    en: `${a.en} buys ${c.en} at ${p} each and pays with a ${bill} note. How much change does he get?`,
    fr: `${a.fr} achète ${c.fr} à ${p} l’unité et paie avec un billet de ${bill}. Combien lui rend-on ?`,
    es: `${a.es} compra ${c.es} a ${p} la unidad y paga con un billete de ${bill}. ¿Cuánto le devuelven?`,
    ar: `اشترى ${a.ar} ${c.ar}، سعر الواحد ${p}، ودفع ورقة نقدية من فئة ${bill}. كم يسترد من المبلغ؟` }, o: nums(r, bill - tot, [tot, bill - p, bill - n]) }
})
add(1, (r, L) => { // lose and win
  const [a] = names(r, 1), th = pk(r, THINGS), x = ri(r, 20, 40 + 20 * sc(L)), y = ri(r, 5, 15), z = ri(r, 6, 20), cx = C(x, th)
  return { q: {
    en: `${a.en} has ${cx.en}. He loses ${y} of them, then gets ${z} more. How many does he have now?`,
    fr: `${a.fr} a ${cx.fr}. Il en perd ${y}, puis en reçoit ${z} de plus. Combien en a-t-il maintenant ?`,
    es: `${a.es} tiene ${cx.es}. Pierde ${y} y luego consigue ${z} más. ${cuantos(th)} tiene ahora?`,
    ar: `لدى ${a.ar} ${cx.ar}. فقد ${y} منها ثم ربح ${z} أخرى. كم أصبح لديه الآن؟` }, o: nums(r, x - y + z, [x + y + z, x - y - z, x + z, x - y]) }
})
add(1, (r, L) => { // boxes
  const th = pk(r, THINGS), n = ri(r, 3, 9), k = ri(r, 4, 9 + 3 * sc(L)), e = ri(r, 3, 9), ck = C(k, th), ce = C(e, th)
  return { q: {
    en: `A shop has ${n} boxes with ${ck.en} in each box, plus ${ce.en} outside the boxes. How many are there in total?`,
    fr: `Un magasin a ${n} boîtes contenant chacune ${ck.fr}, et ${ce.fr} en dehors des boîtes. Combien y en a-t-il en tout ?`,
    es: `Una tienda tiene ${n} cajas con ${ck.es} en cada una y ${ce.es} fuera de las cajas. ${cuantos(th)} hay en total?`,
    ar: `في متجر ${n} علب، في كل علبة ${ck.ar}، إضافة إلى ${ce.ar} خارج العلب. كم العدد الإجمالي؟` }, o: nums(r, n * k + e, [n + k + e, n * k, n * (k + e)]) }
})
add(1, (r, L) => { // sharing
  const th = pk(r, THINGS), k = ri(r, 3, 9), q = ri(r, 3, 12 + 4 * sc(L)), m = k * q, cm = C(m, th)
  return { q: {
    en: `${cm.en} are shared equally among ${k} children. How many does each child get?`,
    fr: `On partage ${cm.fr} équitablement entre ${k} enfants. Combien chaque enfant en reçoit-il ?`,
    es: `Se reparten ${cm.es} en partes iguales entre ${k} niños. ${cuantos(th)} recibe cada niño?`,
    ar: `وُزّعت ${cm.ar} بالتساوي على ${k} أطفال. كم يحصل كل طفل؟` }, o: nums(r, q, [m - k, k, q + 1, q - 1], 1) }
})
add(1, (r, L) => { // film end time
  const h = ri(r, 8, 19), m = pk(r, [0, 10, 15, 20, 30, 40, 45, 50]), d = ri(r, 9, 30) * 5 + 5 * sc(L), s = h * 60 + m, end = s + d
  const wr = [end + 10, end - 10, end + 15, end - 15, end + 30, end - 30, end + 60, end - 60].filter(x => x > s && x < 24 * 60 && x !== end && x % 5 === 0)
  const used = new Set<number>([end]), opts: number[] = []
  for (const x of sh(r, wr)) if (!used.has(x) && opts.length < 3) { used.add(x); opts.push(x) }
  for (let k = 5; opts.length < 3; k += 5) { const x = end + k * (opts.length % 2 ? 1 : -1); if (!used.has(x) && x < 24 * 60) { used.add(x); opts.push(x) } }
  return { q: {
    en: `A film starts at ${hh(s)} and lasts ${d} minutes. At what time does it end?`,
    fr: `Un film commence à ${hh(s)} et dure ${d} minutes. À quelle heure se termine-t-il ?`,
    es: `Una película empieza a las ${hh(s)} y dura ${d} minutos. ¿A qué hora termina?`,
    ar: `يبدأ فيلم الساعة ${hh(s)} ويستمر ${d} دقيقة. في أي ساعة ينتهي؟` }, o: [end, ...opts].map(x => same(hh(x))) }
})
add(1, (r, L) => { // ages
  const [a, b] = names(r, 2), y = ri(r, 3, 10), x = ri(r, 11, 30 + 10 * sc(L)), z = ri(r, 3, 10)
  return { q: {
    en: `${a.en} is ${y} years older than ${b.en}. ${b.en} is ${x} years old. How old will ${a.en} be in ${z} years?`,
    fr: `${a.fr} a ${y} ans de plus que ${b.fr}. ${b.fr} a ${x} ans. Quel âge aura ${a.fr} dans ${z} ans ?`,
    es: `${a.es} tiene ${y} años más que ${b.es}. ${b.es} tiene ${x} años. ¿Cuántos años tendrá ${a.es} dentro de ${z} años?`,
    ar: `يكبر ${a.ar} ${b.ar} بـ ${y} سنوات، وعمر ${b.ar} ${x} سنة. كم سيكون عمر ${a.ar} بعد ${z} سنوات؟` }, o: nums(r, x + y + z, [x + y, x + z, x + y - z, x + z - y]) }
})
add(1, (r, L) => { // rectangle
  const l = ri(r, 4, 12 + 6 * sc(L)), w = ri(r, 2, l - 1), area = r() < 0.5
  const q: L4 = area ? {
    en: `A rectangle is ${l} cm long and ${w} cm wide. What is its area in square cm?`,
    fr: `Un rectangle mesure ${l} cm de long et ${w} cm de large. Quelle est son aire en cm² ?`,
    es: `Un rectángulo mide ${l} cm de largo y ${w} cm de ancho. ¿Cuál es su área en cm²?`,
    ar: `مستطيل طوله ${l} سم وعرضه ${w} سم. ما مساحته بالسنتيمتر المربع؟` } : {
    en: `A rectangle is ${l} cm long and ${w} cm wide. What is its perimeter in cm?`,
    fr: `Un rectangle mesure ${l} cm de long et ${w} cm de large. Quel est son périmètre en cm ?`,
    es: `Un rectángulo mide ${l} cm de largo y ${w} cm de ancho. ¿Cuál es su perímetro en cm?`,
    ar: `مستطيل طوله ${l} سم وعرضه ${w} سم. ما محيطه بالسنتيمتر؟` }
  return { q, o: area ? nums(r, l * w, [2 * (l + w), l + w, l * w + l]) : nums(r, 2 * (l + w), [l * w, l + w, 2 * l + w]) }
})
add(1, (r, L) => { // weekday after N days
  const d0 = ri(r, 0, 6), n = ri(r, 3, 6 + 10 * sc(L) + (L > 20 ? 40 : 0)), ans = (d0 + n) % 7, others = sh(r, [0, 1, 2, 3, 4, 5, 6].filter(x => x !== ans)).slice(0, 3)
  const D = DAYS[d0]
  return { q: {
    en: `Today is ${D.en}. What day will it be in ${n} days?`,
    fr: `Aujourd’hui, c’est ${D.fr}. Quel jour sera-t-on dans ${n} jours ?`,
    es: `Hoy es ${D.es}. ¿Qué día será dentro de ${n} días?`,
    ar: `اليوم هو ${D.ar}. أي يوم سيكون بعد ${arU(n, 'أيام', 'يومًا')}؟` }, o: [ans, ...others].map(i => DAYS[i]) }
})
add(1, (r, L) => { // chain of weights
  const [a, b, c] = names(r, 3), d1 = ri(r, 2, 9), d2 = ri(r, 2, 9), w = ri(r, 30, 60 + 20 * sc(L))
  return { q: {
    en: `${a.en} is ${d1} kg heavier than ${b.en}, and ${b.en} is ${d2} kg heavier than ${c.en}. ${c.en} weighs ${w} kg. How much does ${a.en} weigh?`,
    fr: `${a.fr} pèse ${d1} kg de plus que ${b.fr}, et ${b.fr} pèse ${d2} kg de plus que ${c.fr}. ${c.fr} pèse ${w} kg. Combien pèse ${a.fr} ?`,
    es: `${a.es} pesa ${d1} kg más que ${b.es}, y ${b.es} pesa ${d2} kg más que ${c.es}. ${c.es} pesa ${w} kg. ¿Cuánto pesa ${a.es}?`,
    ar: `يزيد وزن ${a.ar} عن وزن ${b.ar} بمقدار ${d1} كغ، ويزيد وزن ${b.ar} عن وزن ${c.ar} بمقدار ${d2} كغ. إذا كان ${c.ar} يزن ${w} كغ، فكم يزن ${a.ar}؟` }, o: nums(r, w + d1 + d2, [w + d1, w + d2, w + d1 - d2, w - d1 - d2]) }
})
add(1, (r, L) => { // pen and notebook
  const p = ri(r, 2, 9 + 4 * sc(L)), d = ri(r, 2, 8)
  return { q: {
    en: `A pen costs ${p}. A notebook costs ${d} more than the pen. How much do 2 pens and 1 notebook cost together?`,
    fr: `Un stylo coûte ${p}. Un cahier coûte ${d} de plus que le stylo. Combien coûtent 2 stylos et 1 cahier ensemble ?`,
    es: `Un bolígrafo cuesta ${p}. Un cuaderno cuesta ${d} más que el bolígrafo. ¿Cuánto cuestan 2 bolígrafos y 1 cuaderno juntos?`,
    ar: `يكلف القلم ${p}، ويكلف الدفتر أكثر من القلم بـ ${d}. كم يكلف قلمان ودفتر واحد معًا؟` }, o: nums(r, 3 * p + d, [2 * p + d, 3 * p, 2 * p + 2 * d, p + p + d - 1]) }
})
add(1, (r) => { // race order
  const [a, b, c] = names(r, 3), kind = ri(r, 0, 2)
  const before = (x: L4, y: L4, k: boolean): L4 => k
    ? { en: `${x.en} finished before ${y.en}`, fr: `${x.fr} est arrivé avant ${y.fr}`, es: `${x.es} llegó antes que ${y.es}`, ar: `وصل ${x.ar} قبل ${y.ar}` }
    : { en: `${y.en} finished after ${x.en}`, fr: `${y.fr} est arrivé après ${x.fr}`, es: `${y.es} llegó después de ${x.es}`, ar: `وصل ${y.ar} بعد ${x.ar}` }
  const c1 = before(a, b, r() < 0.5), c2 = before(b, c, r() < 0.5), ask = [
    { en: 'Who finished first?', fr: 'Qui est arrivé premier ?', es: '¿Quién llegó primero?', ar: 'من وصل أولًا؟' },
    { en: 'Who finished in the middle?', fr: 'Qui est arrivé au milieu ?', es: '¿Quién llegó en el medio?', ar: 'من وصل في المنتصف؟' },
    { en: 'Who finished last?', fr: 'Qui est arrivé dernier ?', es: '¿Quién llegó último?', ar: 'من وصل أخيرًا؟' }][kind]
  const L3: Lang[] = ['en', 'fr', 'es', 'ar'], q = {} as L4
  for (const l of L3) q[l] = `${c1[l]}. ${c2[l]}. ${ask[l]}`
  const arr = [a, b, c], ans = arr[kind]
  return { q, o: withNames(ans, [...arr.filter((_, i) => i !== kind), NONE_OK]) }
})

// ===== from level 6 =====
add(6, (r) => { // discount
  const P = ri(r, 2, 20) * 20, x = pk(r, [10, 20, 25, 30, 40, 50]), disc = (P * x) / 100
  return { q: {
    en: `A jacket costs ${P}. It is on sale with ${x}% off. What is the new price?`,
    fr: `Une veste coûte ${P}. Elle est soldée à ${x} % de réduction. Quel est le nouveau prix ?`,
    es: `Una chaqueta cuesta ${P}. Está rebajada un ${x} %. ¿Cuál es el nuevo precio?`,
    ar: `سعر معطف ${P}. عليه تخفيض ${x}%. ما السعر الجديد؟` }, o: nums(r, P - disc, [disc, P - x, P + disc, P - x * 2]) }
})
add(6, (r) => { // speed
  const v = pk(r, [40, 45, 50, 60, 70, 80, 90]), t = ri(r, 3, 8), d = v * t
  if (r() < 0.5) return { q: {
    en: `A car drives at ${v} km/h for ${t} hours. How many km does it cover?`,
    fr: `Une voiture roule à ${v} km/h pendant ${t} heures. Combien de km parcourt-elle ?`,
    es: `Un coche circula a ${v} km/h durante ${t} horas. ¿Cuántos km recorre?`,
    ar: `تسير سيارة بسرعة ${v} كم/س مدة ${t} ساعات. كم كيلومترًا تقطع؟` }, o: nums(r, d, [v + t, v * (t + 1), v * (t - 1), d / 2]) }
  return { q: {
    en: `A train covers ${d} km in ${t} hours at a constant speed. What is its speed in km/h?`,
    fr: `Un train parcourt ${d} km en ${t} heures à vitesse constante. Quelle est sa vitesse en km/h ?`,
    es: `Un tren recorre ${d} km en ${t} horas a velocidad constante. ¿Cuál es su velocidad en km/h?`,
    ar: `يقطع قطار ${d} كيلومترًا في ${t} ساعات بسرعة ثابتة. ما سرعته بالكيلومتر في الساعة؟` }, o: nums(r, v, [d - t, d / (t + 1), d / (t - 1), d - v]) }
})
add(6, (r) => { // missing mark for an average
  const [a] = names(r, 1)
  let s1 = 0, s2 = 0, s3 = 0
  do { s1 = ri(r, 7, 19); s2 = ri(r, 7, 19); s3 = ri(r, 6, 20) } while ((s1 + s2 + s3) % 3 !== 0)
  const m = (s1 + s2 + s3) / 3
  return { q: {
    en: `${a.en} scored ${s1} and ${s2} on two tests. What must he score on a third test to have an average of ${m}?`,
    fr: `${a.fr} a obtenu ${s1} et ${s2} à deux contrôles. Quelle note doit-il avoir au troisième pour une moyenne de ${m} ?`,
    es: `${a.es} sacó ${s1} y ${s2} en dos exámenes. ¿Qué nota necesita en el tercero para tener un promedio de ${m}?`,
    ar: `حصل ${a.ar} على ${s1} و${s2} في اختبارين. كم يجب أن يحصل في الاختبار الثالث ليكون معدّله ${m}؟` }, o: nums(r, s3, [m, s1 + s2 - m, 3 * m - s1, 3 * m - s2], 1) }
})
add(6, (r) => { // workers and days
  const more = r() < 0.5, w = pk(r, [3, 4, 5]), k = 2, d = k * ri(r, 2, 6), w2 = more ? w * k : w, w1 = more ? w : w * k
  const d2 = more ? d / k : d * k
  return { q: {
    en: `${w1} workers build a wall in ${d} days. How many days would ${w2} workers need, working at the same pace?`,
    fr: `${w1} ouvriers construisent un mur en ${d} jours. Combien de jours faudrait-il à ${w2} ouvriers, au même rythme ?`,
    es: `${w1} obreros construyen un muro en ${d} días. ¿Cuántos días necesitarían ${w2} obreros al mismo ritmo?`,
    ar: `يبني ${w1} عمال جدارًا في ${arU(d, 'أيام', 'يومًا')}. كم يومًا يحتاج ${w2} ${w2 <= 10 ? 'عمال' : 'عاملًا'} بالوتيرة نفسها؟` }, o: nums(r, d2, [more ? d * k : d / k, d, d + k, d - k], 1) }
})
add(6, (r) => { // fraction of a class
  const [den, num] = pk(r, [[4, 1], [4, 3], [3, 1], [3, 2], [5, 2], [5, 3]]), n = den * ri(r, den === 4 ? 5 : den === 3 ? 7 : 4, den === 4 ? 10 : den === 3 ? 12 : 8)
  const part = (n / den) * num, boys = n - part
  return { q: {
    en: `A class has ${n} students. ${num}/${den} of them are girls. How many boys are in the class?`,
    fr: `Une classe compte ${n} élèves. ${num}/${den} d’entre eux sont des filles. Combien y a-t-il de garçons ?`,
    es: `Una clase tiene ${n} alumnos. ${num}/${den} de ellos son chicas. ¿Cuántos chicos hay?`,
    ar: `في فصل ${n} تلميذًا، ${num}/${den} منهم بنات. كم عدد الأولاد في الفصل؟` }, o: nums(r, boys, [part, n / den, n - n / den, num * den], 1) }
})
add(6, (r) => { // ratio
  const a = ri(r, 2, 5), b = ri(r, a + 1, 8), k = ri(r, 3, 9), T = k * (a + b)
  return { q: {
    en: `The ratio of red to blue marbles is ${a} to ${b}. There are ${T} marbles in all. How many are blue?`,
    fr: `Le rapport entre les billes rouges et bleues est de ${a} pour ${b}. Il y a ${T} billes en tout. Combien sont bleues ?`,
    es: `La razón entre canicas rojas y azules es de ${a} a ${b}. Hay ${T} canicas en total. ¿Cuántas son azules?`,
    ar: `النسبة بين الكرات الحمراء والزرقاء هي ${a} إلى ${b}. العدد الكلي ${T} كرة. كم كرة زرقاء؟` }, o: nums(r, k * b, [k * a, T / b, b * a, T - b], 1) }
})
add(6, (r) => { // fence posts
  const s = pk(r, [3, 4, 5, 6]), n = ri(r, 5, 14), len = s * n
  return { q: {
    en: `A straight fence is ${len} m long. A post is placed every ${s} m, including both ends. How many posts are needed?`,
    fr: `Une clôture droite mesure ${len} m. On place un poteau tous les ${s} m, aux deux extrémités comprises. Combien faut-il de poteaux ?`,
    es: `Una valla recta mide ${len} m. Se coloca un poste cada ${s} m, incluidos los dos extremos. ¿Cuántos postes se necesitan?`,
    ar: `سياج مستقيم طوله ${len} م، يوضع عمود كل ${s} أمتار بما في ذلك الطرفان. كم عمودًا يلزم؟` }, o: nums(r, n + 1, [n, n + 2, n - 1, len / 2], 1) }
})
add(6, (r) => { // cutting a log
  const n = ri(r, 3, 8), t = ri(r, 3, 6)
  return { q: {
    en: `A carpenter cuts a log into ${n} pieces. Each cut takes ${t} minutes. How many minutes does he need in all?`,
    fr: `Un menuisier coupe une bûche en ${n} morceaux. Chaque coupe prend ${t} minutes. Combien de minutes lui faut-il en tout ?`,
    es: `Un carpintero corta un tronco en ${n} trozos. Cada corte tarda ${t} minutos. ¿Cuántos minutos necesita en total?`,
    ar: `يقطع نجار جذع شجرة إلى ${n} قطع، ويستغرق كل قطع ${t} دقائق. كم دقيقة يحتاج في المجموع؟` }, o: nums(r, (n - 1) * t, [n * t, (n + 1) * t, n + t, (n - 2) * t], 1) }
})
const PETS = [
  { ind: { en: 'a cat', fr: 'un chat', es: 'un gato', ar: 'قط' }, def: { en: 'the cat', fr: 'le chat', es: 'el gato', ar: 'القط' } },
  { ind: { en: 'a dog', fr: 'un chien', es: 'un perro', ar: 'كلب' }, def: { en: 'the dog', fr: 'le chien', es: 'el perro', ar: 'الكلب' } },
  { ind: { en: 'a bird', fr: 'un oiseau', es: 'un pájaro', ar: 'عصفور' }, def: { en: 'the bird', fr: 'l’oiseau', es: 'el pájaro', ar: 'العصفور' } },
]
add(6, (r) => { // who owns which pet
  const [a, b, c] = names(r, 3), perm = sh(r, [0, 1, 2]) // person i owns pet perm[i]
  const others = [0, 1, 2].filter(x => x !== perm[0]), lNot = perm[2], m = ri(r, 0, 2)
  const P = PETS, [i, j] = others
  return { q: {
    en: `${a.en}, ${b.en} and ${c.en} each own a different pet: ${P[0].ind.en}, ${P[1].ind.en} or ${P[2].ind.en}. ${a.en} has neither ${P[i].def.en} nor ${P[j].def.en}. ${b.en} does not have ${P[lNot].def.en}. Who has ${P[m].def.en}?`,
    fr: `${a.fr}, ${b.fr} et ${c.fr} ont chacun un animal différent : ${P[0].ind.fr}, ${P[1].ind.fr} ou ${P[2].ind.fr}. ${a.fr} n’a ni ${P[i].def.fr} ni ${P[j].def.fr}. ${b.fr} n’a pas ${P[lNot].def.fr}. Qui a ${P[m].def.fr} ?`,
    es: `${a.es}, ${b.es} y ${c.es} tienen cada uno una mascota distinta: ${P[0].ind.es}, ${P[1].ind.es} o ${P[2].ind.es}. ${a.es} no tiene ni ${P[i].def.es} ni ${P[j].def.es}. ${b.es} no tiene ${P[lNot].def.es}. ¿Quién tiene ${P[m].def.es}?`,
    ar: `لدى ${a.ar} و${b.ar} و${c.ar} حيوانات أليفة مختلفة: ${P[0].ind.ar} و${P[1].ind.ar} و${P[2].ind.ar}. ليس لدى ${a.ar} ${P[i].def.ar} ولا ${P[j].def.ar}. وليس لدى ${b.ar} ${P[lNot].def.ar}. من لديه ${P[m].def.ar}؟` },
  o: withNames([a, b, c][perm.indexOf(m)], [...[a, b, c].filter((_, k) => k !== perm.indexOf(m)), NONE_OK]) }
})
add(6, (r, L) => { // heights
  const n = L >= 18 ? 5 : 4, ppl = names(r, n) // ppl[0] tallest ... ppl[n-1] shortest
  const link = (x: L4, y: L4, k: boolean): L4 => k
    ? { en: `${x.en} is taller than ${y.en}`, fr: `${x.fr} est plus grand que ${y.fr}`, es: `${x.es} es más alto que ${y.es}`, ar: `${x.ar} أطول من ${y.ar}` }
    : { en: `${y.en} is shorter than ${x.en}`, fr: `${y.fr} est plus petit que ${x.fr}`, es: `${y.es} es más bajo que ${x.es}`, ar: `${y.ar} أقصر من ${x.ar}` }
  const links = sh(r, Array.from({ length: n - 1 }, (_, i) => link(ppl[i], ppl[i + 1], r() < 0.5)))
  const kind = pk(r, n === 5 ? [0, 1, 2, 3] : [0, 1, 2]), idx = [0, n - 1, 1, 2][kind]
  const ask = [
    { en: 'Who is the tallest?', fr: 'Qui est le plus grand ?', es: '¿Quién es el más alto?', ar: 'من هو الأطول؟' },
    { en: 'Who is the shortest?', fr: 'Qui est le plus petit ?', es: '¿Quién es el más bajo?', ar: 'من هو الأقصر؟' },
    { en: 'Who is the second tallest?', fr: 'Qui est le deuxième plus grand ?', es: '¿Quién es el segundo más alto?', ar: 'من يحتل المركز الثاني في الطول؟' },
    { en: 'Who is in the middle?', fr: 'Qui est au milieu ?', es: '¿Quién está en el medio?', ar: 'من هو في المنتصف؟' }][kind]
  const q = {} as L4
  for (const l of ['en', 'fr', 'es', 'ar'] as Lang[]) q[l] = `${links.map(x => x[l]).join('. ')}. ${ask[l]}`
  return { q, o: withNames(ppl[idx], sh(r, ppl.filter((_, i) => i !== idx)).slice(0, 3)) }
})

// ===== from level 12 =====
add(12, (r) => { // two cars meet
  const h = ri(r, 2, 6), [v1, v2] = pk(r, [[60, 40], [50, 30], [70, 50], [80, 40], [45, 55], [90, 60], [35, 45]]), D = (v1 + v2) * h
  return { q: {
    en: `Two cars leave at the same time from two cities ${D} km apart and drive towards each other at ${v1} and ${v2} km/h. After how many hours do they meet?`,
    fr: `Deux voitures partent en même temps de deux villes distantes de ${D} km et roulent l’une vers l’autre à ${v1} et ${v2} km/h. Au bout de combien d’heures se croisent-elles ?`,
    es: `Dos coches salen a la vez de dos ciudades separadas ${D} km y avanzan uno hacia el otro a ${v1} y ${v2} km/h. ¿Al cabo de cuántas horas se encuentran?`,
    ar: `تنطلق سيارتان في الوقت نفسه من مدينتين المسافة بينهما ${D} كم، وتتجهان نحو بعضهما بسرعتي ${v1} و${v2} كم/س. بعد كم ساعة تلتقيان؟` }, o: nums(r, h, [D / v1, D / v2, D / Math.abs(v1 - v2), h + 1, h - 1], 1) }
})
add(12, (r) => { // profit with unsold items
  let n = 0, c = 0, s = 0, u = 0, profit = 0
  do { n = ri(r, 12, 30); c = ri(r, 8, 20); s = c + ri(r, 4, 12); u = ri(r, 3, 9); profit = (n - u) * s - n * c } while (profit <= 0)
  return { q: {
    en: `A trader buys ${n} shirts at ${c} each. He sells all but ${u} of them at ${s} each. What is his profit?`,
    fr: `Un commerçant achète ${n} chemises à ${c} la pièce. Il en vend toutes sauf ${u}, à ${s} la pièce. Quel est son bénéfice ?`,
    es: `Un comerciante compra ${n} camisas a ${c} cada una. Vende todas menos ${u} a ${s} cada una. ¿Cuál es su ganancia?`,
    ar: `اشترى تاجر ${n} قميصًا بسعر ${c} للقميص، وباع كلها ما عدا ${u} بسعر ${s} للقميص. كم ربحه؟` }, o: nums(r, profit, [n * (s - c), (n - u) * s, n * c, profit + u * s], 1) }
})
add(12, (r) => { // consecutive numbers
  const kind = ri(r, 0, 1), x = ri(r, 6, 40), mid = kind ? x * 2 : x + 1, step = kind ? 2 : 1, S = 3 * mid
  const q: L4 = kind ? {
    en: `The sum of three consecutive even numbers is ${S}. What is the largest of them?`, fr: `La somme de trois nombres pairs consécutifs est ${S}. Quel est le plus grand ?`,
    es: `La suma de tres números pares consecutivos es ${S}. ¿Cuál es el mayor?`, ar: `مجموع ثلاثة أعداد زوجية متتالية يساوي ${S}. ما أكبرها؟` } : {
    en: `The sum of three consecutive numbers is ${S}. What is the largest of them?`, fr: `La somme de trois nombres consécutifs est ${S}. Quel est le plus grand ?`,
    es: `La suma de tres números consecutivos es ${S}. ¿Cuál es el mayor?`, ar: `مجموع ثلاثة أعداد صحيحة متتالية يساوي ${S}. ما أكبرها؟` }
  return { q, o: nums(r, mid + step, [mid, mid - step, mid + 2 * step, S / 3 + 3], 1) }
})
add(12, (r) => { // father and son
  const k = ri(r, 3, 5), son = ri(r, 6, 12), S = (k + 1) * son
  return { q: {
    en: `A father is ${k} times as old as his son. Together they are ${S} years old. How old is the son?`,
    fr: `Un père a ${k} fois l’âge de son fils. À eux deux, ils ont ${S} ans. Quel âge a le fils ?`,
    es: `Un padre tiene ${k} veces la edad de su hijo. Entre los dos suman ${S} años. ¿Cuántos años tiene el hijo?`,
    ar: `عمر الأب ${k} أضعاف عمر ابنه، ومجموع عمريهما ${S} سنة. كم عمر الابن؟` }, o: nums(r, son, [S / k, k * son, S / (k - 1), S - k], 1) }
})
add(12, (r) => { // two taps
  const [a, b] = pk(r, [[3, 6], [4, 12], [6, 12], [10, 15], [12, 24], [15, 30], [20, 30], [6, 3], [12, 4]]), t = (a * b) / (a + b)
  return { q: {
    en: `One tap fills a tank in ${a} hours and another tap fills it in ${b} hours. If both are opened together, how many hours does the tank take to fill?`,
    fr: `Un robinet remplit un réservoir en ${a} heures et un autre en ${b} heures. Si on ouvre les deux ensemble, en combien d’heures le réservoir est-il plein ?`,
    es: `Un grifo llena un depósito en ${a} horas y otro lo llena en ${b} horas. Si se abren los dos a la vez, ¿en cuántas horas se llena el depósito?`,
    ar: `يملأ صنبور خزانًا في ${arU(a, 'ساعات', 'ساعة')} ويملؤه صنبور آخر في ${arU(b, 'ساعات', 'ساعة')}. إذا فُتح الصنبوران معًا، فكم ساعة يحتاج الخزان ليمتلئ؟` }, o: nums(r, t, [(a + b) / 2, a + b, Math.min(a, b), Math.abs(a - b)], 1) }
})
add(12, (r) => { // percent up then down
  let P = 0, x = 0, y = 0, res = 0
  do { P = ri(r, 1, 5) * 100; x = pk(r, [10, 20, 25, 50]); y = pk(r, [10, 20, 25, 50]); res = (P * (100 + x) * (100 - y)) / 10000 } while (!Number.isInteger(res) || res === P)
  return { q: {
    en: `A phone costs ${P}. Its price rises by ${x}%, then the new price falls by ${y}%. What is the final price?`,
    fr: `Un téléphone coûte ${P}. Son prix augmente de ${x} %, puis le nouveau prix baisse de ${y} %. Quel est le prix final ?`,
    es: `Un teléfono cuesta ${P}. Su precio sube un ${x} % y luego el nuevo precio baja un ${y} %. ¿Cuál es el precio final?`,
    ar: `سعر هاتف ${P}. ارتفع سعره بنسبة ${x}% ثم انخفض السعر الجديد بنسبة ${y}%. كم أصبح سعره النهائي؟` }, o: nums(r, res, [P, P + (P * (x - y)) / 100, (P * (100 - y)) / 100, (P * (100 + x)) / 100], 1) }
})
add(12, (r) => { // snail in a well
  let h = 0, u = 0, d = 0, days = 0
  do { u = ri(r, 3, 6); d = ri(r, 1, u - 1); h = ri(r, 10, 24); days = Math.ceil((h - u) / (u - d)) + 1 } while (days < 4 || Math.ceil(h / (u - d)) === days)
  return { q: {
    en: `A snail climbs a ${h} m wall. By day it goes up ${u} m, and each night it slides back ${d} m. On which day does it reach the top?`,
    fr: `Un escargot grimpe un mur de ${h} m. Le jour il monte de ${u} m et chaque nuit il redescend de ${d} m. Quel jour atteint-il le sommet ?`,
    es: `Un caracol sube un muro de ${h} m. De día sube ${u} m y cada noche resbala ${d} m. ¿Qué día llega a la cima?`,
    ar: `يتسلق حلزون جدارًا ارتفاعه ${h} م. يصعد ${u} م في النهار وينزلق ${d} م كل ليلة. في أي يوم يصل إلى القمة؟` }, o: nums(r, days, [Math.ceil(h / (u - d)), days + 1, days - 1, Math.ceil(h / u)], 2) }
})
const TRIPLES: L4[][] = [
  [{ en: 'cats', fr: 'chats', es: 'gatos', ar: 'القطط' }, { en: 'mammals', fr: 'mammifères', es: 'mamíferos', ar: 'الثدييات' }, { en: 'animals', fr: 'animaux', es: 'animales', ar: 'الحيوانات' }],
  [{ en: 'roses', fr: 'roses', es: 'rosas', ar: 'الورود' }, { en: 'flowers', fr: 'fleurs', es: 'flores', ar: 'الأزهار' }, { en: 'plants', fr: 'plantes', es: 'plantas', ar: 'النباتات' }],
  [{ en: 'squares', fr: 'carrés', es: 'cuadrados', ar: 'المربعات' }, { en: 'rectangles', fr: 'rectangles', es: 'rectángulos', ar: 'المستطيلات' }, { en: 'shapes', fr: 'formes', es: 'figuras', ar: 'الأشكال' }],
  [{ en: 'oranges', fr: 'oranges', es: 'naranjas', ar: 'البرتقال' }, { en: 'fruits', fr: 'fruits', es: 'frutas', ar: 'الفواكه' }, { en: 'foods', fr: 'aliments', es: 'alimentos', ar: 'الأطعمة' }],
  [{ en: 'eagles', fr: 'aigles', es: 'águilas', ar: 'النسور' }, { en: 'birds', fr: 'oiseaux', es: 'aves', ar: 'الطيور' }, { en: 'animals', fr: 'animaux', es: 'animales', ar: 'الحيوانات' }],
]
add(12, (r) => { // syllogism
  const [x, y, z] = pk(r, TRIPLES)
  const st = (a: L4, b: L4): L4 => ({ en: `All ${a.en} are ${b.en}`, fr: `Tous les ${a.fr} sont des ${b.fr}`, es: `Todos los ${a.es} son ${b.es}`, ar: `جميع ${a.ar} من ${b.ar}` })
  const q = {} as L4
  const ask: L4 = { en: 'Which statement is certainly true?', fr: 'Quelle affirmation est certainement vraie ?', es: '¿Qué afirmación es seguramente cierta?', ar: 'أي عبارة مما يلي صحيحة بالتأكيد؟' }
  for (const l of ['en', 'fr', 'es', 'ar'] as Lang[]) q[l] = `${st(x, y)[l]}. ${st(y, z)[l]}. ${ask[l]}`
  return { q, o: [st(x, z), st(z, x), st(y, x), st(z, y)] }
})
const REL: { v: number; en: string; fr: string; es: string; ar: string; past: boolean }[] = [
  { v: -2, en: 'the day before yesterday', fr: 'avant-hier', es: 'anteayer', ar: 'أول أمس', past: true }, { v: -1, en: 'yesterday', fr: 'hier', es: 'ayer', ar: 'أمس', past: true },
  { v: 1, en: 'tomorrow', fr: 'demain', es: 'mañana', ar: 'غدًا', past: false }, { v: 2, en: 'the day after tomorrow', fr: 'après-demain', es: 'pasado mañana', ar: 'بعد غد', past: false },
]
add(12, (r) => { // days relative to each other
  const [s, q] = sh(r, REL), d0 = ri(r, 0, 6), ans = (((d0 - s.v + q.v) % 7) + 7) % 7, D = DAYS[d0]
  const text: L4 = {
    en: `If ${s.en} ${s.past ? 'was' : 'is'} ${D.en}, what day ${q.past ? `was ${q.en}` : `will ${q.en} be`}?`,
    fr: `Si ${s.fr} ${s.past ? 'c’était' : 'c’est'} ${D.fr}, quel jour ${q.past ? 'était-on' : 'sera-t-on'} ${q.fr} ?`,
    es: `Si ${s.es} ${s.past ? 'fue' : 'es'} ${D.es}, ¿qué día ${q.past ? 'fue' : 'será'} ${q.es}?`,
    ar: `إذا كان ${s.ar} يوم ${D.ar}، فأي يوم هو ${q.ar}؟` }
  return { q: text, o: [ans, ...sh(r, [0, 1, 2, 3, 4, 5, 6].filter(x => x !== ans)).slice(0, 3)].map(i => DAYS[i]) }
})

// ===== from level 18 =====
add(18, (r) => { // buses meeting again
  const [a, b] = pk(r, [[6, 8], [4, 6], [10, 15], [12, 18], [8, 12], [9, 12], [15, 20], [6, 10], [14, 21], [10, 12]]), l = (a * b) / gcd(a, b)
  return { q: {
    en: `Two buses leave the station together. One returns every ${a} minutes and the other every ${b} minutes. After how many minutes do they leave together again?`,
    fr: `Deux bus quittent la gare ensemble. L’un revient toutes les ${a} minutes et l’autre toutes les ${b} minutes. Au bout de combien de minutes repartent-ils ensemble ?`,
    es: `Dos autobuses salen juntos de la estación. Uno vuelve cada ${a} minutos y el otro cada ${b} minutos. ¿Al cabo de cuántos minutos vuelven a salir juntos?`,
    ar: `تغادر حافلتان المحطة معًا. تعود الأولى كل ${arU(a, 'دقائق', 'دقيقة')} والثانية كل ${arU(b, 'دقائق', 'دقيقة')}. بعد كم دقيقة تغادران معًا مرة أخرى؟` }, o: nums(r, l, [a * b, a + b, Math.max(a, b), l * 2], 1) }
})
add(18, (r) => { // outfits or arrangements
  if (r() < 0.5) {
    const s = ri(r, 3, 6), p = ri(r, 3, 6), h = ri(r, 2, 4) + 1
    const shirts: Noun = { en: ['shirt', 'shirts'], fr: ['chemise', 'chemises'], es: ['camisa', 'camisas'], ar: ['قميص', 'قمصان'] }
    const pants: Noun = { en: ['pair of trousers', 'pairs of trousers'], fr: ['pantalon', 'pantalons'], es: ['pantalón', 'pantalones'], ar: ['بنطال', 'بناطيل'] }
    const hats: Noun = { en: ['hat', 'hats'], fr: ['chapeau', 'chapeaux'], es: ['sombrero', 'sombreros'], ar: ['قبعة', 'قبعات'] }
    const cs = C(s, shirts), cp = C(p, pants), ch = C(h, hats)
    return { q: {
      en: `A wardrobe holds ${cs.en}, ${cp.en} and ${ch.en}. How many different outfits can be made with one of each?`,
      fr: `Une armoire contient ${cs.fr}, ${cp.fr} et ${ch.fr}. Combien de tenues différentes peut-on former avec un de chaque ?`,
      es: `Un armario tiene ${cs.es}, ${cp.es} y ${ch.es}. ¿Cuántos conjuntos distintos se pueden formar con uno de cada?`,
      ar: `في خزانة ${cs.ar} و${cp.ar} و${ch.ar}. كم طقمًا مختلفًا يمكن تكوينه بقطعة من كل نوع؟` }, o: nums(r, s * p * h, [s + p + h, s * p, p * h, s * h], 1) }
  }
  const n = ri(r, 3, 5), f = [1, 1, 2, 6, 24, 120][n]
  return { q: {
    en: `In how many different ways can ${n} friends line up in a row?`,
    fr: `De combien de façons différentes ${n} amis peuvent-ils se placer en file ?`,
    es: `¿De cuántas formas distintas pueden ponerse ${n} amigos en fila?`,
    ar: `بكم طريقة مختلفة يمكن أن يقف ${n} أصدقاء في صف واحد؟` }, o: nums(r, f, [n * n, 2 * n, n * (n - 1), f / n, f * 2], 1) }
})
add(18, (r) => { // percent of a percent
  let N = 0, x = 0, y = 0, res = 0
  do { N = ri(r, 1, 8) * 100; x = pk(r, [10, 20, 25, 40, 50, 60, 75, 80]); y = pk(r, [10, 20, 25, 40, 50, 60, 75, 80]); res = (N * x * y) / 10000 } while (!Number.isInteger(res) || x === y)
  return { q: {
    en: `A school has ${N} students. ${y}% of them play football, and ${x}% of the footballers also swim. How many students play football and swim?`,
    fr: `Une école compte ${N} élèves. ${y} % d’entre eux jouent au football et ${x} % des footballeurs font aussi de la natation. Combien d’élèves font les deux ?`,
    es: `Una escuela tiene ${N} alumnos. El ${y} % juega al fútbol y el ${x} % de los futbolistas también nada. ¿Cuántos alumnos hacen ambas cosas?`,
    ar: `في مدرسة ${N} تلميذ. يلعب ${y}% منهم كرة القدم، ويمارس ${x}% من لاعبي كرة القدم السباحة أيضًا. كم تلميذًا يجمع بين الأمرين؟` }, o: nums(r, res, [(N * x) / 100, (N * y) / 100, (x * y) / 100, (N * (x + y)) / 100], 1) }
})
add(18, (r) => { // average speed on a round trip
  const [v1, v2] = pk(r, [[30, 60], [40, 60], [60, 90], [20, 30], [30, 45], [50, 75], [60, 120], [45, 90]]), avg = (2 * v1 * v2) / (v1 + v2)
  return { q: {
    en: `A car goes from A to B at ${v1} km/h and comes back along the same road at ${v2} km/h. What is its average speed over the whole trip, in km/h?`,
    fr: `Une voiture va de A à B à ${v1} km/h et revient par la même route à ${v2} km/h. Quelle est sa vitesse moyenne sur tout le trajet, en km/h ?`,
    es: `Un coche va de A a B a ${v1} km/h y vuelve por la misma carretera a ${v2} km/h. ¿Cuál es su velocidad media en todo el recorrido, en km/h?`,
    ar: `تسير سيارة من أ إلى ب بسرعة ${v1} كم/س وتعود في الطريق نفسه بسرعة ${v2} كم/س. ما متوسط سرعتها في الرحلة كاملة بالكيلومتر في الساعة؟` }, o: nums(r, avg, [(v1 + v2) / 2, v1 + v2, Math.abs(v2 - v1), avg + 4, avg - 4], 1) }
})
add(18, (r) => { // pens and notebooks
  let k = 0, m = 0, c = 0, pp = 0
  do { k = ri(r, 3, 6); m = ri(r, 3, 6); pp = ri(r, 2, 9); c = (k * pp) / m } while (k === m || !Number.isInteger(c))
  const q4 = ri(r, 4, 9)
  return { q: {
    en: `${k} pens cost as much as ${m} notebooks. A notebook costs ${c}. How much do ${q4} pens cost?`,
    fr: `${k} stylos coûtent autant que ${m} cahiers. Un cahier coûte ${c}. Combien coûtent ${q4} stylos ?`,
    es: `${k} bolígrafos cuestan lo mismo que ${m} cuadernos. Un cuaderno cuesta ${c}. ¿Cuánto cuestan ${q4} bolígrafos?`,
    ar: `يساوي ثمن ${k} أقلام ثمن ${m} دفاتر. إذا كان ثمن الدفتر ${c}، فكم ثمن ${q4} أقلام؟` }, o: nums(r, q4 * pp, [q4 * c, pp, k * c, q4 * m, q4 * pp + pp], 1) }
})
add(18, (r) => { // age some years ago
  const [a, b] = names(r, 2), y = ri(r, 3, 9), bp = ri(r, 6, 20), now = 2 * bp + y
  return { q: {
    en: `${y} years ago, ${a.en} was twice as old as ${b.en}, and ${b.en} was ${bp}. How old is ${a.en} now?`,
    fr: `Il y a ${y} ans, ${a.fr} avait le double de l’âge ${/^[AEIOU]/.test(b.fr) ? 'd’' : 'de '}${b.fr}, et ${b.fr} avait ${bp} ans. Quel âge a ${a.fr} maintenant ?`,
    es: `Hace ${y} años, ${a.es} tenía el doble de la edad de ${b.es}, y ${b.es} tenía ${bp} años. ¿Cuántos años tiene ${a.es} ahora?`,
    ar: `قبل ${y} سنوات كان عمر ${a.ar} ضعف عمر ${b.ar}، وكان عمر ${b.ar} حينها ${arU(bp, 'سنوات', 'سنة')}. كم عمر ${a.ar} الآن؟` }, o: nums(r, now, [2 * bp, bp + y, 2 * bp - y, 2 * (bp + y)], 1) }
})

// ===== from level 24 =====
add(24, (r) => { // two-digit numbers with a given digit sum
  const S = ri(r, 10, 15)
  let cnt = 0
  for (let n = 10; n <= 99; n++) if (Math.floor(n / 10) + (n % 10) === S) cnt++
  return { q: {
    en: `How many two-digit numbers have digits that add up to ${S}?`,
    fr: `Combien de nombres à deux chiffres ont une somme de chiffres égale à ${S} ?`,
    es: `¿Cuántos números de dos cifras tienen cifras que suman ${S}?`,
    ar: `كم عددًا مكوّنًا من رقمين يكون مجموع رقميه ${S}؟` }, o: nums(r, cnt, [S, 9, 18 - S, S - 1], 1) }
})
add(24, (r) => { // angle of clock hands at h:30
  const h = ri(r, 1, 12), ang = Math.abs(30 * (h % 12) + 15 - 180)
  const a = ang > 180 ? 360 - ang : ang, f = (x: number) => `${x}°`
  return { q: {
    en: `What is the smaller angle between the hands of a clock at ${h}:30?`,
    fr: `Quel est le plus petit angle entre les aiguilles d’une horloge à ${h} h 30 ?`,
    es: `¿Cuál es el menor ángulo entre las manecillas de un reloj a las ${h}:30?`,
    ar: `ما الزاوية الصغرى بين عقربي الساعة عند ${h}:30؟` }, o: nums(r, a, [Math.abs(a - 15), a + 15, a - 15, a + 30, 90, 180], 0, 180).map(x => same(f(Number(x.en)))) }
})
add(24, (r) => { // 1 + 2 + ... + n
  const [a] = names(r, 1), n = ri(r, 10, 20)
  return { q: {
    en: `${a.en} reads 1 page on the first day, 2 pages on the second, 3 on the third, and so on. How many pages has he read after ${n} days?`,
    fr: `${a.fr} lit 1 page le premier jour, 2 pages le deuxième, 3 le troisième, et ainsi de suite. Combien de pages a-t-il lues au bout de ${n} jours ?`,
    es: `${a.es} lee 1 página el primer día, 2 el segundo, 3 el tercero, y así sucesivamente. ¿Cuántas páginas ha leído después de ${n} días?`,
    ar: `يقرأ ${a.ar} صفحة واحدة في اليوم الأول، وصفحتين في الثاني، وثلاث صفحات في الثالث، وهكذا. كم صفحة يكون قد قرأ بعد ${arU(n, 'أيام', 'يومًا')}؟` }, o: nums(r, (n * (n + 1)) / 2, [n * n, n * (n + 1), (n * (n - 1)) / 2, (n * (n + 1)) / 2 + n], 1) }
})
add(24, (r) => { // squares in a grid
  const n = ri(r, 2, 5), tot = (n * (n + 1) * (2 * n + 1)) / 6
  return { q: {
    en: `How many squares of any size can be found in a ${n}×${n} grid of small squares?`,
    fr: `Combien de carrés de toutes tailles peut-on trouver dans une grille de ${n}×${n} petits carrés ?`,
    es: `¿Cuántos cuadrados de cualquier tamaño hay en una cuadrícula de ${n}×${n} cuadraditos?`,
    ar: `كم مربعًا بمختلف الأحجام يوجد في شبكة من ${n}×${n} مربعات صغيرة؟` }, o: nums(r, tot, [n * n, n * n + n, 2 * n * n, tot - n], 1) }
})
add(24, (r) => { // best price per bottle
  let a = 0, b = 0, pa = 0, pb = 0
  do { a = pk(r, [4, 6, 8, 10, 12]); b = pk(r, [4, 6, 8, 10, 12, 15]); pa = ri(r, 6, 24); pb = ri(r, 6, 30) } while (a === b)
  const ua = pa * b, ub = pb * a // compare pa/a with pb/b
  const win = ua < ub ? 0 : ua > ub ? 1 : 2
  const A: L4 = { en: 'Pack A', fr: 'Pack A', es: 'Pack A', ar: 'العبوة أ' }, B: L4 = { en: 'Pack B', fr: 'Pack B', es: 'Pack B', ar: 'العبوة ب' }
  const SAME: L4 = { en: 'Same price per bottle', fr: 'Même prix par bouteille', es: 'Mismo precio por botella', ar: 'السعر نفسه للقارورة' }
  const all = [A, B, SAME, NONE_OK]
  return { q: {
    en: `Pack A has ${a} bottles for ${pa}. Pack B has ${b} bottles for ${pb}. Which pack is cheaper per bottle?`,
    fr: `Le pack A contient ${a} bouteilles pour ${pa}. Le pack B contient ${b} bouteilles pour ${pb}. Quel pack est le moins cher par bouteille ?`,
    es: `El pack A trae ${a} botellas por ${pa}. El pack B trae ${b} botellas por ${pb}. ¿Qué pack es más barato por botella?`,
    ar: `تحتوي العبوة أ على ${arU(a, 'قوارير', 'قارورة')} بسعر ${pa}، وتحتوي العبوة ب على ${arU(b, 'قوارير', 'قارورة')} بسعر ${pb}. أي العبوتين أرخص سعرًا للقارورة الواحدة؟` }, o: [all[win], ...all.filter((_, i) => i !== win)] }
})
add(24, (r) => { // truth-tellers and liars
  const [a, b] = names(r, 2), kind = ri(r, 0, 1)
  const T: L4 = { en: 'truth-teller', fr: 'honnête', es: 'sincero', ar: 'صادق' }, Lr: L4 = { en: 'liar', fr: 'menteur', es: 'mentiroso', ar: 'كاذب' }
  const say: L4 = kind === 0
    ? { en: '“We are both liars.”', fr: '« Nous sommes tous les deux des menteurs. »', es: '«Los dos somos mentirosos».', ar: '«كلانا كاذب».' }
    : { en: '“At least one of us is a liar.”', fr: '« L’un de nous au moins est un menteur. »', es: '«Al menos uno de los dos es mentiroso».', ar: '«واحد منا على الأقل كاذب».' }
  const opt = (x: L4, y: L4): L4 => ({ en: `${a.en}: ${x.en}, ${b.en}: ${y.en}`, fr: `${a.fr} : ${x.fr}, ${b.fr} : ${y.fr}`, es: `${a.es}: ${x.es}, ${b.es}: ${y.es}`, ar: `${a.ar}: ${x.ar}، ${b.ar}: ${y.ar}` })
  const right = kind === 0 ? opt(Lr, T) : opt(T, Lr), rest = [opt(T, T), opt(Lr, Lr), opt(T, Lr), opt(Lr, T)].filter(o => o.en !== right.en)
  return { q: {
    en: `On an island, truth-tellers always tell the truth and liars always lie. ${a.en} says: ${say.en} What are ${a.en} and ${b.en}?`,
    fr: `Sur une île, les honnêtes disent toujours la vérité et les menteurs mentent toujours. ${a.fr} dit : ${say.fr} Que sont ${a.fr} et ${b.fr} ?`,
    es: `En una isla, los sinceros siempre dicen la verdad y los mentirosos siempre mienten. ${a.es} dice: ${say.es} ¿Qué son ${a.es} y ${b.es}?`,
    ar: `في جزيرة، الصادقون يقولون الحقيقة دائمًا والكاذبون يكذبون دائمًا. قال ${a.ar}: ${say.ar} ما حقيقة ${a.ar} و${b.ar}؟` }, o: [right, ...rest] }
})

// ---- building a level ----
const bankItem = (L: number): Item => {
  const easy = VERBAL.filter(v => v.easy), hard = VERBAL.filter(v => !v.easy)
  const v = L <= easy.length ? easy[L - 1] : hard[(L - easy.length - 1) % hard.length]
  const f = (l: Lang) => v.t[l] ?? v.t.en
  return { q: { en: f('en').q, fr: f('fr').q, es: f('es').q, ar: f('ar').q }, o: [0, 1, 2, 3].map(i => ({ en: f('en').o[i], fr: f('fr').o[i], es: f('es').o[i], ar: f('ar').o[i] })) }
}

export function buildLevel(L: number, seed: number): Item[] {
  const r = rng((seed * 1000003 + L * 7919) >>> 0)
  const pool = G.filter(g => g.min <= L), fresh = sh(r, pool.filter(g => g.min >= L - 3)).slice(0, 3)
  const rest = sh(r, pool.filter(g => !fresh.includes(g)))
  const picked = [...fresh, ...rest].slice(0, PER_LEVEL - 1).sort((a, b) => a.min - b.min)
  const items = picked.map(g => g.gen(r, L))
  items.splice(ri(r, 3, items.length), 0, bankItem(L))
  return items
}

// Turn an item into a question for one language: options shuffled with the same seed in every language.
export function render(it: Item, lang: Lang, seed: number, k: number): Question {
  const r = rng(seed * 31 + k * 977 + 5), idx = sh(r, [0, 1, 2, 3]), body = it.q[lang] ?? it.q.en
  const opts = idx.map(i => it.o[i][lang] ?? it.o[i].en)
  return { body, opts, correct: idx.indexOf(0) }
}
export const levelQuestions = (L: number, seed: number, lang: Lang): Question[] => buildLevel(L, seed).map((it, k) => render(it, lang, seed, k))
export const TEMPLATES = G.length
export const GENS = G
