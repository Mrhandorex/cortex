// Preview data for the design-system page. Names, files and frame measurements come from the real app
// (src/features/Avatar.tsx and Sections.tsx). Scores, owners and states are invented sample values.

export type Lang = 'EN' | 'AR'

const EN = {
  title: 'CORTEX Design System', sub: 'Phase 1.1 preview. Dark theme only. Think. Solve. Compete.',
  home: 'Home', games: 'Games', store: 'Store', profile: 'Profile', more: 'More', compete: 'Compete', ranking: 'Ranking', settings: 'Settings',
  play: 'Play now', best: 'Best', buy: 'Buy', owned: 'Owned', equipped: 'Equipped', equip: 'Equip', cancel: 'Cancel', confirm: 'Confirm', save: 'Save', delete: 'Delete',
  tagline: 'Think. Solve. Compete.', sample: 'Sharper thinking, every day.', daily: 'Daily challenge', dailyTxt: 'One puzzle a day. Everyone plays the same one.',
  score: 'Score', coins: 'Coins', streak: 'Day streak', name: 'Display name', nameHint: 'Between 3 and 16 characters.', nameErr: 'This name is already taken.', search: 'Search games',
  emptyT: 'No favourites yet', emptyP: 'Tap the star on a game and it will appear here.', loading: 'Loading', saved: 'Saved. Your changes are live.',
  buyT: 'Buy this avatar?', buyP: 'It will cost 90 coins. You can change it any time.', sound: 'Sounds', motion: 'Reduce motion',
  live: 'Live', logic: 'Logic', visual: 'Visual', pattern: 'Pattern', spatial: 'Spatial', versus: 'Versus', memory: 'Memory', openModal: 'Replay modal', openSheet: 'Open menu',
  all: 'All', today: 'Today', allTime: 'All-time', mobile: 'Mobile', tablet: 'Tablet', desktop: 'Desktop',
  featured: 'Featured games', categories: 'Categories', seeAll: 'See all', collection: 'Collection', avatars: 'Avatars', frames: 'Frames',
  nGames: 'games', nGame: 'game', nAvatars: 'avatars', nFrames: 'frames', ownedOf: 'owned',
  common: 'Common', rare: 'Rare', epic: 'Epic', legendary: 'Legendary',
  rewardT: 'Reward unlocked', collect: 'Collect', isNew: 'New', locked: 'Locked', unlocked: 'Unlocked',
  a1: 'First win', a1d: 'Win your first game.', a2: '7-day streak', a2d: 'Play 7 days in a row.', a3: 'Perfect round', a3d: 'Finish a round with no mistakes.', a4: 'Top 10', a4d: 'Reach the top 10 of a game.',
  you: 'You', time: 'Time', lives: 'Lives', pause: 'Pause', accuracy: 'Accuracy', reward: 'Reward',
  wellPlayed: 'Well played', newBest: 'New best!', timeUp: 'Time is up', playAgain: 'Play again', backGames: 'Back to games', shareScore: 'Share score',
  evening: 'Good evening', stateSample: 'Sample', replay: 'Replay', board: 'Game board (unchanged)',
  lastAction: 'Last tap', none: 'none yet', poor: 'Not enough coins', opened: 'Opened',
} as const
type Strings = { [K in keyof typeof EN]: string }

const AR: Strings = {
  title: 'نظام تصميم CORTEX', sub: 'معاينة المرحلة 1.1. مظهر داكن فقط. فكّر. حُلّ. نافس.',
  home: 'الرئيسية', games: 'الألعاب', store: 'المتجر', profile: 'ملفي', more: 'المزيد', compete: 'المنافسة', ranking: 'الترتيب', settings: 'الإعدادات',
  play: 'العب الآن', best: 'الأفضل', buy: 'اشترِ', owned: 'مملوك', equipped: 'مُفعّل', equip: 'استخدم', cancel: 'إلغاء', confirm: 'تأكيد', save: 'حفظ', delete: 'حذف',
  tagline: 'فكّر. حُلّ. نافس.', sample: 'تفكير أذكى كل يوم.', daily: 'تحدّي اليوم', dailyTxt: 'لغز واحد كل يوم، ويلعبه الجميع.',
  score: 'النقاط', coins: 'العملات', streak: 'أيام متتالية', name: 'الاسم المعروض', nameHint: 'من 3 إلى 16 حرفًا.', nameErr: 'هذا الاسم مستخدم بالفعل.', search: 'ابحث عن لعبة',
  emptyT: 'لا توجد ألعاب مفضلة بعد', emptyP: 'اضغط على النجمة في أي لعبة لتظهر هنا.', loading: 'جارٍ التحميل', saved: 'تم الحفظ. تغييراتك فعّالة الآن.',
  buyT: 'شراء هذه الأيقونة؟', buyP: 'ستكلّف 90 عملة، ويمكنك تغييرها في أي وقت.', sound: 'الأصوات', motion: 'تقليل الحركة',
  live: 'مباشر', logic: 'منطق', visual: 'بصري', pattern: 'أنماط', spatial: 'فراغي', versus: 'مواجهة', memory: 'ذاكرة', openModal: 'أعد عرض النافذة', openSheet: 'افتح القائمة',
  all: 'الكل', today: 'اليوم', allTime: 'كل الأوقات', mobile: 'الهاتف', tablet: 'اللوحي', desktop: 'سطح المكتب',
  featured: 'ألعاب مميزة', categories: 'التصنيفات', seeAll: 'عرض الكل', collection: 'مجموعة', avatars: 'الصور الرمزية', frames: 'الإطارات',
  nGames: 'ألعاب', nGame: 'لعبة', nAvatars: 'أيقونة', nFrames: 'إطارًا', ownedOf: 'مملوكة',
  common: 'شائع', rare: 'نادر', epic: 'ملحمي', legendary: 'أسطوري',
  rewardT: 'تم فتح مكافأة', collect: 'استلم', isNew: 'جديد', locked: 'مقفل', unlocked: 'تم الفتح',
  a1: 'أول فوز', a1d: 'اربح أول لعبة لك.', a2: 'سلسلة 7 أيام', a2d: 'العب 7 أيام متتالية.', a3: 'جولة مثالية', a3d: 'أنهِ جولة دون أي خطأ.', a4: 'ضمن أفضل 10', a4d: 'بلغ قائمة أفضل 10 في لعبة.',
  you: 'أنت', time: 'الوقت', lives: 'المحاولات', pause: 'إيقاف مؤقت', accuracy: 'الدقة', reward: 'المكافأة',
  wellPlayed: 'أحسنت', newBest: 'رقم قياسي جديد!', timeUp: 'انتهى الوقت', playAgain: 'العب مجددًا', backGames: 'العودة إلى الألعاب', shareScore: 'شارك نتيجتك',
  evening: 'مساء الخير', stateSample: 'نموذج', replay: 'أعد العرض', board: 'لوحة اللعبة (دون تغيير)',
  lastAction: 'آخر ضغطة', none: 'لا شيء بعد', poor: 'عملات غير كافية', opened: 'فُتحت',
}
export const T: Record<Lang, Strings> = { EN, AR }
export type Tx = Strings

/* ---------- games (real ids, names and categories from the app) ---------- */
export type CatId = 'logic' | 'visual' | 'pattern' | 'memory' | 'spatial' | 'versus'
export const GAMES: { id: string; name: string; cat: CatId; best: number; live?: boolean }[] = [
  { id: 'cube-net', name: 'Cube Fold', cat: 'spatial', best: 1240 },
  { id: 'drop-four', name: 'Drop Four', cat: 'versus', best: 15, live: true },
  { id: 'connect', name: 'Connect Logic', cat: 'logic', best: 860 },
  { id: 'memory-flash', name: 'Memory Flash', cat: 'memory', best: 540 },
  { id: 'odd-one-out', name: 'Odd One Out', cat: 'visual', best: 1180 },
  { id: 'pattern-master', name: 'Pattern Master', cat: 'pattern', best: 920 },
]
export const CATS: { id: CatId; game: string; n: number }[] = [
  { id: 'logic', game: 'connect', n: 5 }, { id: 'visual', game: 'odd-one-out', n: 1 }, { id: 'pattern', game: 'pattern-master', n: 1 },
  { id: 'memory', game: 'memory-flash', n: 1 }, { id: 'spatial', game: 'cube-net', n: 1 }, { id: 'versus', game: 'drop-four', n: 3 },
]

/* ---------- store collections (real files and names) ---------- */
export type StoreState = 'buy' | 'owned' | 'equipped'
export type StoreItem = { id: string; name: string; src: string; price: number; state: StoreState; hole?: number }
const ZODIAC_FILES = ['aries', 'taurus', 'gemini', 'cancer', 'leo', 'virgo', 'libra', 'scorpio', 'sagittarius', 'aquarius', 'pisces', 'capricorn']
const ZODIAC_EN = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces']
const ZODIAC_AR = ['الحمل', 'الثور', 'الجوزاء', 'السرطان', 'الأسد', 'العذراء', 'الميزان', 'العقرب', 'القوس', 'الجدي', 'الدلو', 'الحوت']
const GOD_FILES = ['khnum', 'anubis', 'thoth', 'bastet', 'horus', 'set', 'ra', 'osiris', 'isis', 'tefnut', 'bes', 'ptah']
const GOD_EN = ['Khnum', 'Anubis', 'Thoth', 'Bastet', 'Horus', 'Seth', 'Ra', 'Osiris', 'Isis', 'Tefnut', 'Bes', 'Ptah']
const GOD_AR = ['خنوم', 'أنوبيس', 'تحوت', 'باستت', 'حورس', 'ست', 'رع', 'أوزيريس', 'إيزيس', 'تفنوت', 'بس', 'بتاح']
const FRAME_FILES: [string, number][] = [['etheric', .47], ['emotional', .49], ['mental', .45], ['astral', .32], ['etheric-template', .45], ['celestial', .42], ['ketheric', .39], ['golden', .47], ['rainbow', .47], ['white', .44], ['indigo', .46], ['pranic', .44]]
const FRAME_EN = ['Etheric', 'Emotional', 'Mental', 'Astral', 'Etheric Template', 'Celestial', 'Ketheric', 'Golden', 'Rainbow', 'White', 'Indigo', 'Pranic']
const FRAME_AR = ['الأثيرية', 'العاطفية', 'العقلية', 'النجمية', 'الأثيرية القالبية', 'السماوية', 'الكيتيرية', 'الذهبية', 'قوس قزح', 'البيضاء', 'النيلية', 'البرانية']

// Sample ownership only: which items show as Owned or Equipped in the demo.
const OWN = (i: number, equipped: number, owned: number[]): StoreState => (i === equipped ? 'equipped' : owned.includes(i) ? 'owned' : 'buy')
export const mythos = (base: string, lang: Lang): StoreItem[] => ZODIAC_FILES.map((f, i) => ({ id: 'z-' + f, name: (lang === 'AR' ? ZODIAC_AR : ZODIAC_EN)[i], src: `${base}avatars/${f}.webp`, price: 60, state: OWN(i, 2, [4, 6]) }))
export const pantheon = (base: string, lang: Lang): StoreItem[] => GOD_FILES.map((f, i) => ({ id: 'e-' + f, name: (lang === 'AR' ? GOD_AR : GOD_EN)[i], src: `${base}avatars/gods/${f}.webp?v=2`, price: 90, state: OWN(i, -1, [1, 7]) }))
export const frames = (base: string, lang: Lang): StoreItem[] => FRAME_FILES.map(([f, hole], i) => ({ id: 'f-' + f, name: (lang === 'AR' ? FRAME_AR : FRAME_EN)[i], src: `${base}frames/${f}.webp?v=2`, price: 120, hole, state: OWN(i, 7, [0, 8]) }))

/* ---------- ranking sample rows (invented players) ---------- */
export const RANKING: { pos: number; name: string; score: number; delta: number; avatar: string; frame?: number; me?: boolean }[] = [
  { pos: 1, name: 'Nadir_K', score: 48210, delta: 0, avatar: 'avatars/leo.webp', frame: 7 },
  { pos: 2, name: 'Selene', score: 46980, delta: 2, avatar: 'avatars/gemini.webp' },
  { pos: 3, name: 'Orion77', score: 45120, delta: -1, avatar: 'avatars/gods/horus.webp?v=2' },
  { pos: 4, name: 'Mira', score: 41850, delta: 1, avatar: 'avatars/libra.webp' },
  { pos: 5, name: 'Taj', score: 40220, delta: 0, avatar: 'avatars/gods/anubis.webp?v=2' },
  { pos: 12, name: 'Player5446', score: 31640, delta: 3, avatar: 'avatars/aries.webp', frame: 1, me: true },
]
export { FRAME_FILES }
