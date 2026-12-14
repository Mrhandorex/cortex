import { type ComponentType, type ReactNode, useContext, useEffect, useRef, useState } from 'react'
import { FavCtx, FavStar } from '../features/FavStar'
import './surround.css'

export type Lang = 'en' | 'fr' | 'ar' | 'es'
export interface GameProps {
  lang: Lang
  onComplete: (r: { score: number; coins: number }) => void
  onExit: () => void
  progress?: number // levels cleared so far, from the account (games with levels)
  onProgress?: (cleared: number) => void // report a new "levels cleared" number so it is saved with the account
  signedIn?: boolean // the player has an account (needed for online play)
  claimOnline?: (matchId: string, estScore: number) => void // ask the server to pay for a finished online game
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
  en: { conT: 'Connect Logic', conH: 'Connect each dot to its matching color and fill every square. Paths cannot cross or pass through walls.', conFill: 'All connected — now fill every empty square!', level: 'Level', moves: 'Moves', hint: 'Hint', next: 'Next level', perfect: 'Perfect, every cell filled!', back: 'Back', score: 'Score', over: 'Game over', coins: 'coins', again: 'Play again', start: 'Start', watch: 'Watch…', turn: 'Your turn', lives: 'Lives', time: 'Time', reset: 'Reset', solved: 'Solved!', wrong: 'Not quite — reset and try again', oddT: 'Odd One Out', oddH: 'All the shapes are identical except one: another shape, colour, size, tilt or a mirror image. Find it before time runs out!', patT: 'Pattern Master', patH: 'Find what comes next. Watch every detail: shape, colour, rotation, dots and fill can all follow their own rule.', memT: 'Memory Flash', memH: 'Watch the glowing tiles, then tap them in the same order. Violet rounds go backwards; ignore gold flashes.', memRev: '⟲ Repeat it BACKWARDS', memIgn: 'Ignore the gold flashes', mchT: 'Matchstick', mchH: 'Move exactly one stick so the equation becomes true.', mchH2: 'Move exactly TWO sticks so the equation becomes true.', mchPlace: 'Now tap an empty slot to place the stick', wpT: 'Water Pour', wpH: 'Pour liquid between tubes until each tube holds a single colour. You can only pour onto the same colour or into an empty tube.', undo: 'Undo', wpDone: 'Level cleared!', rlT: 'Riddle Lab', rlH: 'Each level has 10 questions with four choices and no timer. Answer all 10 correctly to unlock the next level. Your progress is saved.', rlCont: 'Continue', rlCleared: 'cleared', rlLock: 'Locked: clear level {n} first', rlWin: 'Level cleared!', rlUnl: 'Level {n} unlocked', rlNext: 'Next level', rlLose: 'Wrong answer', rlLoseSub: 'All 10 answers must be right to clear a level. Try again with a fresh set of questions.', rlRetry: 'Try again', rlMapBtn: 'All levels', rlAllDone: 'All 30 levels cleared. True riddle master!', rlResume: 'Resume at question {n}', rlStartLv: 'Start level {n}', rlRight: 'Correct!', rlWrongAns: 'The right answer is highlighted.', qNo: 'Question', qMap: 'Find the rule, then fill in the ?' },
  fr: { conT: 'Connexion logique', conH: 'Reliez chaque point à sa couleur et remplissez toutes les cases. Les chemins ne se croisent pas et ne traversent pas les murs.', conFill: 'Tout est relié — remplissez maintenant les cases vides !', level: 'Niveau', moves: 'Coups', hint: 'Indice', next: 'Niveau suivant', perfect: 'Parfait, toutes les cases remplies !', back: 'Retour', score: 'Score', over: 'Partie terminée', coins: 'pièces', again: 'Rejouer', start: 'Commencer', watch: 'Regardez…', turn: 'À vous', lives: 'Vies', time: 'Temps', reset: 'Réinitialiser', solved: 'Résolu !', wrong: 'Pas tout à fait — réinitialisez et réessayez', oddT: 'Intrus', oddH: 'Toutes les formes sont identiques sauf une : autre forme, couleur, taille, inclinaison ou image miroir. Trouvez-la avant la fin du temps !', patT: 'Maître des suites', patH: 'Trouvez l’élément suivant. Observez chaque détail : forme, couleur, rotation, points et remplissage suivent chacun leur règle.', memT: 'Memory Flash', memH: 'Observez les cases qui s’allument, puis touchez-les dans le même ordre. Les manches violettes se jouent à l’envers ; ignorez les éclairs dorés.', memRev: '⟲ Reproduisez-la À L’ENVERS', memIgn: 'Ignorez les éclairs dorés', mchT: 'Allumettes', mchH: 'Déplacez exactement une allumette pour rendre l’égalité vraie.', mchH2: 'Déplacez exactement DEUX allumettes pour rendre l’égalité vraie.', mchPlace: 'Touchez maintenant un emplacement vide pour poser l’allumette', wpT: 'Water Pour', wpH: 'Versez le liquide d’un tube à l’autre jusqu’à ce que chaque tube ne contienne qu’une couleur. On ne verse que sur la même couleur ou dans un tube vide.', undo: 'Annuler', wpDone: 'Niveau réussi !', rlT: 'Riddle Lab', rlH: 'Chaque niveau compte 10 questions à quatre choix, sans chronomètre. Répondez juste aux 10 pour débloquer le niveau suivant. Votre progression est sauvegardée.', rlCont: 'Continuer', rlCleared: 'réussis', rlLock: 'Verrouillé : réussissez d’abord le niveau {n}', rlWin: 'Niveau réussi !', rlUnl: 'Niveau {n} débloqué', rlNext: 'Niveau suivant', rlLose: 'Mauvaise réponse', rlLoseSub: 'Il faut 10 bonnes réponses sur 10 pour réussir un niveau. Réessayez avec de nouvelles questions.', rlRetry: 'Réessayer', rlMapBtn: 'Tous les niveaux', rlAllDone: 'Les 30 niveaux sont réussis. Vrai maître des énigmes !', rlResume: 'Reprendre à la question {n}', rlStartLv: 'Commencer le niveau {n}', rlRight: 'Bravo !', rlWrongAns: 'La bonne réponse est en surbrillance.', qNo: 'Question', qMap: 'Trouvez la règle, puis remplacez le ?' },
  ar: { conT: 'الربط المنطقي', conH: 'اربط كل نقطة بلونها واملأ كل الخانات. المسارات لا تتقاطع ولا تعبر الجدران.', conFill: 'كل الألوان مرتبطة — املأ الآن الخانات الفارغة!', level: 'المستوى', moves: 'الحركات', hint: 'تلميح', next: 'المستوى التالي', perfect: 'ممتاز، كل الخانات ممتلئة!', back: 'رجوع', score: 'النقاط', over: 'انتهت اللعبة', coins: 'عملات', again: 'العب مجددًا', start: 'ابدأ', watch: 'راقب…', turn: 'دورك', lives: 'المحاولات', time: 'الوقت', reset: 'إعادة', solved: 'تم الحل!', wrong: 'ليست صحيحة — أعد الترتيب وحاول مجددًا', oddT: 'الشكل المختلف', oddH: 'كل الأشكال متطابقة إلا واحدًا: يختلف في الشكل أو اللون أو الحجم أو الميلان أو يكون صورة معكوسة. اعثر عليه قبل نفاد الوقت!', patT: 'سيد الأنماط', patH: 'اعثر على العنصر التالي. انتبه لكل التفاصيل: الشكل واللون والدوران والنقاط والتعبئة، لكلٍّ منها قاعدته.', memT: 'ومضة الذاكرة', memH: 'راقب المربعات المضيئة ثم اضغطها بنفس الترتيب. الجولات البنفسجية تُعاد بالعكس، وتجاهل الومضات الذهبية.', memRev: '⟲ أعدها بالترتيب المعكوس', memIgn: 'تجاهل الومضات الذهبية', mchT: 'أعواد الثقاب', mchH: 'حرّك عودًا واحدًا فقط لتصبح المعادلة صحيحة.', mchH2: 'حرّك عودين فقط لتصبح المعادلة صحيحة.', mchPlace: 'اضغط الآن على مكان فارغ لتضع العود', wpT: 'صبّ الألوان', wpH: 'اسكب السائل بين الأنابيب حتى يحمل كل أنبوب لونًا واحدًا. يمكنك الصبّ فقط على نفس اللون أو في أنبوب فارغ.', undo: 'تراجع', wpDone: 'اكتمل المستوى!', rlT: 'مختبر الألغاز', rlH: 'في كل مستوى 10 أسئلة بأربعة اختيارات وبدون توقيت. أجب عن الأسئلة العشرة كلها بشكل صحيح لتفتح المستوى التالي. يُحفظ تقدّمك تلقائيًا.', rlCont: 'متابعة', rlCleared: 'مكتمل', rlLock: 'مقفل: أنهِ المستوى {n} أولًا', rlWin: 'اجتزت المستوى!', rlUnl: 'تم فتح المستوى {n}', rlNext: 'المستوى التالي', rlLose: 'إجابة خاطئة', rlLoseSub: 'يجب أن تكون الأسئلة العشرة كلها صحيحة لاجتياز المستوى. حاول مجددًا بأسئلة جديدة.', rlRetry: 'حاول مجددًا', rlMapBtn: 'كل المستويات', rlAllDone: 'أنهيت المستويات الثلاثين كلها. أنت سيد الألغاز!', rlResume: 'تابع من السؤال {n}', rlStartLv: 'ابدأ المستوى {n}', rlRight: 'صحيح!', rlWrongAns: 'الإجابة الصحيحة مظلّلة.', qNo: 'السؤال', qMap: 'اكتشف القاعدة ثم أكمل ؟' },
  es: { conT: 'Conexión lógica', conH: 'Une cada punto con su color y llena todas las casillas. Los caminos no se cruzan ni atraviesan muros.', conFill: 'Todo conectado — ¡ahora llena las casillas vacías!', level: 'Nivel', moves: 'Movimientos', hint: 'Pista', next: 'Siguiente nivel', perfect: '¡Perfecto, todas las casillas llenas!', back: 'Volver', score: 'Puntos', over: 'Fin del juego', coins: 'monedas', again: 'Jugar otra vez', start: 'Empezar', watch: 'Observa…', turn: 'Tu turno', lives: 'Vidas', time: 'Tiempo', reset: 'Reiniciar', solved: '¡Resuelto!', wrong: 'No es correcto — reinicia e inténtalo de nuevo', oddT: 'El intruso', oddH: 'Todas las formas son iguales menos una: otra forma, color, tamaño, inclinación o imagen en espejo. ¡Encuéntrala antes de que acabe el tiempo!', patT: 'Maestro de patrones', patH: 'Encuentra lo que sigue. Fíjate en cada detalle: forma, color, giro, puntos y relleno siguen cada uno su regla.', memT: 'Memory Flash', memH: 'Observa las casillas que se iluminan y tócalas en el mismo orden. Las rondas violetas van al revés; ignora los destellos dorados.', memRev: '⟲ Repítela AL REVÉS', memIgn: 'Ignora los destellos dorados', mchT: 'Cerillas', mchH: 'Mueve exactamente una cerilla para que la ecuación sea correcta.', mchH2: 'Mueve exactamente DOS cerillas para que la ecuación sea correcta.', mchPlace: 'Ahora toca un hueco vacío para colocar la cerilla', wpT: 'Water Pour', wpH: 'Vierte el líquido entre tubos hasta que cada tubo tenga un solo color. Solo puedes verter sobre el mismo color o en un tubo vacío.', undo: 'Deshacer', wpDone: '¡Nivel superado!', rlT: 'Riddle Lab', rlH: 'Cada nivel tiene 10 preguntas con cuatro opciones y sin cronómetro. Responde bien las 10 para desbloquear el siguiente nivel. Tu progreso se guarda.', rlCont: 'Continuar', rlCleared: 'superados', rlLock: 'Bloqueado: supera antes el nivel {n}', rlWin: '¡Nivel superado!', rlUnl: 'Nivel {n} desbloqueado', rlNext: 'Siguiente nivel', rlLose: 'Respuesta incorrecta', rlLoseSub: 'Hay que acertar las 10 respuestas para superar un nivel. Inténtalo de nuevo con preguntas nuevas.', rlRetry: 'Reintentar', rlMapBtn: 'Todos los niveles', rlAllDone: 'Has superado los 30 niveles. ¡Un verdadero maestro de acertijos!', rlResume: 'Continuar en la pregunta {n}', rlStartLv: 'Empezar el nivel {n}', rlRight: '¡Correcto!', rlWrongAns: 'La respuesta correcta está resaltada.', qNo: 'Pregunta', qMap: 'Encuentra la regla y completa el ?' },
}
export const tr = (l: Lang) => S[l] ?? S.en

// swipe={false}: a swipe to the right does not go back here (a live online match, where going back means resigning)
// The header shows the Back button, the game title, the status pieces ("Level 3 · Score 120" become small chips) and the favourite star.
export function Shell(p: { lang: Lang; title: string; hint: string; stats: string; onExit: () => void; children: ReactNode; swipe?: boolean }) {
  const fav = useContext(FavCtx)
  const parts = p.stats.split(' · ').map(x => x.trim()).filter(Boolean)
  return (
    <div className="mg" dir={p.lang === 'ar' ? 'rtl' : 'ltr'} data-noswipe={p.swipe === false ? '' : undefined}>
      <div className="mg-bar">
        <button data-back="1" className="mg-back" aria-label={tr(p.lang).back} onClick={p.onExit}>
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
          <span className="mg-back__t">{tr(p.lang).back}</span>
        </button>
        <h2>{p.title}</h2>
        {parts.length > 0 && <div className="mg-stats">{parts.map((x, i) => <span key={i} className="mg-chip">{x}</span>)}</div>}
        {fav && <FavStar on={fav.on} onToggle={fav.toggle} lang={fav.lang} />}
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
      <div className="mg-end__k">{t.over}</div>
      <div className="mg-end__lab">{t.score}</div>
      <div className="big">{p.score}</div>
      <div className="mg-end__reward">+{coins} {t.coins}</div>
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
