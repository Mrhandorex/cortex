import type { Lang } from './shared'

// Texts for the head-to-head games (Drop Four, Dots and Boxes, Memory Duel). {n} and {c} are filled in by fmt().
const EN = {
  cT: 'Drop Four', dT: 'Dots & Boxes', mT: 'Memory Duel',
  cH: 'Take turns dropping discs. The first to line up four, in any direction, wins.',
  dH: 'Take turns drawing a line between two dots. Close a box to win it and play again. The most boxes wins.',
  mH: 'Flip two cards per turn. A matching pair is yours and you play again. The most pairs wins.',
  modeBot: 'Play the computer', modeLocal: 'Same device', diff: 'Difficulty', easy: 'Easy', medium: 'Medium', hard: 'Hard',
  opp: 'Computer opponents', plrs: 'Players', start: 'Start', you: 'You', cpu: 'Computer', plr: 'Player {n}',
  turnOf: 'Turn: {n}', yourTurn: 'Your move', win: '{n} wins!', youWin: 'You win!', youLose: 'The computer wins', draw: 'It is a draw',
  friendly: 'Friendly match: no coins', coins: '+{c} coins', again: 'Play again', menu: 'Menu', local: 'Same device: pass the phone after each move.',
  online: 'Play online', onNeed: 'Sign in (side menu) to play online.', onNote: 'Random opponent. Coins go to your account.', srch: 'Looking for an opponent…', cancel: 'Cancel', noOpp: 'No opponent available right now', noOppSub: 'Nobody is looking for a game at the moment. Try again in a little while.', retry: 'Search again', back: 'Back', oppMove: '{n} is thinking…', resign: 'Resign', tOut1: 'You ran out of time', tOut2: 'Your opponent ran out of time', rs1: 'You resigned', rs2: 'Your opponent resigned', conn: 'Connecting…', err: 'Connection problem. Please try again.', secs: '{s}s',
}
type Dict = typeof EN
const FR: Dict = {
  cT: 'Quatre à la suite', dT: 'Points et carrés', mT: 'Duel de mémoire',
  cH: 'Chacun son tour, laissez tomber un jeton. Le premier à en aligner quatre, dans n’importe quel sens, gagne.',
  dH: 'Chacun son tour, tracez un trait entre deux points. Fermer un carré le gagne et vous fait rejouer. Le plus de carrés gagne.',
  mH: 'Retournez deux cartes par tour. Une paire identique est à vous et vous rejouez. Le plus de paires gagne.',
  modeBot: 'Jouer contre l’ordinateur', modeLocal: 'Même appareil', diff: 'Difficulté', easy: 'Facile', medium: 'Moyen', hard: 'Difficile',
  opp: 'Adversaires ordinateur', plrs: 'Joueurs', start: 'Commencer', you: 'Vous', cpu: 'Ordinateur', plr: 'Joueur {n}',
  turnOf: 'Tour de {n}', yourTurn: 'À vous de jouer', win: '{n} gagne !', youWin: 'Vous avez gagné !', youLose: 'L’ordinateur gagne', draw: 'Match nul',
  friendly: 'Partie amicale : pas de pièces', coins: '+{c} pièces', again: 'Rejouer', menu: 'Menu', local: 'Même appareil : passez le téléphone après chaque coup.',
  online: 'Jouer en ligne', onNeed: 'Connectez-vous (menu latéral) pour jouer en ligne.', onNote: 'Adversaire au hasard. Les pièces vont sur votre compte.', srch: 'Recherche d’un adversaire…', cancel: 'Annuler', noOpp: 'Aucun adversaire disponible pour le moment', noOppSub: 'Personne ne cherche de partie actuellement. Réessayez un peu plus tard.', retry: 'Chercher à nouveau', back: 'Retour', oppMove: '{n} réfléchit…', resign: 'Abandonner', tOut1: 'Vous avez dépassé le temps', tOut2: 'Votre adversaire a dépassé le temps', rs1: 'Vous avez abandonné', rs2: 'Votre adversaire a abandonné', conn: 'Connexion…', err: 'Problème de connexion. Réessayez.', secs: '{s} s',
}
const ES: Dict = {
  cT: 'Cuatro en línea', dT: 'Puntos y cajas', mT: 'Duelo de memoria',
  cH: 'Por turnos, suelta una ficha. Gana quien alinee cuatro en cualquier dirección.',
  dH: 'Por turnos, traza una línea entre dos puntos. Cerrar una caja la gana y repites turno. Gana quien tenga más cajas.',
  mH: 'Voltea dos cartas por turno. Si coinciden, son tuyas y repites. Gana quien tenga más parejas.',
  modeBot: 'Jugar contra el ordenador', modeLocal: 'Mismo dispositivo', diff: 'Dificultad', easy: 'Fácil', medium: 'Medio', hard: 'Difícil',
  opp: 'Rivales del ordenador', plrs: 'Jugadores', start: 'Empezar', you: 'Tú', cpu: 'Ordenador', plr: 'Jugador {n}',
  turnOf: 'Turno de {n}', yourTurn: 'Tu turno', win: '¡Gana {n}!', youWin: '¡Has ganado!', youLose: 'Gana el ordenador', draw: 'Empate',
  friendly: 'Partida amistosa: sin monedas', coins: '+{c} monedas', again: 'Jugar de nuevo', menu: 'Menú', local: 'Mismo dispositivo: pasa el teléfono tras cada jugada.',
  online: 'Jugar en línea', onNeed: 'Inicia sesión (menú lateral) para jugar en línea.', onNote: 'Rival al azar. Las monedas van a tu cuenta.', srch: 'Buscando rival…', cancel: 'Cancelar', noOpp: 'No hay rivales disponibles ahora', noOppSub: 'Nadie busca partida en este momento. Inténtalo de nuevo más tarde.', retry: 'Buscar de nuevo', back: 'Volver', oppMove: '{n} está pensando…', resign: 'Rendirse', tOut1: 'Se te acabó el tiempo', tOut2: 'A tu rival se le acabó el tiempo', rs1: 'Te has rendido', rs2: 'Tu rival se ha rendido', conn: 'Conectando…', err: 'Problema de conexión. Inténtalo de nuevo.', secs: '{s} s',
}
const AR: Dict = {
  cT: 'أربعة في صف', dT: 'النقاط والمربعات', mT: 'مبارزة الذاكرة',
  cH: 'يضع كل لاعب قطعة بالدور. من يصفّ أربع قطع في اتجاه واحد (أفقيًا أو عموديًا أو قطريًا) يفوز.',
  dH: 'ارسم بالدور خطًا بين نقطتين. من يُغلق مربعًا يكسبه ويلعب مرة أخرى. الفائز من يملك أكبر عدد من المربعات.',
  mH: 'اقلب بطاقتين في كل دور. إذا تطابقتا فهي لك وتلعب مجددًا. الفائز من يجمع أكبر عدد من الأزواج.',
  modeBot: 'العب ضد الحاسوب', modeLocal: 'على جهاز واحد', diff: 'الصعوبة', easy: 'سهل', medium: 'متوسط', hard: 'صعب',
  opp: 'خصوم الحاسوب', plrs: 'اللاعبون', start: 'ابدأ', you: 'أنت', cpu: 'الحاسوب', plr: 'اللاعب {n}',
  turnOf: 'الدور على {n}', yourTurn: 'دورك', win: 'فاز {n}!', youWin: 'فزت!', youLose: 'فاز الحاسوب', draw: 'تعادل',
  friendly: 'مباراة ودّية: بلا عملات', coins: '+{c} عملات', again: 'العب مجددًا', menu: 'القائمة', local: 'على جهاز واحد: مرّروا الهاتف بعد كل حركة.',
  online: 'العب أونلاين', onNeed: 'سجّل الدخول (من القائمة الجانبية) لتلعب أونلاين.', onNote: 'خصم عشوائي. تُضاف العملات إلى حسابك.', srch: 'جارٍ البحث عن خصم…', cancel: 'إلغاء', noOpp: 'لا يوجد منافس حاليًا', noOppSub: 'لا أحد يبحث عن مباراة في الوقت الحالي. حاول مجددًا بعد قليل.', retry: 'ابحث مجددًا', back: 'رجوع', oppMove: '{n} يفكّر…', resign: 'استسلام', tOut1: 'انتهى وقتك', tOut2: 'انتهى وقت خصمك', rs1: 'لقد استسلمت', rs2: 'استسلم خصمك', conn: 'جارٍ الاتصال…', err: 'مشكلة في الاتصال. حاول مجددًا.', secs: '{s} ث',
}
const ALL: Record<Lang, Dict> = { en: EN, fr: FR, es: ES, ar: AR }
export const vt = (l: Lang): Dict => ALL[l] ?? EN
export const fmt = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ''))
