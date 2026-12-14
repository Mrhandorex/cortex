import { asLang } from '../features/legalMeta'
import type { PL } from './pageText'

// Words used by the redesigned Store, Compete and Ranking pages, in the four app languages.
// Item names, prices and collection names (Mythos, Pantheon, Aura) come from the app's own data and are not repeated here.
type M = {
  // store
  yourLook: string; balance: string; ownedAll: string; ownedOf: string; collection: string
  all: string; owned: string; notOwned: string; equipped: string; equip: string; buy: string
  mythosSub: string; pantheonSub: string; auraSub: string; items: (n: number) => string
  emptyOwned: string; clear: string; previewOn: string
  sheetBuy: string; sheetAdd: string; cancel: string; price: string; after: string; poor: string; kindAvatar: string; kindFrame: string; hasIt: string
  // compete
  competeSub: string; resetsIn: string; solo: string; online: string; soloHint: string; onlineHint: string
  bestToday: string; notYet: string; play: string; playOnline: string
  howTitle: string; how1: string; how2: string; how3: string; how4: string
  rankTitle: string; rankSub: string; viewRank: string; hUnit: string; mUnit: string
  // ranking
  rkSolo: string; rkOnline: string; rkAllSolo: string; rkAllOnline: string
  rkToday: string; rkAllS: string; rkAllO: string
  you: string; pts: string; wins: string; coins: string
  yourPos: string; youAre: string; notOn: string; yourScore: string; showMe: string
  noneToday: string; noneAll: string; loading: string; signIn: string; players: (n: number) => string; podium: string
}

const M: Record<PL, M> = {
  EN: {
    yourLook: 'Your look', balance: 'Balance', ownedAll: 'Items owned', ownedOf: '{a} of {b} owned', collection: 'Collection',
    all: 'All', owned: 'Owned', notOwned: 'Not owned', equipped: 'Equipped', equip: 'Equip', buy: 'Buy',
    mythosSub: 'Zodiac avatars', pantheonSub: 'Gods of Egypt', auraSub: 'Profile frames', items: n => `${n} ${n === 1 ? 'item' : 'items'}`,
    emptyOwned: 'You do not own anything here yet', clear: 'Show everything', previewOn: 'Shown on your current picture',
    sheetBuy: 'Buy and add to profile', sheetAdd: 'Add to profile', cancel: 'Cancel', price: 'Price', after: 'Balance after', poor: 'Not enough MIND Coins', kindAvatar: 'Avatar', kindFrame: 'Frame', hasIt: 'You own this',
    competeSub: 'Two challenges a day, the same for every player.', resetsIn: 'New challenges in', solo: 'Daily solo', online: 'Daily online',
    soloHint: 'One player. Best score of the day.', onlineHint: 'Play a live match against another player.',
    bestToday: 'Your best today', notYet: 'Not played yet today', play: 'Play now', playOnline: 'Play online',
    howTitle: 'How it works', how1: 'Everyone gets the same two games each day.', how2: 'They change every day at 00:00 UTC.', how3: 'A game is not picked two days in a row.',
    how4: 'Online matches are live between two players. The app does not show how many players are online.',
    rankTitle: 'Rankings', rankSub: 'See where you stand.', viewRank: 'View ranking', hUnit: 'h', mUnit: 'min',
    rkSolo: 'Daily solo', rkOnline: 'Daily online', rkAllSolo: 'All-time solo', rkAllOnline: 'All-time online',
    rkToday: 'Resets every day (UTC).', rkAllS: 'All players, since the beginning. Total points in the solo games.', rkAllO: 'All players, since online play began. Total points won online.',
    you: 'You', pts: 'pts', wins: 'wins', coins: 'Coins',
    yourPos: 'Your position', youAre: 'You are number {n}', notOn: 'You are not on this ranking yet', yourScore: 'Your score', showMe: 'Show my row',
    noneToday: 'No scores yet today. Be the first!', noneAll: 'Nobody is ranked here yet.', loading: 'Loading the ranking', signIn: 'Sign in to see the other players.', players: n => `${n} ${n === 1 ? 'player' : 'players'}`, podium: 'Top three',
  },
  FR: {
    yourLook: 'Votre style', balance: 'Solde', ownedAll: 'Objets possédés', ownedOf: '{a} sur {b} possédés', collection: 'Collection',
    all: 'Tout', owned: 'Possédés', notOwned: 'Non possédé', equipped: 'Équipé', equip: 'Équiper', buy: 'Acheter',
    mythosSub: 'Avatars du zodiaque', pantheonSub: 'Dieux d’Égypte', auraSub: 'Cadres de profil', items: n => `${n} ${n === 1 ? 'objet' : 'objets'}`,
    emptyOwned: 'Vous ne possédez encore rien ici', clear: 'Tout afficher', previewOn: 'Aperçu sur votre image actuelle',
    sheetBuy: 'Acheter et ajouter au profil', sheetAdd: 'Ajouter au profil', cancel: 'Annuler', price: 'Prix', after: 'Solde après achat', poor: 'Pas assez de MIND Coins', kindAvatar: 'Avatar', kindFrame: 'Cadre', hasIt: 'Vous le possédez',
    competeSub: 'Deux défis par jour, les mêmes pour tous les joueurs.', resetsIn: 'Nouveaux défis dans', solo: 'Solo du jour', online: 'En ligne du jour',
    soloHint: 'Un seul joueur. Meilleur score du jour.', onlineHint: 'Jouez un match en direct contre un autre joueur.',
    bestToday: 'Votre meilleur score aujourd’hui', notYet: 'Pas encore joué aujourd’hui', play: 'Jouer', playOnline: 'Jouer en ligne',
    howTitle: 'Comment ça marche', how1: 'Tout le monde reçoit les deux mêmes jeux chaque jour.', how2: 'Ils changent chaque jour à 00:00 UTC.', how3: 'Un jeu n’est pas choisi deux jours de suite.',
    how4: 'Les matchs en ligne se jouent en direct à deux joueurs. L’application n’affiche pas le nombre de joueurs en ligne.',
    rankTitle: 'Classements', rankSub: 'Voyez où vous en êtes.', viewRank: 'Voir le classement', hUnit: 'h', mUnit: 'min',
    rkSolo: 'Solo du jour', rkOnline: 'En ligne du jour', rkAllSolo: 'Solo (général)', rkAllOnline: 'En ligne (général)',
    rkToday: 'Remis à zéro chaque jour (UTC).', rkAllS: 'Tous les joueurs, depuis le début. Total des points des jeux solo.', rkAllO: 'Tous les joueurs, depuis le début du jeu en ligne. Total des points gagnés en ligne.',
    you: 'Vous', pts: 'pts', wins: 'victoires', coins: 'Pièces',
    yourPos: 'Votre position', youAre: 'Vous êtes numéro {n}', notOn: 'Vous n’êtes pas encore dans ce classement', yourScore: 'Votre score', showMe: 'Voir ma ligne',
    noneToday: 'Aucun score aujourd’hui. Soyez le premier !', noneAll: 'Personne n’est encore classé ici.', loading: 'Chargement du classement', signIn: 'Connectez-vous pour voir les autres joueurs.', players: n => `${n} ${n === 1 ? 'joueur' : 'joueurs'}`, podium: 'Le podium',
  },
  ES: {
    yourLook: 'Tu estilo', balance: 'Saldo', ownedAll: 'Objetos que tienes', ownedOf: '{a} de {b} que tienes', collection: 'Colección',
    all: 'Todo', owned: 'Tuyos', notOwned: 'No lo tienes', equipped: 'Equipado', equip: 'Equipar', buy: 'Comprar',
    mythosSub: 'Avatares del zodiaco', pantheonSub: 'Dioses de Egipto', auraSub: 'Marcos de perfil', items: n => `${n} ${n === 1 ? 'objeto' : 'objetos'}`,
    emptyOwned: 'Aún no tienes nada aquí', clear: 'Mostrar todo', previewOn: 'Se ve sobre tu imagen actual',
    sheetBuy: 'Comprar y añadir al perfil', sheetAdd: 'Añadir al perfil', cancel: 'Cancelar', price: 'Precio', after: 'Saldo después', poor: 'No hay MIND Coins suficientes', kindAvatar: 'Avatar', kindFrame: 'Marco', hasIt: 'Ya lo tienes',
    competeSub: 'Dos retos al día, los mismos para todos los jugadores.', resetsIn: 'Nuevos retos en', solo: 'Individual del día', online: 'Online del día',
    soloHint: 'Un jugador. Mejor puntuación del día.', onlineHint: 'Juega una partida en vivo contra otro jugador.',
    bestToday: 'Tu mejor hoy', notYet: 'Aún no has jugado hoy', play: 'Jugar', playOnline: 'Jugar online',
    howTitle: 'Cómo funciona', how1: 'Todos reciben los mismos dos juegos cada día.', how2: 'Cambian cada día a las 00:00 UTC.', how3: 'Un juego no se elige dos días seguidos.',
    how4: 'Las partidas online son en vivo entre dos jugadores. La aplicación no muestra cuántos jugadores hay en línea.',
    rankTitle: 'Clasificaciones', rankSub: 'Mira en qué puesto estás.', viewRank: 'Ver clasificación', hUnit: 'h', mUnit: 'min',
    rkSolo: 'Individual del día', rkOnline: 'Online del día', rkAllSolo: 'Individual (general)', rkAllOnline: 'Online (general)',
    rkToday: 'Se reinicia cada día (UTC).', rkAllS: 'Todos los jugadores, desde el principio. Total de puntos en los juegos individuales.', rkAllO: 'Todos los jugadores, desde que empezó el juego online. Total de puntos ganados online.',
    you: 'Tú', pts: 'pts', wins: 'victorias', coins: 'Monedas',
    yourPos: 'Tu posición', youAre: 'Eres el número {n}', notOn: 'Aún no estás en esta clasificación', yourScore: 'Tu puntuación', showMe: 'Ver mi fila',
    noneToday: 'Aún no hay puntuaciones hoy. ¡Sé el primero!', noneAll: 'Todavía no hay nadie clasificado aquí.', loading: 'Cargando la clasificación', signIn: 'Inicia sesión para ver a los demás jugadores.', players: n => `${n} ${n === 1 ? 'jugador' : 'jugadores'}`, podium: 'Los tres primeros',
  },
  AR: {
    yourLook: 'مظهرك', balance: 'الرصيد', ownedAll: 'العناصر التي تملكها', ownedOf: 'تملك {a} من {b}', collection: 'المجموعة',
    all: 'الكل', owned: 'ما أملكه', notOwned: 'غير مملوك', equipped: 'مُفعّل', equip: 'استخدم', buy: 'اشترِ',
    mythosSub: 'صور الأبراج', pantheonSub: 'آلهة مصر', auraSub: 'إطارات الملف الشخصي', items: n => (n === 1 ? 'عنصر واحد' : n === 2 ? 'عنصران' : n <= 10 ? `${n} عناصر` : `${n} عنصرًا`),
    emptyOwned: 'لا تملك شيئًا هنا بعد', clear: 'عرض الكل', previewOn: 'تظهر على صورتك الحالية',
    sheetBuy: 'اشترِ وأضف إلى البروفايل', sheetAdd: 'أضف إلى البروفايل', cancel: 'إلغاء', price: 'السعر', after: 'الرصيد بعد الشراء', poor: 'عملات مايند غير كافية', kindAvatar: 'صورة رمزية', kindFrame: 'إطار', hasIt: 'تملكه',
    competeSub: 'تحديان كل يوم، نفسهما لكل اللاعبين.', resetsIn: 'تحديات جديدة بعد', solo: 'فردي اليوم', online: 'أونلاين اليوم',
    soloHint: 'لاعب واحد. أفضل نتيجة في اليوم.', onlineHint: 'العب مباراة مباشرة ضد لاعب آخر.',
    bestToday: 'أفضل نتيجة لك اليوم', notYet: 'لم تلعب اليوم بعد', play: 'العب الآن', playOnline: 'العب أونلاين',
    howTitle: 'كيف تعمل', how1: 'يحصل الجميع على اللعبتين نفسيهما كل يوم.', how2: 'تتغيران كل يوم عند 00:00 بالتوقيت العالمي.', how3: 'لا تُختار اللعبة نفسها يومين متتاليين.',
    how4: 'المباريات أونلاين مباشرة بين لاعبين اثنين. لا يعرض التطبيق عدد اللاعبين المتصلين.',
    rankTitle: 'لوحات الترتيب', rankSub: 'اعرف مكانك.', viewRank: 'عرض الترتيب', hUnit: 'س', mUnit: 'د',
    rkSolo: 'فردي اليوم', rkOnline: 'أونلاين اليوم', rkAllSolo: 'فردي (العام)', rkAllOnline: 'أونلاين (العام)',
    rkToday: 'يُعاد ضبطه كل يوم (UTC).', rkAllS: 'كل اللاعبين منذ البداية. مجموع نقاط الألعاب الفردية.', rkAllO: 'كل اللاعبين منذ بداية اللعب أونلاين. مجموع النقاط المكتسبة أونلاين.',
    you: 'أنت', pts: 'نقطة', wins: 'فوز', coins: 'العملات',
    yourPos: 'ترتيبك', youAre: 'أنت في المرتبة {n}', notOn: 'لست في هذا الترتيب بعد', yourScore: 'نتيجتك', showMe: 'أرني صفي',
    noneToday: 'لا توجد نتائج اليوم بعد. كن الأول!', noneAll: 'لا أحد في هذا الترتيب بعد.', loading: 'جارٍ تحميل الترتيب', signIn: 'سجّل الدخول لترى اللاعبين الآخرين.', players: n => (n === 1 ? 'لاعب واحد' : n === 2 ? 'لاعبان' : n <= 10 ? `${n} لاعبين` : `${n} لاعبًا`), podium: 'المراكز الثلاثة الأولى',
  },
}

export const marketText = (lang: string): M => M[asLang(lang)]
