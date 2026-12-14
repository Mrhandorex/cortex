import { asLang } from '../features/legalMeta'

// Words used by the redesigned Home and Games pages, in the four app languages.
// Game names are proper names and stay as they are. Descriptions and category names are translated here.
export type PL = ReturnType<typeof asLang>

export const CAT_ORDER = ['LOGIC', 'MEMORY', 'VISUAL', 'PATTERN', 'SPATIAL', 'VERSUS'] as const
export type Cat = typeof CAT_ORDER[number]

type Strings = {
  sub: string; brainScore: string; mindCoins: string; streak: string; day: string; days: string
  thisWeek: string; noWeek: string; streakNone: string; streakKeep: string; streakDone: string; streakNext: string; streakTop: string; coinsWord: string
  dailyTitle: string; dailySub: string; dailySolo: string; dailyOnline: string; bestToday: string; notYetToday: string
  goalTitle: string; goalLine: string; goalDone: string
  play: string; seeAll: string; featured: string; featuredSub: string; categories: string; categoriesSub: string
  multi: string; solo: string; online: string; soloBadge: string
  best: string; neverPlayed: string; levels: string
  count: (n: number) => string
  search: string; all: string; favourites: string; noFav: string; noFavHint: string; noResult: string; clear: string
  results: (n: number) => string; openCat: string
  footA: string; footB: string
  cat: Record<Cat, string>
}

const S: Record<PL, Strings> = {
  EN: {
    sub: 'Small challenges. Sharper thinking. Better every day.', brainScore: 'Brain score', mindCoins: 'Mind coins', streak: 'Day streak', day: 'day', days: 'days',
    thisWeek: 'this week', noWeek: 'Play to grow it this week', streakNone: 'Finish a game to start your streak', streakKeep: 'Play today to keep it going', streakDone: 'Done for today',
    streakNext: 'Next bonus on day {n}', streakTop: 'You reached the top streak bonus', coinsWord: 'coins',
    dailyTitle: 'Daily challenges', dailySub: 'A new pair every day, the same for everyone.', dailySolo: 'Daily solo', dailyOnline: 'Daily online', bestToday: 'Your best today', notYetToday: 'Not played yet today',
    goalTitle: 'Today', goalLine: 'games finished today, goal {g}', goalDone: 'Daily goal reached',
    play: 'Play now', seeAll: 'See all', featured: 'Featured games', featuredSub: 'Today’s challenges first, then everything else.', categories: 'Categories', categoriesSub: 'Pick a type of thinking.',
    multi: 'Multiplayer games', solo: 'Single-player games', online: 'Online', soloBadge: 'Solo',
    best: 'Best', neverPlayed: 'Not played yet', levels: 'Levels cleared',
    count: n => `${n} ${n === 1 ? 'game' : 'games'}`,
    search: 'Search games', all: 'All', favourites: 'Favourites', noFav: 'No favourite games yet', noFavHint: 'Tap the star on a game to keep it here.', noResult: 'No game matches your search', clear: 'Clear search',
    results: n => `${n} ${n === 1 ? 'game' : 'games'}`, openCat: 'Open category',
    footA: 'THINK. SOLVE. COMPETE.', footB: 'BUILT FOR CURIOUS MINDS',
    cat: { LOGIC: 'Logic', MEMORY: 'Memory', VISUAL: 'Visual', PATTERN: 'Pattern', SPATIAL: 'Spatial', VERSUS: 'Versus' },
  },
  FR: {
    sub: 'Petits défis. Esprit plus vif. Mieux chaque jour.', brainScore: 'Score cérébral', mindCoins: 'Mind coins', streak: 'Jours de suite', day: 'jour', days: 'jours',
    thisWeek: 'cette semaine', noWeek: 'Jouez pour le faire grimper', streakNone: 'Terminez une partie pour lancer votre série', streakKeep: 'Jouez aujourd’hui pour la garder', streakDone: 'Fait pour aujourd’hui',
    streakNext: 'Prochain bonus au jour {n}', streakTop: 'Vous avez atteint le bonus de série maximal', coinsWord: 'pièces',
    dailyTitle: 'Défis du jour', dailySub: 'Un nouveau duo chaque jour, le même pour tous.', dailySolo: 'Solo du jour', dailyOnline: 'En ligne du jour', bestToday: 'Votre meilleur score aujourd’hui', notYetToday: 'Pas encore joué aujourd’hui',
    goalTitle: 'Aujourd’hui', goalLine: 'parties terminées aujourd’hui, objectif {g}', goalDone: 'Objectif du jour atteint',
    play: 'Jouer', seeAll: 'Tout voir', featured: 'Jeux à la une', featuredSub: 'Les défis du jour d’abord, puis tout le reste.', categories: 'Catégories', categoriesSub: 'Choisissez un type de réflexion.',
    multi: 'Jeux multijoueurs', solo: 'Jeux en solo', online: 'En ligne', soloBadge: 'Solo',
    best: 'Record', neverPlayed: 'Pas encore joué', levels: 'Niveaux terminés',
    count: n => `${n} ${n === 1 ? 'jeu' : 'jeux'}`,
    search: 'Rechercher un jeu', all: 'Tous', favourites: 'Favoris', noFav: 'Aucun jeu favori pour l’instant', noFavHint: 'Touchez l’étoile d’un jeu pour le garder ici.', noResult: 'Aucun jeu ne correspond', clear: 'Effacer la recherche',
    results: n => `${n} ${n === 1 ? 'jeu' : 'jeux'}`, openCat: 'Ouvrir la catégorie',
    footA: 'RÉFLÉCHIR. RÉSOUDRE. S’AFFRONTER.', footB: 'POUR LES ESPRITS CURIEUX',
    cat: { LOGIC: 'Logique', MEMORY: 'Mémoire', VISUAL: 'Visuel', PATTERN: 'Motifs', SPATIAL: 'Spatial', VERSUS: 'Duel' },
  },
  ES: {
    sub: 'Pequeños retos. Mente más aguda. Mejor cada día.', brainScore: 'Puntuación mental', mindCoins: 'Mind coins', streak: 'Días seguidos', day: 'día', days: 'días',
    thisWeek: 'esta semana', noWeek: 'Juega para hacerla crecer', streakNone: 'Termina una partida para empezar tu racha', streakKeep: 'Juega hoy para mantenerla', streakDone: 'Hecho por hoy',
    streakNext: 'Próximo bonus el día {n}', streakTop: 'Alcanzaste el bonus máximo de racha', coinsWord: 'monedas',
    dailyTitle: 'Desafíos diarios', dailySub: 'Una nueva pareja cada día, la misma para todos.', dailySolo: 'Individual del día', dailyOnline: 'Online del día', bestToday: 'Tu mejor hoy', notYetToday: 'Aún no has jugado hoy',
    goalTitle: 'Hoy', goalLine: 'partidas terminadas hoy, meta {g}', goalDone: 'Meta diaria alcanzada',
    play: 'Jugar', seeAll: 'Ver todo', featured: 'Juegos destacados', featuredSub: 'Primero los desafíos de hoy, luego el resto.', categories: 'Categorías', categoriesSub: 'Elige un tipo de pensamiento.',
    multi: 'Juegos multijugador', solo: 'Juegos individuales', online: 'Online', soloBadge: 'Individual',
    best: 'Récord', neverPlayed: 'Aún sin jugar', levels: 'Niveles superados',
    count: n => `${n} ${n === 1 ? 'juego' : 'juegos'}`,
    search: 'Buscar juegos', all: 'Todos', favourites: 'Favoritos', noFav: 'Aún no tienes juegos favoritos', noFavHint: 'Toca la estrella de un juego para guardarlo aquí.', noResult: 'Ningún juego coincide', clear: 'Borrar búsqueda',
    results: n => `${n} ${n === 1 ? 'juego' : 'juegos'}`, openCat: 'Abrir categoría',
    footA: 'PIENSA. RESUELVE. COMPITE.', footB: 'HECHO PARA MENTES CURIOSAS',
    cat: { LOGIC: 'Lógica', MEMORY: 'Memoria', VISUAL: 'Visual', PATTERN: 'Patrones', SPATIAL: 'Espacial', VERSUS: 'Versus' },
  },
  AR: {
    sub: 'تحديات صغيرة. تفكير أحدّ. وتحسّن كل يوم.', brainScore: 'نقاط الذكاء', mindCoins: 'عملات مايند', streak: 'أيام متتالية', day: 'يوم', days: 'أيام',
    thisWeek: 'هذا الأسبوع', noWeek: 'العب لترفعها هذا الأسبوع', streakNone: 'أنهِ لعبة لتبدأ سلسلتك', streakKeep: 'العب اليوم لتحافظ عليها', streakDone: 'أنجزت يومك',
    streakNext: 'المكافأة التالية في اليوم {n}', streakTop: 'بلغت أعلى مكافأة للسلسلة', coinsWord: 'عملة',
    dailyTitle: 'تحديات اليوم', dailySub: 'ثنائي جديد كل يوم، نفسه للجميع.', dailySolo: 'فردي اليوم', dailyOnline: 'أونلاين اليوم', bestToday: 'أفضل نتيجة لك اليوم', notYetToday: 'لم تلعب اليوم بعد',
    goalTitle: 'اليوم', goalLine: 'ألعاب أنهيتها اليوم، الهدف {g}', goalDone: 'تحقق هدف اليوم',
    play: 'العب الآن', seeAll: 'عرض الكل', featured: 'ألعاب مميزة', featuredSub: 'تحديات اليوم أولاً ثم بقية الألعاب.', categories: 'الفئات', categoriesSub: 'اختر نوع التفكير.',
    multi: 'ألعاب متعددة اللاعبين', solo: 'ألعاب فردية', online: 'أونلاين', soloBadge: 'فردي',
    best: 'الأفضل', neverPlayed: 'لم تُلعب بعد', levels: 'مستويات منجزة',
    count: n => (n === 1 ? 'لعبة واحدة' : n === 2 ? 'لعبتان' : n <= 10 ? `${n} ألعاب` : `${n} لعبة`),
    search: 'ابحث عن لعبة', all: 'الكل', favourites: 'المفضلة', noFav: 'لا توجد ألعاب مفضلة بعد', noFavHint: 'اضغط على نجمة لعبة لتبقى هنا.', noResult: 'لا توجد لعبة مطابقة', clear: 'مسح البحث',
    results: n => (n === 1 ? 'لعبة واحدة' : n === 2 ? 'لعبتان' : n <= 10 ? `${n} ألعاب` : `${n} لعبة`), openCat: 'افتح الفئة',
    footA: 'فكّر. حُلّ. نافس.', footB: 'صُنع للعقول الفضولية',
    cat: { LOGIC: 'منطق', MEMORY: 'ذاكرة', VISUAL: 'بصري', PATTERN: 'أنماط', SPATIAL: 'فراغي', VERSUS: 'مواجهة' },
  },
}

export const pageText = (lang: string): Strings => S[asLang(lang)]

// Short descriptions of the 12 games (the old cards had them in English only).
export const DESC: Record<string, Record<PL, string>> = {
  connect: { EN: 'Link matching colours', FR: 'Reliez les couleurs identiques', ES: 'Une los colores iguales', AR: 'اربط الألوان المتطابقة' },
  'odd-one-out': { EN: 'Spot the difference', FR: 'Trouvez l’intrus', ES: 'Encuentra la diferencia', AR: 'اكتشف المختلف' },
  'pattern-master': { EN: 'Find the hidden rule', FR: 'Trouvez la règle cachée', ES: 'Descubre la regla oculta', AR: 'اعثر على القاعدة الخفية' },
  'memory-flash': { EN: 'Remember the sequence', FR: 'Mémorisez la séquence', ES: 'Recuerda la secuencia', AR: 'تذكّر التسلسل' },
  matchstick: { EN: 'Move. Think. Solve.', FR: 'Déplacez. Réfléchissez. Résolvez.', ES: 'Mueve. Piensa. Resuelve.', AR: 'حرّك. فكّر. حُلّ.' },
  'water-pour': { EN: 'Sort the colours', FR: 'Triez les couleurs', ES: 'Ordena los colores', AR: 'رتّب الألوان' },
  'riddle-lab': { EN: '30 levels of riddles', FR: '30 niveaux d’énigmes', ES: '30 niveles de acertijos', AR: '30 مستوى من الألغاز' },
  'mini-sudoku': { EN: 'Fill the grid, 4x4 and 6x6', FR: 'Remplissez la grille, 4x4 et 6x6', ES: 'Rellena la cuadrícula, 4x4 y 6x6', AR: 'املأ الشبكة، 4×4 و6×6' },
  'cube-net': { EN: 'Fold the net in your mind', FR: 'Pliez le patron dans votre tête', ES: 'Pliega el desarrollo en tu mente', AR: 'اطوِ الشكل المنبسط في ذهنك' },
  'drop-four': { EN: 'Line up four, vs computer or friend', FR: 'Alignez quatre, contre l’ordinateur ou un ami', ES: 'Alinea cuatro, contra el ordenador o un amigo', AR: 'صفّ أربعة، ضد الحاسوب أو صديق' },
  'dots-boxes': { EN: 'Close boxes, online or 2 to 4 players', FR: 'Fermez des cases, en ligne ou 2 à 4 joueurs', ES: 'Cierra cajas, en línea o 2 a 4 jugadores', AR: 'أغلق المربعات، عبر الإنترنت أو 2 إلى 4 لاعبين' },
  'memory-duel': { EN: 'Match pairs, online or 2 to 4 players', FR: 'Associez des paires, en ligne ou 2 à 4 joueurs', ES: 'Empareja parejas, en línea o 2 a 4 jugadores', AR: 'طابق الأزواج، عبر الإنترنت أو 2 إلى 4 لاعبين' },
}
