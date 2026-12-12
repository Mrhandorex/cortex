import type { Lang } from './shared'

// Texts of Mini Sudoku (sd...) in the four app languages.
const T = {
  en: {
    sdT: 'Mini Sudoku',
    sdH: 'Fill the grid so every row, column and box holds each number once. A wrong number costs a life.',
    sdLeft: 'left', sdNext: 'Next puzzle', sdFinish: 'Finish',
  },
  fr: {
    sdT: 'Mini Sudoku',
    sdH: 'Remplissez la grille pour que chaque ligne, colonne et bloc contienne chaque chiffre une seule fois. Un mauvais chiffre coûte une vie.',
    sdLeft: 'restants', sdNext: 'Grille suivante', sdFinish: 'Terminer',
  },
  ar: {
    sdT: 'سودوكو مصغّر',
    sdH: 'املأ الشبكة بحيث يحتوي كل صف وعمود ومربع على كل رقم مرة واحدة فقط. الرقم الخاطئ يكلّفك محاولة.',
    sdLeft: 'متبقٍ', sdNext: 'الشبكة التالية', sdFinish: 'إنهاء',
  },
  es: {
    sdT: 'Mini Sudoku',
    sdH: 'Rellena la cuadrícula para que cada fila, columna y bloque tenga cada número una sola vez. Un número incorrecto cuesta una vida.',
    sdLeft: 'restantes', sdNext: 'Siguiente sudoku', sdFinish: 'Terminar',
  },
}

export const nt = (l: Lang) => T[l] ?? T.en
