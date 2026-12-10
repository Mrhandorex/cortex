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
  { easy: true, t: { // egg boxes
    en: { q: 'A box holds 6 eggs. How many boxes do you need for 42 eggs?', o: ['7', '6', '8', '36'] },
    fr: { q: 'Une boîte contient 6 œufs. Combien de boîtes faut-il pour 42 œufs ?', o: ['7', '6', '8', '36'] },
    es: { q: 'Una caja contiene 6 huevos. ¿Cuántas cajas se necesitan para 42 huevos?', o: ['7', '6', '8', '36'] },
    ar: { q: 'تتسع العلبة لـ 6 بيضات. كم علبة نحتاج لـ 42 بيضة؟', o: ['7', '6', '8', '36'] } } },
  { easy: true, t: { // stickers
    en: { q: 'Sara has 24 stickers and gives a third of them to her brother. How many stickers does she keep?', o: ['16', '8', '12', '18'] },
    fr: { q: 'Sara a 24 autocollants et en donne un tiers à son frère. Combien d’autocollants garde-t-elle ?', o: ['16', '8', '12', '18'] },
    es: { q: 'Sara tiene 24 pegatinas y le da un tercio a su hermano. ¿Cuántas pegatinas se queda?', o: ['16', '8', '12', '18'] },
    ar: { q: 'لدى سارة 24 ملصقًا، أعطت ثلثها لأخيها. كم ملصقًا بقي معها؟', o: ['16', '8', '12', '18'] } } },
  { easy: true, t: { // train
    en: { q: 'A train leaves at 9:15 and the trip takes 2 hours 50 minutes. When does it arrive?', o: ['12:05', '11:55', '12:15', '12:25'] },
    fr: { q: 'Un train part à 9 h 15 et le trajet dure 2 h 50. À quelle heure arrive-t-il ?', o: ['12:05', '11:55', '12:15', '12:25'] },
    es: { q: 'Un tren sale a las 9:15 y el viaje dura 2 horas 50 minutos. ¿A qué hora llega?', o: ['12:05', '11:55', '12:15', '12:25'] },
    ar: { q: 'ينطلق قطار عند 9:15 وتستغرق الرحلة ساعتين و50 دقيقة. متى يصل؟', o: ['12:05', '11:55', '12:15', '12:25'] } } },
  { easy: true, t: { // ages in 5 years
    en: { q: 'Tom is 3 years older than Ali. Ali is 9. How old will Tom be in 5 years?', o: ['17', '12', '14', '15'] },
    fr: { q: 'Tom a 3 ans de plus qu’Ali. Ali a 9 ans. Quel âge aura Tom dans 5 ans ?', o: ['17', '12', '14', '15'] },
    es: { q: 'Tom tiene 3 años más que Ali. Ali tiene 9. ¿Cuántos años tendrá Tom dentro de 5 años?', o: ['17', '12', '14', '15'] },
    ar: { q: 'يوسف أكبر من علي بـ 3 سنوات. وعمر علي 9 سنوات. كم سيكون عمر يوسف بعد 5 سنوات؟', o: ['17', '12', '14', '15'] } } },
  { easy: true, t: { // two days before
    en: { q: 'Which day comes two days before Thursday?', o: ['Tuesday', 'Wednesday', 'Monday', 'Friday'] },
    fr: { q: 'Quel jour vient deux jours avant jeudi ?', o: ['Mardi', 'Mercredi', 'Lundi', 'Vendredi'] },
    es: { q: '¿Qué día es dos días antes del jueves?', o: ['Martes', 'Miércoles', 'Lunes', 'Viernes'] },
    ar: { q: 'أي يوم يأتي قبل الخميس بيومين؟', o: ['الثلاثاء', 'الأربعاء', 'الاثنين', 'الجمعة'] } } },
  { easy: true, t: { // pencils
    en: { q: 'If 3 pencils cost 9, how much do 7 pencils cost?', o: ['21', '27', '24', '63'] },
    fr: { q: 'Si 3 crayons coûtent 9, combien coûtent 7 crayons ?', o: ['21', '27', '24', '63'] },
    es: { q: 'Si 3 lápices cuestan 9, ¿cuánto cuestan 7 lápices?', o: ['21', '27', '24', '63'] },
    ar: { q: 'إذا كان ثمن 3 أقلام 9، فكم ثمن 7 أقلام؟', o: ['21', '27', '24', '63'] } } },
  { easy: true, t: { // perimeter
    en: { q: 'A rectangle is 8 cm long and 5 cm wide. What is its perimeter?', o: ['26 cm', '40 cm', '13 cm', '21 cm'] },
    fr: { q: 'Un rectangle mesure 8 cm de long et 5 cm de large. Quel est son périmètre ?', o: ['26 cm', '40 cm', '13 cm', '21 cm'] },
    es: { q: 'Un rectángulo mide 8 cm de largo y 5 cm de ancho. ¿Cuál es su perímetro?', o: ['26 cm', '40 cm', '13 cm', '21 cm'] },
    ar: { q: 'مستطيل طوله 8 سم وعرضه 5 سم. ما محيطه؟', o: ['26 سم', '40 سم', '13 سم', '21 سم'] } } },
  { easy: true, t: { // double and add
    en: { q: 'A number is doubled, then 6 is added, and the result is 20. What was the number?', o: ['7', '10', '13', '5'] },
    fr: { q: 'On double un nombre, puis on ajoute 6, et on obtient 20. Quel était ce nombre ?', o: ['7', '10', '13', '5'] },
    es: { q: 'Se duplica un número, luego se suma 6 y el resultado es 20. ¿Cuál era el número?', o: ['7', '10', '13', '5'] },
    ar: { q: 'ضاعفنا عددًا ثم أضفنا إليه 6 فكان الناتج 20. ما هو العدد؟', o: ['7', '10', '13', '5'] } } },
  { easy: true, t: { // bus seats
    en: { q: 'A bus has 40 seats and three quarters of them are taken. How many seats are free?', o: ['10', '30', '15', '20'] },
    fr: { q: 'Un bus a 40 places et les trois quarts sont occupées. Combien de places sont libres ?', o: ['10', '30', '15', '20'] },
    es: { q: 'Un autobús tiene 40 asientos y las tres cuartas partes están ocupadas. ¿Cuántos asientos están libres?', o: ['10', '30', '15', '20'] },
    ar: { q: 'في حافلة 40 مقعدًا، ثلاثة أرباعها مشغولة. كم مقعدًا شاغرًا؟', o: ['10', '30', '15', '20'] } } },
  { easy: true, t: { // race order
    en: { q: 'In a race, Ali finishes before Bilal and Chadi finishes after Bilal. Dina finishes before Ali. Who finishes last?', o: ['Chadi', 'Bilal', 'Ali', 'Dina'] },
    fr: { q: 'Dans une course, Ali arrive avant Bilal et Chadi arrive après Bilal. Dina arrive avant Ali. Qui arrive dernier ?', o: ['Chadi', 'Bilal', 'Ali', 'Dina'] },
    es: { q: 'En una carrera, Ali llega antes que Bilal y Chadi llega después de Bilal. Dina llega antes que Ali. ¿Quién llega último?', o: ['Chadi', 'Bilal', 'Ali', 'Dina'] },
    ar: { q: 'في سباق، وصل علي قبل بلال، ووصل شادي بعد بلال، ووصلت دينا قبل علي. من وصل أخيرًا؟', o: ['شادي', 'بلال', 'علي', 'دينا'] } } },
  { easy: false, t: { // two discounts
    en: { q: 'A shirt costs 80. It is discounted by 25%, then the new price is discounted by another 10%. What is the final price?', o: ['54', '52', '56', '48'] },
    fr: { q: 'Une chemise coûte 80. Elle est réduite de 25 %, puis le nouveau prix est réduit de 10 %. Quel est le prix final ?', o: ['54', '52', '56', '48'] },
    es: { q: 'Una camisa cuesta 80. Se rebaja un 25 % y luego el nuevo precio se rebaja otro 10 %. ¿Cuál es el precio final?', o: ['54', '52', '56', '48'] },
    ar: { q: 'ثمن قميص 80. خُفّض ثمنه بنسبة 25%، ثم خُفّض الثمن الجديد بنسبة 10% أخرى. ما الثمن النهائي؟', o: ['54', '52', '56', '48'] } } },
  { easy: false, t: { // cars meeting
    en: { q: 'Two cars start 300 km apart and drive towards each other at 60 km/h and 90 km/h. After how many hours do they meet?', o: ['2', '3', '4', '5'] },
    fr: { q: 'Deux voitures partent à 300 km l’une de l’autre et roulent l’une vers l’autre à 60 km/h et 90 km/h. Au bout de combien d’heures se croisent-elles ?', o: ['2', '3', '4', '5'] },
    es: { q: 'Dos coches parten separados 300 km y avanzan el uno hacia el otro a 60 km/h y 90 km/h. ¿Cuántas horas tardan en encontrarse?', o: ['2', '3', '4', '5'] },
    ar: { q: 'تنطلق سيارتان وبينهما 300 كم، كل منهما نحو الأخرى بسرعة 60 كم/س و90 كم/س. بعد كم ساعة تلتقيان؟', o: ['2', '3', '4', '5'] } } },
  { easy: false, t: { // average
    en: { q: 'The average of 4 numbers is 15. Three of them are 10, 12 and 18. What is the fourth number?', o: ['20', '15', '18', '22'] },
    fr: { q: 'La moyenne de 4 nombres est 15. Trois d’entre eux sont 10, 12 et 18. Quel est le quatrième ?', o: ['20', '15', '18', '22'] },
    es: { q: 'El promedio de 4 números es 15. Tres de ellos son 10, 12 y 18. ¿Cuál es el cuarto número?', o: ['20', '15', '18', '22'] },
    ar: { q: 'متوسط 4 أعداد هو 15. ثلاثة منها 10 و12 و18. ما العدد الرابع؟', o: ['20', '15', '18', '22'] } } },
  { easy: false, t: { // two taps
    en: { q: 'One tap fills a tank in 6 hours and another tap fills it in 3 hours. How many hours do both taps need together?', o: ['2', '4.5', '3', '9'] },
    fr: { q: 'Un robinet remplit un réservoir en 6 heures et un autre en 3 heures. Combien d’heures faut-il aux deux ensemble ?', o: ['2', '4,5', '3', '9'] },
    es: { q: 'Un grifo llena un depósito en 6 horas y otro en 3 horas. ¿Cuántas horas necesitan los dos juntos?', o: ['2', '4,5', '3', '9'] },
    ar: { q: 'صنبور يملأ خزانًا في 6 ساعات وآخر يملؤه في 3 ساعات. كم ساعة يحتاجان معًا؟', o: ['2', '4.5', '3', '9'] } } },
  { easy: false, t: { // two-digit numbers
    en: { q: 'How many different 2-digit numbers can you make with the digits 1, 2 and 3 if no digit can repeat?', o: ['6', '9', '3', '12'] },
    fr: { q: 'Combien de nombres à 2 chiffres différents peut-on former avec les chiffres 1, 2 et 3 sans répéter de chiffre ?', o: ['6', '9', '3', '12'] },
    es: { q: '¿Cuántos números distintos de 2 cifras se pueden formar con los dígitos 1, 2 y 3 sin repetir ninguno?', o: ['6', '9', '3', '12'] },
    ar: { q: 'كم عددًا مختلفًا من منزلتين يمكن تكوينه من الأرقام 1 و2 و3 دون تكرار أي رقم؟', o: ['6', '9', '3', '12'] } } },
  { easy: false, t: { // pets
    en: { q: 'Ali, Bilal and Chadi each own one pet: a cat, a dog or a bird. Ali owns neither the dog nor the bird. Chadi does not own the bird. Who owns the dog?', o: ['Chadi', 'Ali', 'Bilal', 'Cannot tell'] },
    fr: { q: 'Ali, Bilal et Chadi ont chacun un animal : un chat, un chien ou un oiseau. Ali n’a ni le chien ni l’oiseau. Chadi n’a pas l’oiseau. Qui a le chien ?', o: ['Chadi', 'Ali', 'Bilal', 'Impossible à dire'] },
    es: { q: 'Ali, Bilal y Chadi tienen cada uno una mascota: un gato, un perro o un pájaro. Ali no tiene ni el perro ni el pájaro. Chadi no tiene el pájaro. ¿Quién tiene el perro?', o: ['Chadi', 'Ali', 'Bilal', 'No se puede saber'] },
    ar: { q: 'لدى علي وبلال وشادي حيوان أليف لكل منهم: قطة أو كلب أو طائر. علي لا يملك الكلب ولا الطائر. وشادي لا يملك الطائر. من يملك الكلب؟', o: ['شادي', 'علي', 'بلال', 'لا يمكن معرفة ذلك'] } } },
  { easy: false, t: { // fast clock
    en: { q: 'A clock gains 2 minutes every hour. It is set correctly at 12:00. What time will it show when the real time is 18:00?', o: ['18:12', '18:02', '18:10', '18:20'] },
    fr: { q: 'Une horloge avance de 2 minutes par heure. Elle est réglée correctement à 12 h 00. Que marquera-t-elle quand il sera réellement 18 h 00 ?', o: ['18:12', '18:02', '18:10', '18:20'] },
    es: { q: 'Un reloj se adelanta 2 minutos cada hora. Se pone en hora a las 12:00. ¿Qué hora marcará cuando sean realmente las 18:00?', o: ['18:12', '18:02', '18:10', '18:20'] },
    ar: { q: 'ساعة تتقدم دقيقتين كل ساعة، وقد ضُبطت بدقة عند 12:00. ماذا ستُظهر حين يكون الوقت الحقيقي 18:00؟', o: ['18:12', '18:02', '18:10', '18:20'] } } },
]
