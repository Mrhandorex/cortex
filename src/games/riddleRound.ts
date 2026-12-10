import { VERBAL } from './riddleBank'
import { type Lang, shuffle } from './shared'

// Riddle Lab: 10 word problems (maths and logic), four answers each, exactly one correct.
// A round is 5 easier problems followed by 5 harder ones, never repeating a problem inside a round.
export type Question = { body: string; opts: string[]; correct: number }

const make = (lang: Lang, i: number): Question => {
  const t = (VERBAL[i].t[lang] ?? VERBAL[i].t.en), opts = shuffle([...t.o])
  return { body: t.q, opts, correct: opts.indexOf(t.o[0]) } // in the bank the first option is the right one
}

export const makeRound = (lang: Lang): Question[] => {
  const ids = VERBAL.map((_, i) => i)
  const easy = shuffle(ids.filter(i => VERBAL[i].easy)).slice(0, 5)
  const hard = shuffle(ids.filter(i => !VERBAL[i].easy)).slice(0, 5)
  return [...easy, ...hard].map(i => make(lang, i))
}
