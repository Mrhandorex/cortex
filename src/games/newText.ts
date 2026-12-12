import type { Lang } from './shared'

// Texts of Code Breaker (cb...) and Mini Sudoku (sd...) in the four app languages.
const T = {
  en: {
    cbT: 'Code Breaker',
    cbH: 'Crack the secret colour code. After each try: a bright dot = right colour in the right place, a ring = right colour in the wrong place.',
    cbCheck: 'Check', cbClear: 'Clear', cbTries: 'Tries left', cbCode: 'Secret code',
    cbRep: 'Colours can repeat', cbNoRep: 'No colour repeats',
    cbCracked: 'Code cracked!', cbFailed: 'Out of tries. The code was:', cbFinish: 'Finish', cbTry: 'Try',
    sdT: 'Mini Sudoku',
    sdH: 'Fill the grid so every row, column and box holds each number once. A wrong number costs a life.',
    sdLeft: 'left', sdNext: 'Next puzzle', sdFinish: 'Finish',
  },
  fr: {
    cbT: 'Casse-code',
    cbH: 'Trouvez le code secret de couleurs. Après chaque essai : un point brillant = bonne couleur au bon endroit, un anneau = bonne couleur au mauvais endroit.',
    cbCheck: 'Valider', cbClear: 'Effacer', cbTries: 'Essais restants', cbCode: 'Code secret',
    cbRep: 'Les couleurs peuvent se répéter', cbNoRep: 'Pas de couleur répétée',
    cbCracked: 'Code craqué !', cbFailed: 'Plus d’essais. Le code était :', cbFinish: 'Terminer', cbTry: 'Essai',
    sdT: 'Mini Sudoku',
    sdH: 'Remplissez la grille pour que chaque ligne, colonne et bloc contienne chaque chiffre une seule fois. Un mauvais chiffre coûte une vie.',
    sdLeft: 'restants', sdNext: 'Grille suivante', sdFinish: 'Terminer',
  },
  ar: {
    cbT: 'كاسر الشفرة',
    cbH: 'اكسر الشفرة السرية المكوّنة من ألوان. بعد كل محاولة: نقطة مضيئة = لون صحيح في مكانه الصحيح، وحلقة = لون صحيح في مكان خاطئ.',
    cbCheck: 'تحقّق', cbClear: 'مسح', cbTries: 'المحاولات المتبقية', cbCode: 'الشفرة السرية',
    cbRep: 'يمكن تكرار الألوان', cbNoRep: 'بدون تكرار للألوان',
    cbCracked: 'كسرت الشفرة!', cbFailed: 'انتهت المحاولات. كانت الشفرة:', cbFinish: 'إنهاء', cbTry: 'محاولة',
    sdT: 'سودوكو مصغّر',
    sdH: 'املأ الشبكة بحيث يحتوي كل صف وعمود ومربع على كل رقم مرة واحدة فقط. الرقم الخاطئ يكلّفك محاولة.',
    sdLeft: 'متبقٍ', sdNext: 'الشبكة التالية', sdFinish: 'إنهاء',
  },
  es: {
    cbT: 'Rompecódigos',
    cbH: 'Descifra el código secreto de colores. Tras cada intento: un punto brillante = color correcto en su sitio, un anillo = color correcto en otro sitio.',
    cbCheck: 'Comprobar', cbClear: 'Borrar', cbTries: 'Intentos restantes', cbCode: 'Código secreto',
    cbRep: 'Los colores pueden repetirse', cbNoRep: 'Sin colores repetidos',
    cbCracked: '¡Código descifrado!', cbFailed: 'Sin intentos. El código era:', cbFinish: 'Terminar', cbTry: 'Intento',
    sdT: 'Mini Sudoku',
    sdH: 'Rellena la cuadrícula para que cada fila, columna y bloque tenga cada número una sola vez. Un número incorrecto cuesta una vida.',
    sdLeft: 'restantes', sdNext: 'Siguiente sudoku', sdFinish: 'Terminar',
  },
}

export const nt = (l: Lang) => T[l] ?? T.en
