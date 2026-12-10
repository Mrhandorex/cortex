import type { Lang } from './shared'

// Word puzzles for Logic Quiz. In every item the FIRST option is the correct one (the game shuffles the options).
export type Verbal = { easy: boolean; t: Record<Lang, { q: string; o: [string, string, string, string] }> }

export const VERBAL: Verbal[] = [
  { easy: false, t: { // pen and notebook
    en: { q: 'A pen and a notebook cost 1.10 together. The notebook costs 1.00 more than the pen. How much does the pen cost?', o: ['0.05', '0.10', '0.15', '0.50'] },
    fr: { q: 'Un stylo et un cahier coûtent 1,10 ensemble. Le cahier coûte 1,00 de plus que le stylo. Combien coûte le stylo ?', o: ['0,05', '0,10', '0,15', '0,50'] },
    es: { q: 'Un bolígrafo y un cuaderno cuestan 1,10 juntos. El cuaderno cuesta 1,00 más que el bolígrafo. ¿Cuánto cuesta el bolígrafo?', o: ['0,05', '0,10', '0,15', '0,50'] },
    ar: { q: 'قلم ودفتر يكلفان معًا 1.10. والدفتر يكلف 1.00 أكثر من القلم. كم ثمن القلم؟', o: ['0.05', '0.10', '0.15', '0.50'] } } },
  { easy: false, t: { // machines
    en: { q: '5 machines make 5 toys in 5 minutes. How many minutes do 100 machines need to make 100 toys?', o: ['5', '20', '100', '1'] },
    fr: { q: '5 machines fabriquent 5 jouets en 5 minutes. Combien de minutes faut-il à 100 machines pour fabriquer 100 jouets ?', o: ['5', '20', '100', '1'] },
    es: { q: '5 máquinas fabrican 5 juguetes en 5 minutos. ¿Cuántos minutos necesitan 100 máquinas para fabricar 100 juguetes?', o: ['5', '20', '100', '1'] },
    ar: { q: '5 آلات تصنع 5 ألعاب في 5 دقائق. كم دقيقة تحتاج 100 آلة لصنع 100 لعبة؟', o: ['5', '20', '100', '1'] } } },
  { easy: false, t: { // algae
    en: { q: 'A patch of algae doubles in size every day and covers the whole lake on day 30. On which day did it cover half of the lake?', o: ['29', '15', '28', '25'] },
    fr: { q: 'Une tache d’algues double de taille chaque jour et couvre tout le lac au jour 30. Quel jour couvrait-elle la moitié du lac ?', o: ['29', '15', '28', '25'] },
    es: { q: 'Una mancha de algas duplica su tamaño cada día y cubre todo el lago el día 30. ¿Qué día cubría la mitad del lago?', o: ['29', '15', '28', '25'] },
    ar: { q: 'بقعة طحالب يتضاعف حجمها كل يوم وتغطي البحيرة كلها في اليوم 30. في أي يوم كانت تغطي نصف البحيرة؟', o: ['29', '15', '28', '25'] } } },
  { easy: true, t: { // race
    en: { q: 'You overtake the runner who is in second place. What is your position now?', o: ['Second', 'First', 'Third', 'It depends'] },
    fr: { q: 'Vous dépassez le coureur qui est deuxième. Quelle est maintenant votre position ?', o: ['Deuxième', 'Premier', 'Troisième', 'Cela dépend'] },
    es: { q: 'Adelantas al corredor que va en segundo lugar. ¿En qué posición estás ahora?', o: ['Segundo', 'Primero', 'Tercero', 'Depende'] },
    ar: { q: 'تتجاوز العدّاء الذي يحتل المركز الثاني. ما مركزك الآن؟', o: ['الثاني', 'الأول', 'الثالث', 'حسب الظروف'] } } },
  { easy: true, t: { // sheep
    en: { q: 'A farmer has 15 sheep. All but 8 run away. How many sheep are left?', o: ['8', '7', '15', '23'] },
    fr: { q: 'Un fermier a 15 moutons. Tous sauf 8 s’enfuient. Combien de moutons reste-t-il ?', o: ['8', '7', '15', '23'] },
    es: { q: 'Un granjero tiene 15 ovejas. Todas menos 8 se escapan. ¿Cuántas ovejas quedan?', o: ['8', '7', '15', '23'] },
    ar: { q: 'لدى مزارع 15 خروفًا. هربت كلها ما عدا 8. كم خروفًا بقي؟', o: ['8', '7', '15', '23'] } } },
  { easy: true, t: { // ordering
    en: { q: 'Sam is taller than Lee. Lee is taller than Max. Who is the shortest?', o: ['Max', 'Lee', 'Sam', 'Cannot tell'] },
    fr: { q: 'Sam est plus grand que Lee. Lee est plus grand que Max. Qui est le plus petit ?', o: ['Max', 'Lee', 'Sam', 'Impossible à dire'] },
    es: { q: 'Sam es más alto que Lee. Lee es más alto que Max. ¿Quién es el más bajo?', o: ['Max', 'Lee', 'Sam', 'No se puede saber'] },
    ar: { q: 'علي أطول من عمر. وعمر أطول من سامي. من هو الأقصر؟', o: ['سامي', 'عمر', 'علي', 'لا يمكن معرفة ذلك'] } } },
  { easy: true, t: { // syllogism 1
    en: { q: 'All birds have wings. A penguin is a bird. Does a penguin have wings?', o: ['Yes', 'No', 'Only some penguins', 'Cannot tell'] },
    fr: { q: 'Tous les oiseaux ont des ailes. Un manchot est un oiseau. Un manchot a-t-il des ailes ?', o: ['Oui', 'Non', 'Seulement certains manchots', 'Impossible à dire'] },
    es: { q: 'Todas las aves tienen alas. Un pingüino es un ave. ¿Tiene alas un pingüino?', o: ['Sí', 'No', 'Solo algunos pingüinos', 'No se puede saber'] },
    ar: { q: 'كل الطيور لها أجنحة. والبطريق طائر. هل للبطريق أجنحة؟', o: ['نعم', 'لا', 'بعض البطاريق فقط', 'لا يمكن معرفة ذلك'] } } },
  { easy: false, t: { // syllogism 2
    en: { q: 'All roses are flowers. Some flowers fade quickly. Which statement must be true?', o: ['Roses are flowers', 'All roses fade quickly', 'Some roses fade quickly', 'No rose fades quickly'] },
    fr: { q: 'Toutes les roses sont des fleurs. Certaines fleurs fanent vite. Quelle affirmation est forcément vraie ?', o: ['Les roses sont des fleurs', 'Toutes les roses fanent vite', 'Certaines roses fanent vite', 'Aucune rose ne fane vite'] },
    es: { q: 'Todas las rosas son flores. Algunas flores se marchitan rápido. ¿Qué afirmación es necesariamente verdadera?', o: ['Las rosas son flores', 'Todas las rosas se marchitan rápido', 'Algunas rosas se marchitan rápido', 'Ninguna rosa se marchita rápido'] },
    ar: { q: 'كل الورود أزهار. وبعض الأزهار تذبل بسرعة. أي عبارة صحيحة بالضرورة؟', o: ['الورود أزهار', 'كل الورود تذبل بسرعة', 'بعض الورود تذبل بسرعة', 'لا وردة تذبل بسرعة'] } } },
  { easy: false, t: { // ages
    en: { q: 'Omar is twice as old as Sara. Together they are 36 years old. How old is Sara?', o: ['12', '9', '18', '24'] },
    fr: { q: 'Omar a deux fois l’âge de Sara. À eux deux, ils ont 36 ans. Quel âge a Sara ?', o: ['12', '9', '18', '24'] },
    es: { q: 'Omar tiene el doble de edad que Sara. Juntos suman 36 años. ¿Cuántos años tiene Sara?', o: ['12', '9', '18', '24'] },
    ar: { q: 'عمر عمر ضعف عمر سارة. ومجموع عمريهما 36 سنة. كم عمر سارة؟', o: ['12', '9', '18', '24'] } } },
  { easy: false, t: { // handshakes
    en: { q: '5 friends meet and each one shakes hands once with every other friend. How many handshakes are there?', o: ['10', '5', '15', '20'] },
    fr: { q: '5 amis se rencontrent et chacun serre la main une fois à chacun des autres. Combien y a-t-il de poignées de main ?', o: ['10', '5', '15', '20'] },
    es: { q: '5 amigos se reúnen y cada uno da la mano una vez a cada uno de los demás. ¿Cuántos apretones de manos hay?', o: ['10', '5', '15', '20'] },
    ar: { q: 'التقى 5 أصدقاء وصافح كل واحد منهم كل صديق آخر مرة واحدة. كم عدد المصافحات؟', o: ['10', '5', '15', '20'] } } },
  { easy: false, t: { // clock angle
    en: { q: 'What is the angle between the hands of a clock at 3:00?', o: ['90°', '60°', '120°', '180°'] },
    fr: { q: 'Quel est l’angle entre les aiguilles d’une horloge à 3 h 00 ?', o: ['90°', '60°', '120°', '180°'] },
    es: { q: '¿Qué ángulo forman las agujas de un reloj a las 3:00?', o: ['90°', '60°', '120°', '180°'] },
    ar: { q: 'ما الزاوية بين عقربي الساعة عند الثالثة تمامًا؟', o: ['90°', '60°', '120°', '180°'] } } },
  { easy: true, t: { // months
    en: { q: 'How many months of the year have at least 28 days?', o: ['12', '1', '6', '11'] },
    fr: { q: 'Combien de mois de l’année ont au moins 28 jours ?', o: ['12', '1', '6', '11'] },
    es: { q: '¿Cuántos meses del año tienen al menos 28 días?', o: ['12', '1', '6', '11'] },
    ar: { q: 'كم شهرًا في السنة فيه 28 يومًا على الأقل؟', o: ['12', '1', '6', '11'] } } },
  { easy: true, t: { // days
    en: { q: 'If yesterday was Friday, what day will it be in two days?', o: ['Monday', 'Sunday', 'Tuesday', 'Saturday'] },
    fr: { q: 'Si hier c’était vendredi, quel jour serons-nous dans deux jours ?', o: ['Lundi', 'Dimanche', 'Mardi', 'Samedi'] },
    es: { q: 'Si ayer fue viernes, ¿qué día será dentro de dos días?', o: ['Lunes', 'Domingo', 'Martes', 'Sábado'] },
    ar: { q: 'إذا كان أمس الجمعة، فأي يوم سيكون بعد يومين؟', o: ['الاثنين', 'الأحد', 'الثلاثاء', 'السبت'] } } },
  { easy: true, t: { // feathers
    en: { q: 'Which is heavier: 1 kg of feathers or 1 kg of iron?', o: ['They weigh the same', 'The iron', 'The feathers', 'Cannot tell'] },
    fr: { q: 'Qu’est-ce qui est plus lourd : 1 kg de plumes ou 1 kg de fer ?', o: ['Ils pèsent pareil', 'Le fer', 'Les plumes', 'Impossible à dire'] },
    es: { q: '¿Qué pesa más: 1 kg de plumas o 1 kg de hierro?', o: ['Pesan lo mismo', 'El hierro', 'Las plumas', 'No se puede saber'] },
    ar: { q: 'أيهما أثقل: كيلوغرام من الريش أم كيلوغرام من الحديد؟', o: ['وزنهما متساوٍ', 'الحديد', 'الريش', 'لا يمكن معرفة ذلك'] } } },
  { easy: false, t: { // snail
    en: { q: 'A snail climbs 3 m up a 10 m well each day and slides back 2 m each night. On which day does it reach the top?', o: ['Day 8', 'Day 7', 'Day 10', 'Day 12'] },
    fr: { q: 'Un escargot monte de 3 m dans un puits de 10 m chaque jour et redescend de 2 m chaque nuit. Quel jour atteint-il le sommet ?', o: ['Jour 8', 'Jour 7', 'Jour 10', 'Jour 12'] },
    es: { q: 'Un caracol sube 3 m en un pozo de 10 m cada día y resbala 2 m cada noche. ¿Qué día llega a la cima?', o: ['Día 8', 'Día 7', 'Día 10', 'Día 12'] },
    ar: { q: 'حلزون يتسلق 3 أمتار كل يوم في بئر عمقه 10 أمتار، وينزلق 2 متر كل ليلة. في أي يوم يصل إلى القمة؟', o: ['اليوم 8', 'اليوم 7', 'اليوم 10', 'اليوم 12'] } } },
]
