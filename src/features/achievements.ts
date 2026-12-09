// Achievement frames: free glowing rings that unlock with progress (they can't be bought).
// The same rules are checked on the server in choose_item (supabase/harden.sql), so they can't be faked.

export type Stats = { played: number; xp: number; best: Record<string, number>; owned: string[]; days: number }
type Text = Record<'EN' | 'FR' | 'ES' | 'AR', string>

export type Achievement = { id: string; colors: string[]; name: Text; req: Text; done: (s: Stats) => boolean }

export const GAME_IDS = ['connect', 'odd-one-out', 'pattern-master', 'memory-flash', 'matchstick']

export const ACHIEVEMENTS: Achievement[] = [
  { id: 'a-first', colors: ['#b8733a', '#f3c08a', '#8a4f22'], done: s => s.played >= 1,
    name: { EN: 'First step', FR: 'Premier pas', ES: 'Primer paso', AR: 'الخطوة الأولى' },
    req: { EN: 'Finish 1 game', FR: 'Terminez 1 partie', ES: 'Termina 1 partida', AR: 'أنهِ لعبة واحدة' } },
  { id: 'a-regular', colors: ['#aab4c8', '#ffffff', '#7d879c'], done: s => s.played >= 25,
    name: { EN: 'Regular', FR: 'Habitué', ES: 'Habitual', AR: 'لاعب منتظم' },
    req: { EN: 'Finish 25 games', FR: 'Terminez 25 parties', ES: 'Termina 25 partidas', AR: 'أنهِ 25 لعبة' } },
  { id: 'a-veteran', colors: ['#f5b94c', '#fff1c1', '#b9781a'], done: s => s.played >= 100,
    name: { EN: 'Veteran', FR: 'Vétéran', ES: 'Veterano', AR: 'المحارب القديم' },
    req: { EN: 'Finish 100 games', FR: 'Terminez 100 parties', ES: 'Termina 100 partidas', AR: 'أنهِ 100 لعبة' } },
  { id: 'a-allround', colors: ['#35d6e8', '#a78bfa', '#f472b6'], done: s => GAME_IDS.every(g => (s.best[g] ?? 0) > 0),
    name: { EN: 'All-rounder', FR: 'Polyvalent', ES: 'Todoterreno', AR: 'متعدد المواهب' },
    req: { EN: 'Score in all 5 games', FR: 'Marquez dans les 5 jeux', ES: 'Puntúa en los 5 juegos', AR: 'سجّل نقاطاً في الألعاب الخمس' } },
  { id: 'a-week', colors: ['#fb923c', '#fde68a', '#e11d48'], done: s => s.days >= 7,
    name: { EN: 'On fire', FR: 'En feu', ES: 'En racha', AR: 'المشتعل' },
    req: { EN: 'Play on 7 different days', FR: 'Jouez 7 jours différents', ES: 'Juega 7 días distintos', AR: 'العب في 7 أيام مختلفة' } },
  { id: 'a-brain', colors: ['#22d3ee', '#e0fbff', '#2563eb'], done: s => s.xp >= 5000,
    name: { EN: 'Big brain', FR: 'Grand cerveau', ES: 'Gran cerebro', AR: 'العقل الكبير' },
    req: { EN: 'Reach 5,000 brain score', FR: 'Atteignez 5 000 de score cérébral', ES: 'Alcanza 5.000 de puntuación mental', AR: 'اجمع 5000 من نقاط الذكاء' } },
  { id: 'a-collector', colors: ['#8b5cf6', '#f5d0fe', '#f5b94c'], done: s => s.owned.length >= 10,
    name: { EN: 'Collector', FR: 'Collectionneur', ES: 'Coleccionista', AR: 'الجامع' },
    req: { EN: 'Own 10 store items', FR: 'Possédez 10 articles', ES: 'Ten 10 artículos', AR: 'امتلك 10 عناصر من المتجر' } },
]

export const achievementOf = (id?: string) => ACHIEVEMENTS.find(a => a.id === id)
