import '../pages/account.css'

// Privacy policy and terms of use, in the four languages of the site.
// Opened from the footer, the sign-in box, or a direct link: /#privacy and /#terms.

export const CONTACT_EMAIL = '' // the address players write to for questions and data deletion
export const LEGAL_UPDATED = '2026-12-09'

type Doc = { title: string; intro: string; sections: [string, string][] }
type Lang = 'EN' | 'FR' | 'ES' | 'AR'

const mail = () => CONTACT_EMAIL || '—'

const PRIVACY: Record<Lang, () => Doc> = {
  EN: () => ({
    title: 'Privacy policy',
    intro: 'CORTEX is a free brain-training website. We collect as little as possible and never sell your data.',
    sections: [
      ['What we collect', 'Without an account: nothing leaves your device; your progress is kept in your browser. With an account: your email address (only to send you sign-in links), an automatic player name (for example "Player4821"), your game results (scores, coins, brain score, days played) and the store items you own. If you upload a profile photo, we keep a small square copy of it. You can also add optional details in Settings (name, phone number, date of birth, region) and an optional password (kept encrypted by our sign-in provider). Without an account, those details stay on your device.'],
      ['How we use it', 'To sign you in, save your progress, show the daily ranking (only your player name and score are shown, never your email) and run the store. No ads, no tracking, no profiling.'],
      ['Your profile photo', 'It is stored so it can be shown on your profile. It is not listed anywhere, but anyone who has its exact link can open it. Do not upload a photo you would not want others to see.'],
      ['Who handles the data', 'Supabase (database, sign-in and photo storage), Vercel (website hosting), Google Fonts (text fonts) and our email provider (sign-in emails). They process data only to provide these services.'],
      ['How long we keep it', 'As long as your account exists. You can delete your account yourself in Settings, which erases your profile, results, details and photo. You can also ask us to do it, and we will within 30 days.'],
      ['Your rights', `You can ask to see, correct or delete your data at any time: ${mail()}.`],
      ['Children', 'CORTEX is suitable for all ages. Children under 13 should use an account only with a parent’s permission.'],
      ['Changes', 'If this policy changes, the new date is shown at the top of this page.'],
    ],
  }),
  FR: () => ({
    title: 'Politique de confidentialité',
    intro: 'CORTEX est un site gratuit d’entraînement cérébral. Nous collectons le moins possible et ne vendons jamais vos données.',
    sections: [
      ['Ce que nous collectons', 'Sans compte : rien ne quitte votre appareil ; votre progression reste dans votre navigateur. Avec un compte : votre adresse e-mail (uniquement pour les liens de connexion), un nom de joueur automatique (par exemple « Player4821 »), vos résultats (scores, pièces, score cérébral, jours joués) et les articles achetés. Si vous importez une photo de profil, nous en gardons une petite copie carrée. Vous pouvez aussi renseigner des informations facultatives dans les Paramètres (nom, numéro de téléphone, date de naissance, région) et un mot de passe facultatif (conservé chiffré par notre prestataire de connexion). Sans compte, ces informations restent sur votre appareil.'],
      ['Utilisation', 'Vous connecter, sauvegarder votre progression, afficher le classement du jour (seuls votre nom de joueur et votre score apparaissent, jamais votre e-mail) et faire fonctionner la boutique. Pas de publicité, pas de pistage, pas de profilage.'],
      ['Votre photo de profil', 'Elle est stockée pour être affichée sur votre profil. Elle n’est listée nulle part, mais toute personne qui possède son lien exact peut l’ouvrir. N’importez pas une photo que vous ne voulez pas montrer.'],
      ['Prestataires', 'Supabase (base de données, connexion, stockage des photos), Vercel (hébergement), Google Fonts (polices) et notre service d’e-mail (liens de connexion). Ils traitent les données uniquement pour fournir ces services.'],
      ['Durée de conservation', 'Tant que votre compte existe. Vous pouvez supprimer votre compte vous-même dans les Paramètres : votre profil, vos résultats, vos informations et votre photo sont alors effacés. Vous pouvez aussi nous le demander, nous le ferons sous 30 jours.'],
      ['Vos droits', `Vous pouvez demander à consulter, corriger ou supprimer vos données à tout moment : ${mail()}.`],
      ['Enfants', 'CORTEX convient à tous les âges. Les enfants de moins de 13 ans ne doivent créer un compte qu’avec l’accord d’un parent.'],
      ['Modifications', 'En cas de changement, la nouvelle date est indiquée en haut de cette page.'],
    ],
  }),
  ES: () => ({
    title: 'Política de privacidad',
    intro: 'CORTEX es un sitio gratuito de entrenamiento mental. Recogemos lo mínimo posible y nunca vendemos tus datos.',
    sections: [
      ['Qué recogemos', 'Sin cuenta: nada sale de tu dispositivo; tu progreso se guarda en tu navegador. Con cuenta: tu correo (solo para enviarte enlaces de acceso), un nombre de jugador automático (por ejemplo «Player4821»), tus resultados (puntos, monedas, puntuación mental, días jugados) y los artículos de la tienda. Si subes una foto de perfil, guardamos una pequeña copia cuadrada. También puedes añadir datos opcionales en Ajustes (nombre, teléfono, fecha de nacimiento, región) y una contraseña opcional (guardada cifrada por nuestro proveedor de acceso). Sin cuenta, estos datos se quedan en tu dispositivo.'],
      ['Para qué lo usamos', 'Para iniciar tu sesión, guardar tu progreso, mostrar la clasificación diaria (solo se ven tu nombre de jugador y tu puntuación, nunca tu correo) y hacer funcionar la tienda. Sin anuncios, sin rastreo, sin perfiles.'],
      ['Tu foto de perfil', 'Se guarda para mostrarla en tu perfil. No aparece en ninguna lista, pero cualquiera que tenga su enlace exacto puede abrirla. No subas una foto que no quieras que otros vean.'],
      ['Quién trata los datos', 'Supabase (base de datos, acceso y fotos), Vercel (alojamiento), Google Fonts (tipografías) y nuestro servicio de correo (enlaces de acceso). Solo tratan los datos para prestar estos servicios.'],
      ['Cuánto tiempo', 'Mientras exista tu cuenta. Puedes eliminarla tú mismo en Ajustes, lo que borra tu perfil, resultados, datos y foto. También puedes pedírnoslo y lo haremos en un plazo de 30 días.'],
      ['Tus derechos', `Puedes pedir ver, corregir o borrar tus datos en cualquier momento: ${mail()}.`],
      ['Menores', 'CORTEX es apto para todas las edades. Los menores de 13 años deben usar una cuenta solo con permiso de sus padres.'],
      ['Cambios', 'Si esta política cambia, la nueva fecha aparece al principio de esta página.'],
    ],
  }),
  AR: () => ({
    title: 'سياسة الخصوصية',
    intro: 'CORTEX موقع مجاني لتمرين العقل. نجمع أقل قدر ممكن من البيانات، ولا نبيعها أبداً.',
    sections: [
      ['ما الذي نجمعه', 'بدون حساب: لا يخرج شيء من جهازك، ويُحفظ تقدّمك في متصفحك. مع حساب: بريدك الإلكتروني (فقط لإرسال روابط الدخول)، واسم لاعب تلقائي (مثل «Player4821»)، ونتائج ألعابك (النقاط والعملات ونقاط الذكاء وأيام اللعب)، وعناصر المتجر التي تملكها. إن رفعت صورة للملف الشخصي، نحتفظ بنسخة مربعة صغيرة منها. ويمكنك أيضاً إضافة معلومات اختيارية في الإعدادات (الاسم ورقم الهاتف وتاريخ الميلاد والمنطقة) وكلمة مرور اختيارية (يحفظها مزوّد الدخول مشفّرة). وبدون حساب تبقى هذه المعلومات على جهازك.'],
      ['كيف نستعملها', 'لتسجيل دخولك، وحفظ تقدّمك، وعرض ترتيب اليوم (يظهر فيه اسم اللاعب والنقاط فقط، ولا يظهر بريدك أبداً)، وتشغيل المتجر. لا إعلانات ولا تتبّع ولا تحليل لشخصيتك.'],
      ['صورة ملفك الشخصي', 'تُحفظ لتظهر في ملفك. لا تُعرض في أي قائمة، لكن من يملك رابطها الدقيق يستطيع فتحها. لا ترفع صورة لا تريد أن يراها غيرك.'],
      ['من يعالج البيانات', 'Supabase (قاعدة البيانات وتسجيل الدخول وتخزين الصور)، وVercel (استضافة الموقع)، وGoogle Fonts (الخطوط)، ومزوّد البريد (رسائل الدخول). يعالجون البيانات فقط لتقديم هذه الخدمات.'],
      ['مدة الاحتفاظ', 'ما دام حسابك موجوداً. يمكنك حذف حسابك بنفسك من الإعدادات فيُمحى ملفك ونتائجك ومعلوماتك وصورتك. ويمكنك أيضاً أن تطلب ذلك منا وننفذه خلال 30 يوماً.'],
      ['حقوقك', `يمكنك في أي وقت طلب الاطلاع على بياناتك أو تصحيحها أو حذفها: ${mail()}.`],
      ['الأطفال', 'CORTEX مناسب لكل الأعمار. على الأطفال دون 13 سنة ألا ينشئوا حساباً إلا بإذن أحد الوالدين.'],
      ['التغييرات', 'إن تغيّرت هذه السياسة، يظهر تاريخها الجديد في أعلى هذه الصفحة.'],
    ],
  }),
}

const TERMS: Record<Lang, () => Doc> = {
  EN: () => ({
    title: 'Terms of use',
    intro: 'By using CORTEX you accept these simple rules.',
    sections: [
      ['The service', 'CORTEX is free. Games, levels and the store may change or be improved at any time.'],
      ['Your account', 'One account per person. Keep access to your email: it is how you sign in.'],
      ['MIND Coins and items', 'MIND Coins are earned by playing. They have no money value, cannot be bought, sold or exchanged, and are only used for store items inside CORTEX.'],
      ['Fair play', 'No cheating, bots, scripts or changed scores. Results obtained this way may be removed and the account suspended.'],
      ['Your photo', 'Only upload a picture you have the right to use, and nothing offensive. We may remove a photo that breaks this rule.'],
      ['Our content', 'The games, artwork, icons and frames belong to CORTEX. You may share screenshots, but not copy them to reuse elsewhere.'],
      ['No guarantee', 'CORTEX is offered as it is, without guarantee that it will always be available or free of errors.'],
      ['Contact', `Questions about these terms: ${mail()}.`],
    ],
  }),
  FR: () => ({
    title: 'Conditions d’utilisation',
    intro: 'En utilisant CORTEX, vous acceptez ces règles simples.',
    sections: [
      ['Le service', 'CORTEX est gratuit. Les jeux, niveaux et la boutique peuvent évoluer à tout moment.'],
      ['Votre compte', 'Un compte par personne. Gardez l’accès à votre e-mail : c’est votre moyen de connexion.'],
      ['MIND Coins et articles', 'Les MIND Coins se gagnent en jouant. Ils n’ont aucune valeur monétaire, ne peuvent être ni achetés, ni vendus, ni échangés, et servent uniquement aux articles de la boutique CORTEX.'],
      ['Jeu loyal', 'Pas de triche, de robots, de scripts ni de scores modifiés. Les résultats obtenus ainsi peuvent être supprimés et le compte suspendu.'],
      ['Votre photo', 'N’importez qu’une image que vous avez le droit d’utiliser, et rien d’offensant. Nous pouvons retirer une photo qui ne respecte pas cette règle.'],
      ['Notre contenu', 'Les jeux, illustrations, icônes et cadres appartiennent à CORTEX. Vous pouvez partager des captures d’écran, mais pas les copier pour les réutiliser ailleurs.'],
      ['Aucune garantie', 'CORTEX est proposé tel quel, sans garantie de disponibilité permanente ni d’absence d’erreurs.'],
      ['Contact', `Questions sur ces conditions : ${mail()}.`],
    ],
  }),
  ES: () => ({
    title: 'Términos de uso',
    intro: 'Al usar CORTEX aceptas estas normas sencillas.',
    sections: [
      ['El servicio', 'CORTEX es gratuito. Los juegos, niveles y la tienda pueden cambiar o mejorar en cualquier momento.'],
      ['Tu cuenta', 'Una cuenta por persona. Conserva el acceso a tu correo: es tu forma de iniciar sesión.'],
      ['MIND Coins y artículos', 'Las MIND Coins se ganan jugando. No tienen valor monetario, no se pueden comprar, vender ni intercambiar, y solo sirven para artículos de la tienda de CORTEX.'],
      ['Juego limpio', 'Nada de trampas, bots, scripts ni puntuaciones modificadas. Los resultados obtenidos así pueden eliminarse y la cuenta suspenderse.'],
      ['Tu foto', 'Sube solo una imagen que tengas derecho a usar y nada ofensivo. Podemos retirar una foto que no cumpla esta norma.'],
      ['Nuestro contenido', 'Los juegos, ilustraciones, iconos y marcos pertenecen a CORTEX. Puedes compartir capturas, pero no copiarlas para reutilizarlas en otro sitio.'],
      ['Sin garantía', 'CORTEX se ofrece tal cual, sin garantía de estar siempre disponible ni libre de errores.'],
      ['Contacto', `Preguntas sobre estos términos: ${mail()}.`],
    ],
  }),
  AR: () => ({
    title: 'شروط الاستخدام',
    intro: 'باستعمالك CORTEX فإنك توافق على هذه القواعد البسيطة.',
    sections: [
      ['الخدمة', 'CORTEX مجاني. قد تتغيّر الألعاب والمستويات والمتجر أو تتحسّن في أي وقت.'],
      ['حسابك', 'حساب واحد لكل شخص. حافظ على إمكانية الدخول إلى بريدك، فهو وسيلة تسجيل دخولك.'],
      ['عملات مايند والعناصر', 'تُكسب عملات مايند باللعب. ليست لها قيمة مالية، ولا يمكن شراؤها أو بيعها أو تبادلها، وتُستعمل فقط لعناصر المتجر داخل CORTEX.'],
      ['اللعب النزيه', 'ممنوع الغش والبرامج الآلية والسكريبتات وتعديل النقاط. النتائج التي تُحقّق بهذه الطرق قد تُحذف، وقد يُعلّق الحساب.'],
      ['صورتك', 'لا ترفع إلا صورة يحق لك استعمالها، ولا شيء مسيئاً. يمكننا حذف أي صورة تخالف هذه القاعدة.'],
      ['محتوانا', 'الألعاب والرسومات والأيقونات والإطارات ملك لـ CORTEX. يمكنك مشاركة لقطات الشاشة، لكن لا يجوز نسخها لإعادة استعمالها في مكان آخر.'],
      ['بدون ضمان', 'يُقدَّم CORTEX كما هو، دون ضمان أن يكون متاحاً دائماً أو خالياً من الأخطاء.'],
      ['التواصل', `لأي سؤال حول هذه الشروط: ${mail()}.`],
    ],
  }),
}

const UPDATED: Record<Lang, string> = { EN: 'Last updated', FR: 'Dernière mise à jour', ES: 'Última actualización', AR: 'آخر تحديث' }
export const LEGAL_LINKS: Record<Lang, { privacy: string; terms: string; accept: string }> = {
  EN: { privacy: 'Privacy', terms: 'Terms', accept: 'By signing in you accept the' },
  FR: { privacy: 'Confidentialité', terms: 'Conditions', accept: 'En vous connectant, vous acceptez les' },
  ES: { privacy: 'Privacidad', terms: 'Términos', accept: 'Al iniciar sesión aceptas los' },
  AR: { privacy: 'الخصوصية', terms: 'الشروط', accept: 'بتسجيل الدخول فإنك توافق على' },
}

export const asLang = (l: string): Lang => (['EN', 'FR', 'ES', 'AR'].includes(l) ? l : 'EN') as Lang

const CONTENTS: Record<Lang, string> = { EN: 'On this page', FR: 'Sur cette page', ES: 'En esta página', AR: 'في هذه الصفحة' }

// The text of each document is unchanged (PRIVACY and TERMS above). The page adds a list of sections to jump to and numbers them.
export function LegalPage({ kind, lang }: { kind: 'privacy' | 'terms'; lang: string }) {
  const L = asLang(lang)
  const d = (kind === 'privacy' ? PRIVACY : TERMS)[L]()
  const jump = (id: string) => () => {
    const el = document.getElementById(id)
    if (el) { el.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); el.focus({ preventScroll: true }) }
  }
  return (
    <article className="legal pa-legal" dir={L === 'AR' ? 'rtl' : 'ltr'} data-legal={kind}>
      <header className="pa-legal__head">
        <div className="cx-overline">CORTEX</div>
        <h1>{d.title}</h1>
        <p className="legal-intro">{d.intro}</p>
        <span className="cx-badge cx-badge--glass">{UPDATED[L]} <bdi dir="ltr">{LEGAL_UPDATED}</bdi></span>
      </header>
      <nav className="pa-legal__toc" aria-label={CONTENTS[L]}>
        <div className="cx-overline">{CONTENTS[L]}</div>
        <ol>
          {d.sections.map(([h], i) => <li key={h}><button type="button" onClick={jump(`${kind}-s${i + 1}`)}>{h}</button></li>)}
        </ol>
      </nav>
      {d.sections.map(([h, p], i) => (
        <section key={h} id={`${kind}-s${i + 1}`} tabIndex={-1} className="pa-legal__sec">
          <h2><span className="pa-legal__n cx-num" aria-hidden="true">{i + 1}</span>{h}</h2>
          <p>{p}</p>
        </section>
      ))}
    </article>
  )
}
