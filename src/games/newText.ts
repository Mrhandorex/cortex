import type { Lang } from './shared'

// Texts of Mini Sudoku (sd...) and Cube Fold (cn...) in the four app languages.
const T = {
  en: {
    sdT: 'Mini Sudoku',
    sdH: 'Fill the grid so every row, column and box holds each number once. A wrong number costs a life.',
    sdLeft: 'left', sdNext: 'Next puzzle', sdFinish: 'Finish',
    cnT: 'Cube Fold',
    cnH: 'Imagine folding the flat net into a cube. Tap the cube it makes. Colours and pictures must sit on the right sides. A wrong answer costs a life.',
    cnQ: 'Which cube can you make from this net?',
    cnNext: 'Next net', cnFinish: 'Finish', cnNo: 'Not this one: the green cube was the right one.',
  },
  fr: {
    sdT: 'Mini Sudoku',
    sdH: 'Remplissez la grille pour que chaque ligne, colonne et bloc contienne chaque chiffre une seule fois. Un mauvais chiffre coûte une vie.',
    sdLeft: 'restants', sdNext: 'Grille suivante', sdFinish: 'Terminer',
    cnT: 'Cube plié',
    cnH: 'Imaginez que vous pliez le patron pour former un cube. Touchez le cube obtenu. Les couleurs et les dessins doivent être sur les bonnes faces. Une mauvaise réponse coûte une vie.',
    cnQ: 'Quel cube peut-on former avec ce patron ?',
    cnNext: 'Patron suivant', cnFinish: 'Terminer', cnNo: 'Raté : le cube en vert était le bon.',
  },
  ar: {
    sdT: 'سودوكو مصغّر',
    sdH: 'املأ الشبكة بحيث يحتوي كل صف وعمود ومربع على كل رقم مرة واحدة فقط. الرقم الخاطئ يكلّفك محاولة.',
    sdLeft: 'متبقٍ', sdNext: 'الشبكة التالية', sdFinish: 'إنهاء',
    cnT: 'طيّ المكعب',
    cnH: 'تخيّل أنك تطوي الشكل المنبسط لتصنع مكعبًا، ثم اضغط على المكعب الناتج. يجب أن تكون الألوان والرسومات في أماكنها الصحيحة. الإجابة الخاطئة تكلّفك محاولة.',
    cnQ: 'أي مكعب يمكن صنعه من هذا الشكل المنبسط؟',
    cnNext: 'الشكل التالي', cnFinish: 'إنهاء', cnNo: 'ليس هذا، المكعب الأخضر هو الصحيح.',
  },
  es: {
    sdT: 'Mini Sudoku',
    sdH: 'Rellena la cuadrícula para que cada fila, columna y bloque tenga cada número una sola vez. Un número incorrecto cuesta una vida.',
    sdLeft: 'restantes', sdNext: 'Siguiente sudoku', sdFinish: 'Terminar',
    cnT: 'Cubo plegado',
    cnH: 'Imagina que doblas la plantilla para formar un cubo. Toca el cubo que se obtiene. Los colores y dibujos deben quedar en las caras correctas. Una respuesta incorrecta cuesta una vida.',
    cnQ: '¿Qué cubo se puede formar con esta plantilla?',
    cnNext: 'Siguiente plantilla', cnFinish: 'Terminar', cnNo: 'No es este: el cubo en verde era el correcto.',
  },
}

export const nt = (l: Lang) => T[l] ?? T.en
