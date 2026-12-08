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
  en: { conT: 'Connect Logic', conH: 'Drag from a colored dot to its matching dot. Paths cannot cross.', level: 'Level', moves: 'Moves', hint: 'Hint', next: 'Next level', perfect: 'Perfect, every cell filled!', back: 'Back', score: 'Score', over: 'Game over', coins: 'coins', again: 'Play again', start: 'Start', watch: 'Watch…', turn: 'Your turn', lives: 'Lives', time: 'Time', reset: 'Reset', solved: 'Solved!', wrong: 'Not quite — reset and try again', oddT: 'Odd One Out', oddH: 'Tap the shape that is different.', patT: 'Pattern Master', patH: 'Find the number that completes the sequence.', memT: 'Memory Flash', memH: 'Watch the sequence, then repeat it.', mchT: 'Matchstick', mchH: 'Move exactly one stick so the equation becomes true.' },
  fr: { conT: 'Connexion logique', conH: 'Faites glisser d’un point coloré vers son point identique. Les chemins ne peuvent pas se croiser.', level: 'Niveau', moves: 'Coups', hint: 'Indice', next: 'Niveau suivant', perfect: 'Parfait, toutes les cases remplies !', back: 'Retour', score: 'Score', over: 'Partie terminée', coins: 'pièces', again: 'Rejouer', start: 'Commencer', watch: 'Regardez…', turn: 'À vous', lives: 'Vies', time: 'Temps', reset: 'Réinitialiser', solved: 'Résolu !', wrong: 'Pas tout à fait — réinitialisez et réessayez', oddT: 'Intrus', oddH: 'Touchez la forme différente.', patT: 'Maître des suites', patH: 'Trouvez le nombre qui complète la suite.', memT: 'Memory Flash', memH: 'Observez la séquence, puis reproduisez-la.', mchT: 'Allumettes', mchH: 'Déplacez exactement une allumette pour rendre l’égalité vraie.' },
  ar: { conT: 'الربط المنطقي', conH: 'اسحب من النقطة الملونة إلى النقطة المطابقة لها. لا يمكن للمسارات أن تتقاطع.', level: 'المستوى', moves: 'الحركات', hint: 'تلميح', next: 'المستوى التالي', perfect: 'ممتاز، كل الخانات ممتلئة!', back: 'رجوع', score: 'النقاط', over: 'انتهت اللعبة', coins: 'عملات', again: 'العب مجددًا', start: 'ابدأ', watch: 'راقب…', turn: 'دورك', lives: 'المحاولات', time: 'الوقت', reset: 'إعادة', solved: 'تم الحل!', wrong: 'ليست صحيحة — أعد الترتيب وحاول مجددًا', oddT: 'الشكل المختلف', oddH: 'اضغط على الشكل المختلف.', patT: 'سيد الأنماط', patH: 'اعثر على الرقم الذي يكمل المتتالية.', memT: 'ومضة الذاكرة', memH: 'راقب التسلسل ثم أعد إنتاجه.', mchT: 'أعواد الثقاب', mchH: 'حرّك عودًا واحدًا فقط لتصبح المعادلة صحيحة.' },
  es: { conT: 'Conexión lógica', conH: 'Arrastra desde un punto de color hasta su pareja. Los caminos no pueden cruzarse.', level: 'Nivel', moves: 'Movimientos', hint: 'Pista', next: 'Siguiente nivel', perfect: '¡Perfecto, todas las casillas llenas!', back: 'Volver', score: 'Puntos', over: 'Fin del juego', coins: 'monedas', again: 'Jugar otra vez', start: 'Empezar', watch: 'Observa…', turn: 'Tu turno', lives: 'Vidas', time: 'Tiempo', reset: 'Reiniciar', solved: '¡Resuelto!', wrong: 'No es correcto — reinicia e inténtalo de nuevo', oddT: 'El intruso', oddH: 'Toca la forma diferente.', patT: 'Maestro de patrones', patH: 'Encuentra el número que completa la secuencia.', memT: 'Memory Flash', memH: 'Observa la secuencia y repítela.', mchT: 'Cerillas', mchH: 'Mueve exactamente una cerilla para que la ecuación sea correcta.' },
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
