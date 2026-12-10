import { type ComponentType, type ReactNode, useEffect, useRef, useState } from 'react'

export type Lang = 'en' | 'fr' | 'ar' | 'es'
export interface GameProps {
  lang: Lang
  onComplete: (r: { score: number; coins: number }) => void
  onExit: () => void
}
export type P = GameProps & { again: () => void }

export const rnd = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1))
export const pick = <T,>(a: T[]): T => a[rnd(0, a.length - 1)]
export const shuffle = <T,>(a: T[]): T[] => {
  const r = [...a]
  for (let i = r.length - 1; i > 0; i--) { const j = rnd(0, i); [r[i], r[j]] = [r[j], r[i]] }
  return r
}

const S = {
  en: { conT: 'Connect Logic', conH: 'Connect each dot to its matching color and fill every square. Paths cannot cross or pass through walls.', conFill: 'All connected — now fill every empty square!', level: 'Level', moves: 'Moves', hint: 'Hint', next: 'Next level', perfect: 'Perfect, every cell filled!', back: 'Back', score: 'Score', over: 'Game over', coins: 'coins', again: 'Play again', start: 'Start', watch: 'Watch…', turn: 'Your turn', lives: 'Lives', time: 'Time', reset: 'Reset', solved: 'Solved!', wrong: 'Not quite — reset and try again', oddT: 'Odd One Out', oddH: 'All gems are identical except one: another shape, colour, facet count or angle. Find it before time runs out!', patT: 'Pattern Master', patH: 'Find what comes next. Watch every detail: shape, colour, rotation, dots and fill can all follow their own rule.', memT: 'Memory Flash', memH: 'Watch the glowing tiles, then tap them in the same order. Violet rounds go backwards; ignore gold flashes.', memRev: '⟲ Repeat it BACKWARDS', memIgn: 'Ignore the gold flashes', mchT: 'Matchstick', mchH: 'Move exactly one stick so the equation becomes true.', mchH2: 'Move exactly TWO sticks so the equation becomes true.', mchPlace: 'Now tap an empty slot to place the stick', nhT: 'Number Hunt', nhH: 'Tap the numbers in order, from 1 up. Clear as many boards as you can before time runs out. A wrong tap costs 1.5 seconds.', nhFind: 'Find', mmT: 'Mental Math Rush', mmH: 'Pick the right answer as fast as you can. Streaks add bonus points; a mistake costs 3 seconds.', streak: 'Streak', wpT: 'Water Pour', wpH: 'Pour liquid between tubes until each tube holds a single colour. You can only pour onto the same colour or into an empty tube.', undo: 'Undo', wpDone: 'Level cleared!' },
  fr: { conT: 'Connexion logique', conH: 'Reliez chaque point à sa couleur et remplissez toutes les cases. Les chemins ne se croisent pas et ne traversent pas les murs.', conFill: 'Tout est relié — remplissez maintenant les cases vides !', level: 'Niveau', moves: 'Coups', hint: 'Indice', next: 'Niveau suivant', perfect: 'Parfait, toutes les cases remplies !', back: 'Retour', score: 'Score', over: 'Partie terminée', coins: 'pièces', again: 'Rejouer', start: 'Commencer', watch: 'Regardez…', turn: 'À vous', lives: 'Vies', time: 'Temps', reset: 'Réinitialiser', solved: 'Résolu !', wrong: 'Pas tout à fait — réinitialisez et réessayez', oddT: 'Intrus', oddH: 'Toutes les gemmes sont identiques sauf une : forme, couleur, nombre de facettes ou angle. Trouvez-la avant la fin du temps !', patT: 'Maître des suites', patH: 'Trouvez l’élément suivant. Observez chaque détail : forme, couleur, rotation, points et remplissage suivent chacun leur règle.', memT: 'Memory Flash', memH: 'Observez les cases qui s’allument, puis touchez-les dans le même ordre. Les manches violettes se jouent à l’envers ; ignorez les éclairs dorés.', memRev: '⟲ Reproduisez-la À L’ENVERS', memIgn: 'Ignorez les éclairs dorés', mchT: 'Allumettes', mchH: 'Déplacez exactement une allumette pour rendre l’égalité vraie.', mchH2: 'Déplacez exactement DEUX allumettes pour rendre l’égalité vraie.', mchPlace: 'Touchez maintenant un emplacement vide pour poser l’allumette', nhT: 'Number Hunt', nhH: 'Touchez les nombres dans l’ordre, à partir de 1. Terminez le plus de grilles possible avant la fin du temps. Une erreur coûte 1,5 seconde.', nhFind: 'Trouvez', mmT: 'Calcul mental', mmH: 'Choisissez la bonne réponse le plus vite possible. Les séries donnent des points bonus ; une erreur coûte 3 secondes.', streak: 'Série', wpT: 'Water Pour', wpH: 'Versez le liquide d’un tube à l’autre jusqu’à ce que chaque tube ne contienne qu’une couleur. On ne verse que sur la même couleur ou dans un tube vide.', undo: 'Annuler', wpDone: 'Niveau réussi !' },
  ar: { conT: 'الربط المنطقي', conH: 'اربط كل نقطة بلونها واملأ كل الخانات. المسارات لا تتقاطع ولا تعبر الجدران.', conFill: 'كل الألوان مرتبطة — املأ الآن الخانات الفارغة!', level: 'المستوى', moves: 'الحركات', hint: 'تلميح', next: 'المستوى التالي', perfect: 'ممتاز، كل الخانات ممتلئة!', back: 'رجوع', score: 'النقاط', over: 'انتهت اللعبة', coins: 'عملات', again: 'العب مجددًا', start: 'ابدأ', watch: 'راقب…', turn: 'دورك', lives: 'المحاولات', time: 'الوقت', reset: 'إعادة', solved: 'تم الحل!', wrong: 'ليست صحيحة — أعد الترتيب وحاول مجددًا', oddT: 'الشكل المختلف', oddH: 'كل الجواهر متطابقة إلا واحدة: تختلف في الشكل أو اللون أو عدد الأوجه أو الميلان. اعثر عليها قبل نفاد الوقت!', patT: 'سيد الأنماط', patH: 'اعثر على العنصر التالي. انتبه لكل التفاصيل: الشكل واللون والدوران والنقاط والتعبئة، لكلٍّ منها قاعدته.', memT: 'ومضة الذاكرة', memH: 'راقب المربعات المضيئة ثم اضغطها بنفس الترتيب. الجولات البنفسجية تُعاد بالعكس، وتجاهل الومضات الذهبية.', memRev: '⟲ أعدها بالترتيب المعكوس', memIgn: 'تجاهل الومضات الذهبية', mchT: 'أعواد الثقاب', mchH: 'حرّك عودًا واحدًا فقط لتصبح المعادلة صحيحة.', mchH2: 'حرّك عودين فقط لتصبح المعادلة صحيحة.', mchPlace: 'اضغط الآن على مكان فارغ لتضع العود', nhT: 'صيد الأرقام', nhH: 'اضغط الأرقام بالترتيب بدءًا من 1. أنهِ أكبر عدد من اللوحات قبل نفاد الوقت. الضغطة الخاطئة تكلّفك ثانية ونصفًا.', nhFind: 'ابحث عن', mmT: 'سباق الحساب الذهني', mmH: 'اختر الإجابة الصحيحة بأسرع ما يمكن. السلاسل المتتالية تمنح نقاطًا إضافية، والخطأ يكلّفك 3 ثوانٍ.', streak: 'السلسلة', wpT: 'صبّ الألوان', wpH: 'اسكب السائل بين الأنابيب حتى يحمل كل أنبوب لونًا واحدًا. يمكنك الصبّ فقط على نفس اللون أو في أنبوب فارغ.', undo: 'تراجع', wpDone: 'اكتمل المستوى!' },
  es: { conT: 'Conexión lógica', conH: 'Une cada punto con su color y llena todas las casillas. Los caminos no se cruzan ni atraviesan muros.', conFill: 'Todo conectado — ¡ahora llena las casillas vacías!', level: 'Nivel', moves: 'Movimientos', hint: 'Pista', next: 'Siguiente nivel', perfect: '¡Perfecto, todas las casillas llenas!', back: 'Volver', score: 'Puntos', over: 'Fin del juego', coins: 'monedas', again: 'Jugar otra vez', start: 'Empezar', watch: 'Observa…', turn: 'Tu turno', lives: 'Vidas', time: 'Tiempo', reset: 'Reiniciar', solved: '¡Resuelto!', wrong: 'No es correcto — reinicia e inténtalo de nuevo', oddT: 'El intruso', oddH: 'Todas las gemas son iguales menos una: forma, color, número de facetas o ángulo. ¡Encuéntrala antes de que acabe el tiempo!', patT: 'Maestro de patrones', patH: 'Encuentra lo que sigue. Fíjate en cada detalle: forma, color, giro, puntos y relleno siguen cada uno su regla.', memT: 'Memory Flash', memH: 'Observa las casillas que se iluminan y tócalas en el mismo orden. Las rondas violetas van al revés; ignora los destellos dorados.', memRev: '⟲ Repítela AL REVÉS', memIgn: 'Ignora los destellos dorados', mchT: 'Cerillas', mchH: 'Mueve exactamente una cerilla para que la ecuación sea correcta.', mchH2: 'Mueve exactamente DOS cerillas para que la ecuación sea correcta.', mchPlace: 'Ahora toca un hueco vacío para colocar la cerilla', nhT: 'Number Hunt', nhH: 'Toca los números en orden, empezando por el 1. Completa cuantos tableros puedas antes de que acabe el tiempo. Un error cuesta 1,5 segundos.', nhFind: 'Busca', mmT: 'Cálculo mental', mmH: 'Elige la respuesta correcta lo más rápido que puedas. Las rachas dan puntos extra; un error cuesta 3 segundos.', streak: 'Racha', wpT: 'Water Pour', wpH: 'Vierte el líquido entre tubos hasta que cada tubo tenga un solo color. Solo puedes verter sobre el mismo color o en un tubo vacío.', undo: 'Deshacer', wpDone: '¡Nivel superado!' },
}
export const tr = (l: Lang) => S[l] ?? S.en

export function Shell(p: { lang: Lang; title: string; hint: string; stats: string; onExit: () => void; children: ReactNode }) {
  return (
    <div className="mg" dir={p.lang === 'ar' ? 'rtl' : 'ltr'}>
      <div className="mg-bar">
        <button onClick={p.onExit}>{tr(p.lang).back}</button>
        <h2>{p.title}</h2>
        <span>{p.stats}</span>
      </div>
      <p className="mg-hint">{p.hint}</p>
      {p.children}
    </div>
  )
}

export function HintBtn(p: { lang: Lang; left: number; onClick: () => void; disabled?: boolean }) {
  return (
    <button className="mg-btn" disabled={p.left <= 0 || p.disabled} onClick={p.onClick}>
      💡 {tr(p.lang).hint} ({p.left})
    </button>
  )
}

export function End(p: { lang: Lang; score: number; onComplete: GameProps['onComplete']; again: () => void; onExit: () => void }) {
  const t = tr(p.lang), coins = Math.floor(p.score / 10)
  const done = useRef(false)
  useEffect(() => {
    if (done.current) return
    done.current = true
    p.onComplete({ score: p.score, coins })
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="mg-end">
      <div>{t.over}</div>
      <div className="big">{p.score}</div>
      <div>+{coins} {t.coins}</div>
      <div className="mg-btns">
        <button className="mg-btn pri" onClick={p.again}>{t.again}</button>
        <button className="mg-btn" onClick={p.onExit}>{t.back}</button>
      </div>
    </div>
  )
}

export function withReplay(G: ComponentType<P>) {
  return function Replay(p: GameProps) {
    const [k, setK] = useState(0)
    return <G key={k} {...p} again={() => setK(x => x + 1)} />
  }
}

// Countdown for timed games. A mistake can take time away with penalize(); onEnd runs once when it reaches zero.
export function useClock(total: number, onEnd: () => void) {
  const [left, setLeft] = useState(total * 1000)
  const end = useRef(0), on = useRef(false), cb = useRef(onEnd)
  cb.current = onEnd
  useEffect(() => {
    const id = setInterval(() => {
      if (!on.current) return
      const l = end.current - Date.now()
      if (l <= 0) { on.current = false; setLeft(0); cb.current() } else setLeft(l)
    }, 100)
    return () => clearInterval(id)
  }, [])
  return {
    left,
    pct: Math.max(0, Math.min(100, (left / (total * 1000)) * 100)),
    secs: Math.ceil(left / 1000),
    start: () => { end.current = Date.now() + total * 1000; on.current = true; setLeft(total * 1000) },
    stop: () => { on.current = false },
    penalize: (ms: number) => { end.current -= ms },
    running: () => on.current,
  }
}
