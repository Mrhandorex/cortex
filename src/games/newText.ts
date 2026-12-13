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
    cnTut: 'How to fold in your head', cnGo: 'Got it, play', cnHelp: 'How to',
    cnS1: 'Fold away from you. Wrap the flaps around a cube sitting under the paper, so the colours stay on the outside. Start from the middle face.',
    cnS2: 'Two squares with exactly one square between them in a straight line are opposite faces. They never show together, so cross out any cube that shows them.',
    cnS3: 'Two cubes left with the same colours? Check one corner: fold three neighbouring faces and read their order counter-clockwise (top, left, right in the picture). It must match.',
  },
  fr: {
    sdT: 'Mini Sudoku',
    sdH: 'Remplissez la grille pour que chaque ligne, colonne et bloc contienne chaque chiffre une seule fois. Un mauvais chiffre coûte une vie.',
    sdLeft: 'restants', sdNext: 'Grille suivante', sdFinish: 'Terminer',
    cnT: 'Cube plié',
    cnH: 'Imaginez que vous pliez le patron pour former un cube. Touchez le cube obtenu. Les couleurs et les dessins doivent être sur les bonnes faces. Une mauvaise réponse coûte une vie.',
    cnQ: 'Quel cube peut-on former avec ce patron ?',
    cnNext: 'Patron suivant', cnFinish: 'Terminer', cnNo: 'Raté : le cube en vert était le bon.',
    cnTut: 'Comment plier dans sa tête', cnGo: 'Compris, jouer', cnHelp: 'Aide',
    cnS1: 'Pliez en vous éloignant. Enroulez les rabats autour d’un cube placé sous la feuille : les couleurs restent à l’extérieur. Partez de la face du milieu.',
    cnS2: 'Deux carrés séparés par un seul carré dans une ligne droite sont des faces opposées. Elles ne se voient jamais ensemble : éliminez tout cube qui les montre.',
    cnS3: 'Deux cubes avec les mêmes couleurs ? Vérifiez un coin : pliez trois faces voisines et lisez leur ordre dans le sens inverse des aiguilles (haut, gauche, droite sur l’image). Il doit correspondre.',
  },
  ar: {
    sdT: 'سودوكو مصغّر',
    sdH: 'املأ الشبكة بحيث يحتوي كل صف وعمود ومربع على كل رقم مرة واحدة فقط. الرقم الخاطئ يكلّفك محاولة.',
    sdLeft: 'متبقٍ', sdNext: 'الشبكة التالية', sdFinish: 'إنهاء',
    cnT: 'طيّ المكعب',
    cnH: 'تخيّل أنك تطوي الشكل المنبسط لتصنع مكعبًا، ثم اضغط على المكعب الناتج. يجب أن تكون الألوان والرسومات في أماكنها الصحيحة. الإجابة الخاطئة تكلّفك محاولة.',
    cnQ: 'أي مكعب يمكن صنعه من هذا الشكل المنبسط؟',
    cnNext: 'الشكل التالي', cnFinish: 'إنهاء', cnNo: 'ليس هذا، المكعب الأخضر هو الصحيح.',
    cnTut: 'كيف تطوي في خيالك', cnGo: 'فهمت، ابدأ اللعب', cnHelp: 'مساعدة',
    cnS1: 'اطوِ بعيدًا عنك. لفّ الأوجه حول مكعب موضوع تحت الورقة، فتبقى الألوان إلى الخارج. ابدأ من الوجه الأوسط.',
    cnS2: 'أي مربعين يفصل بينهما مربع واحد في خط مستقيم هما وجهان متقابلان. لا يظهران معًا أبدًا، فاحذف كل مكعب يجمعهما.',
    cnS3: 'بقي مكعبان بنفس الألوان؟ افحص زاوية واحدة: اطوِ ثلاثة أوجه متجاورة واقرأ ترتيبها عكس عقارب الساعة (أعلى، يسار، يمين في الصورة). يجب أن يتطابق الترتيب.',
  },
  es: {
    sdT: 'Mini Sudoku',
    sdH: 'Rellena la cuadrícula para que cada fila, columna y bloque tenga cada número una sola vez. Un número incorrecto cuesta una vida.',
    sdLeft: 'restantes', sdNext: 'Siguiente sudoku', sdFinish: 'Terminar',
    cnT: 'Cubo plegado',
    cnH: 'Imagina que doblas la plantilla para formar un cubo. Toca el cubo que se obtiene. Los colores y dibujos deben quedar en las caras correctas. Una respuesta incorrecta cuesta una vida.',
    cnQ: '¿Qué cubo se puede formar con esta plantilla?',
    cnNext: 'Siguiente plantilla', cnFinish: 'Terminar', cnNo: 'No es este: el cubo en verde era el correcto.',
    cnTut: 'Cómo plegar mentalmente', cnGo: 'Entendido, jugar', cnHelp: 'Ayuda',
    cnS1: 'Pliega alejándote de ti. Envuelve las solapas alrededor de un cubo colocado bajo el papel, así los colores quedan por fuera. Empieza por la cara del medio.',
    cnS2: 'Dos cuadrados con exactamente un cuadrado entre ellos en línea recta son caras opuestas. Nunca se ven juntas: descarta todo cubo que las muestre.',
    cnS3: '¿Quedan dos cubos con los mismos colores? Revisa una esquina: pliega tres caras vecinas y lee su orden en sentido contrario a las agujas (arriba, izquierda, derecha en la imagen). Debe coincidir.',
  },
}

export const nt = (l: Lang) => T[l] ?? T.en
