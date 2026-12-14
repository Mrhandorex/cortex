import { asLang } from '../features/legalMeta'

// Texts of the Profile page (milestone 4), in the four languages of the app.
// Every number shown on the page comes from the player's own data; these strings only name it.
type Lang4 = ReturnType<typeof asLang>
export type ProfileStr = {
  photo: string; photoOk: string; photoBad: string; since: string; wearing: string; noLook: string; fromStore: string
  statsT: string; brain: string; played: string; bestTotal: string; coins: string; streakNow: string; streakBest: string; daysPlayed: string
  msT: string; msSub: string; msStreak: string; msStreakDesc: string; msDays: string; msReached: string; msLeft: string; msBonus: string
  msCol: string; msColDesc: string; msColAll: string; msGames: string; msGamesDesc: string; msOf: string
  mythos: string; pantheon: string; aura: string; edit: string
}

const EN: ProfileStr = {
  photo: 'Upload my photo', photoOk: 'Profile photo updated', photoBad: 'Could not use this picture. Try a JPG or PNG under 12 MB.', since: 'Member since', wearing: 'Wearing', noLook: 'Nothing equipped yet', fromStore: 'Open the store',
  statsT: 'Your numbers', brain: 'Brain score', played: 'Games played', bestTotal: 'Total best scores', coins: 'MIND coins', streakNow: 'Current streak', streakBest: 'Best streak', daysPlayed: 'Days played',
  msT: 'Milestones', msSub: 'Real progress from your own games. Streak bonuses are the ones the game pays.', msStreak: 'Streak', msStreakDesc: 'Play on {n} days in a row', msDays: 'days', msReached: 'Reached', msLeft: '{n} to go', msBonus: 'Bonus +{n} MIND',
  msCol: 'Collection', msColDesc: 'Items owned in {name}', msColAll: 'Complete', msGames: 'Games tried', msGamesDesc: 'Games with a best score', msOf: '{a} of {b}',
  mythos: 'Mythos', pantheon: 'Pantheon', aura: 'Aura', edit: 'Edit details',
}
const S: Record<Lang4, ProfileStr> = {
  EN,
  FR: {
    photo: 'Importer ma photo', photoOk: 'Photo de profil mise à jour', photoBad: 'Impossible d’utiliser cette image. Essayez un JPG ou PNG de moins de 12 Mo.', since: 'Membre depuis', wearing: 'Porté', noLook: 'Rien d’équipé pour l’instant', fromStore: 'Ouvrir la boutique',
    statsT: 'Vos chiffres', brain: 'Score cérébral', played: 'Parties jouées', bestTotal: 'Total des meilleurs scores', coins: 'MIND coins', streakNow: 'Série en cours', streakBest: 'Meilleure série', daysPlayed: 'Jours joués',
    msT: 'Étapes', msSub: 'Votre vraie progression. Les bonus de série sont ceux que le jeu verse.', msStreak: 'Série', msStreakDesc: 'Jouer {n} jours de suite', msDays: 'jours', msReached: 'Atteint', msLeft: 'Encore {n}', msBonus: 'Bonus +{n} MIND',
    msCol: 'Collection', msColDesc: 'Objets possédés dans {name}', msColAll: 'Complète', msGames: 'Jeux essayés', msGamesDesc: 'Jeux avec un meilleur score', msOf: '{a} sur {b}',
    mythos: 'Mythos', pantheon: 'Pantheon', aura: 'Aura', edit: 'Modifier les infos',
  },
  ES: {
    photo: 'Subir mi foto', photoOk: 'Foto de perfil actualizada', photoBad: 'No se pudo usar esta imagen. Prueba con un JPG o PNG de menos de 12 MB.', since: 'Miembro desde', wearing: 'Puesto', noLook: 'Nada equipado todavía', fromStore: 'Abrir la tienda',
    statsT: 'Tus números', brain: 'Puntuación mental', played: 'Partidas jugadas', bestTotal: 'Suma de mejores puntuaciones', coins: 'MIND coins', streakNow: 'Racha actual', streakBest: 'Mejor racha', daysPlayed: 'Días jugados',
    msT: 'Hitos', msSub: 'Tu progreso real. Los bonus de racha son los que paga el juego.', msStreak: 'Racha', msStreakDesc: 'Juega {n} días seguidos', msDays: 'días', msReached: 'Logrado', msLeft: 'Faltan {n}', msBonus: 'Bonus +{n} MIND',
    msCol: 'Colección', msColDesc: 'Objetos que tienes en {name}', msColAll: 'Completa', msGames: 'Juegos probados', msGamesDesc: 'Juegos con una mejor puntuación', msOf: '{a} de {b}',
    mythos: 'Mythos', pantheon: 'Pantheon', aura: 'Aura', edit: 'Editar datos',
  },
  AR: {
    photo: 'ارفع صورتي', photoOk: 'تم تحديث صورة الملف الشخصي', photoBad: 'تعذّر استعمال هذه الصورة. جرّب JPG أو PNG أقل من 12 ميغابايت.', since: 'عضو منذ', wearing: 'تلبس الآن', noLook: 'لم تُفعّل أي عنصر بعد', fromStore: 'افتح المتجر',
    statsT: 'أرقامك', brain: 'نقاط الذكاء', played: 'الألعاب الملعوبة', bestTotal: 'مجموع أفضل النتائج', coins: 'عملات مايند', streakNow: 'السلسلة الحالية', streakBest: 'أطول سلسلة', daysPlayed: 'أيام اللعب',
    msT: 'المحطات', msSub: 'تقدمك الحقيقي من ألعابك. مكافآت السلسلة هي التي تمنحها اللعبة فعلًا.', msStreak: 'السلسلة', msStreakDesc: 'العب {n} أيام متتالية', msDays: 'أيام', msReached: 'تحققت', msLeft: 'تبقّى {n}', msBonus: 'مكافأة +{n} مايند',
    msCol: 'المجموعة', msColDesc: 'العناصر التي تملكها في {name}', msColAll: 'مكتملة', msGames: 'ألعاب جرّبتها', msGamesDesc: 'ألعاب لها أفضل نتيجة', msOf: '{a} من {b}',
    mythos: 'Mythos', pantheon: 'Pantheon', aura: 'Aura', edit: 'تعديل البيانات',
  },
}
export const profileText = (lang: string): ProfileStr => S[asLang(lang)]
export const fillText = (t: string, v: Record<string, string | number>) => t.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ''))
