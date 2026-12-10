import { useEffect, useMemo, useState } from 'react'
import { Head, META, EMPTY, type Ctx } from './Sections'
import { Avatar, AVATARS, FRAMES, LEGACY_AVATARS } from './Avatar'
import { asLang } from './Legal'
import { Coin, coinName, coinText, UNIT, type Tier } from './Coin'

// Settings page: Account, Security, Activity center and Wallet.
const EN = {
  tabAccount: 'Account', tabSecurity: 'Security', tabActivity: 'Activity center', tabWallet: 'Wallet',
  info: 'Account information', name: 'Name', email: 'E-mail', phone: 'Phone number', birth: 'Date of birth', region: 'Account region', regionPick: 'Choose a region',
  save: 'Save', saved: 'Saved', saveFail: 'Could not save on this device.', badPhone: 'Enter a valid phone number.', badBirth: 'Enter a valid date of birth.',
  noEmail: 'Not signed in', noteCloud: 'These details are saved on your account.', noteLocal: 'You are not signed in: these details stay on this device only.',
  share: 'Share profile', shareText: 'Send your CORTEX score to your friends.', shareMsg: 'CORTEX: {coins} in my wallet and a total best score of {best}. Come and beat me!', copied: 'Message copied.',
  del: 'Delete the account', delCloud: 'This permanently erases your account, your results, your purchases and your photo. It cannot be undone.',
  delLocal: 'You are not signed in: this erases the progress and details saved on this device. It cannot be undone.',
  delType: 'Type {word} to confirm', word: 'DELETE', delGo: 'Delete permanently', cancel: 'Cancel', delNoServer: 'Account deletion is not enabled on the server yet.',
  verify: 'Verify by e-mail', verified: 'Your e-mail address is verified.', notVerified: 'Your e-mail address is not verified yet.', sendLink: 'Send a verification link',
  linkSent: 'Check your email and open the link.', needSignin: 'Sign in from the menu to use this section.',
  pass: 'Password', passInfo: 'Optional. Once set, you can sign in with your e-mail and password. The e-mail link keeps working.', newPass: 'New password', confirmPass: 'Confirm the password',
  setPass: 'Save the password', passShort: 'Use at least 8 characters.', passMismatch: 'The two passwords do not match.', passOk: 'Password saved.',
  devices: 'Connected devices', thisDevice: 'This device', activeNow: 'Active now', lastSignIn: 'Last sign-in', outOthers: 'Sign out the other devices',
  outDone: 'The other devices were signed out.', devNote: 'Only this device is listed. The button signs out every other device at once.',
  fav: 'Favourite games', favHint: 'Tap the star to add or remove a favourite.', timeT: 'Time spent per game', noTime: 'No play time recorded yet.', total: 'Total', bestT: 'Best score per game',
  coins: 'Coins', coinsSub: 'Silver is the base coin: 1 Gold = 1,000 Silver and 1 Platinum = 1,000 Gold.', icons: 'Icons', frames: 'Frames', none: 'Nothing bought yet.', equipped: 'Equipped', openStore: 'Open the store',
  uh: 'h', um: 'min', us: 's',
}
type Str = typeof EN
type Lang4 = ReturnType<typeof asLang>

const S: Record<Lang4, Str> = {
  EN,
  FR: {
    tabAccount: 'Compte', tabSecurity: 'Sécurité', tabActivity: 'Centre d’activité', tabWallet: 'Portefeuille',
    info: 'Informations du compte', name: 'Nom', email: 'E-mail', phone: 'Numéro de téléphone', birth: 'Date de naissance', region: 'Région du compte', regionPick: 'Choisir une région',
    save: 'Enregistrer', saved: 'Enregistré', saveFail: 'Impossible d’enregistrer sur cet appareil.', badPhone: 'Entrez un numéro de téléphone valide.', badBirth: 'Entrez une date de naissance valide.',
    noEmail: 'Non connecté', noteCloud: 'Ces informations sont enregistrées sur votre compte.', noteLocal: 'Vous n’êtes pas connecté : ces informations restent uniquement sur cet appareil.',
    share: 'Partager le profil', shareText: 'Envoyez votre score CORTEX à vos amis.', shareMsg: 'CORTEX : {coins} dans mon portefeuille et un total de meilleurs scores de {best}. Venez me battre !', copied: 'Message copié.',
    del: 'Supprimer le compte', delCloud: 'Cela efface définitivement votre compte, vos résultats, vos achats et votre photo. Impossible d’annuler.',
    delLocal: 'Vous n’êtes pas connecté : cela efface la progression et les informations enregistrées sur cet appareil. Impossible d’annuler.',
    delType: 'Tapez {word} pour confirmer', word: 'SUPPRIMER', delGo: 'Supprimer définitivement', cancel: 'Annuler', delNoServer: 'La suppression du compte n’est pas encore activée sur le serveur.',
    verify: 'Vérifier par e-mail', verified: 'Votre adresse e-mail est vérifiée.', notVerified: 'Votre adresse e-mail n’est pas encore vérifiée.', sendLink: 'Envoyer un lien de vérification',
    linkSent: 'Vérifiez votre e-mail et ouvrez le lien.', needSignin: 'Connectez-vous depuis le menu pour utiliser cette section.',
    pass: 'Mot de passe', passInfo: 'Facultatif. Une fois défini, vous pouvez vous connecter avec votre e-mail et ce mot de passe. Le lien e-mail continue de fonctionner.', newPass: 'Nouveau mot de passe', confirmPass: 'Confirmer le mot de passe',
    setPass: 'Enregistrer le mot de passe', passShort: 'Utilisez au moins 8 caractères.', passMismatch: 'Les deux mots de passe ne correspondent pas.', passOk: 'Mot de passe enregistré.',
    devices: 'Appareils connectés', thisDevice: 'Cet appareil', activeNow: 'Actif maintenant', lastSignIn: 'Dernière connexion', outOthers: 'Déconnecter les autres appareils',
    outDone: 'Les autres appareils ont été déconnectés.', devNote: 'Seul cet appareil est listé. Le bouton déconnecte d’un coup tous les autres appareils.',
    fav: 'Jeux préférés', favHint: 'Touchez l’étoile pour ajouter ou retirer un jeu préféré.', timeT: 'Temps passé sur chaque jeu', noTime: 'Aucun temps de jeu enregistré pour l’instant.', total: 'Total', bestT: 'Meilleur score pour chaque jeu',
    coins: 'Coins', coinsSub: 'L’argent est la pièce de base : 1 Or = 1 000 Argent et 1 Platine = 1 000 Or.', icons: 'Icônes', frames: 'Cadres', none: 'Rien d’acheté pour l’instant.', equipped: 'Équipé', openStore: 'Ouvrir la boutique',
    uh: 'h', um: 'min', us: 's',
  },
  ES: {
    tabAccount: 'Cuenta', tabSecurity: 'Seguridad', tabActivity: 'Centro de actividad', tabWallet: 'Cartera',
    info: 'Información de la cuenta', name: 'Nombre', email: 'Correo', phone: 'Número de teléfono', birth: 'Fecha de nacimiento', region: 'Región de la cuenta', regionPick: 'Elige una región',
    save: 'Guardar', saved: 'Guardado', saveFail: 'No se pudo guardar en este dispositivo.', badPhone: 'Introduce un teléfono válido.', badBirth: 'Introduce una fecha de nacimiento válida.',
    noEmail: 'Sin sesión', noteCloud: 'Estos datos se guardan en tu cuenta.', noteLocal: 'No has iniciado sesión: estos datos se quedan solo en este dispositivo.',
    share: 'Compartir perfil', shareText: 'Envía tu puntuación de CORTEX a tus amigos.', shareMsg: 'CORTEX: {coins} en mi cartera y una suma de mejores puntuaciones de {best}. ¡Ven a ganarme!', copied: 'Mensaje copiado.',
    del: 'Eliminar la cuenta', delCloud: 'Esto borra para siempre tu cuenta, tus resultados, tus compras y tu foto. No se puede deshacer.',
    delLocal: 'No has iniciado sesión: esto borra el progreso y los datos guardados en este dispositivo. No se puede deshacer.',
    delType: 'Escribe {word} para confirmar', word: 'ELIMINAR', delGo: 'Eliminar para siempre', cancel: 'Cancelar', delNoServer: 'La eliminación de cuentas aún no está activada en el servidor.',
    verify: 'Verificar por correo', verified: 'Tu correo está verificado.', notVerified: 'Tu correo aún no está verificado.', sendLink: 'Enviar enlace de verificación',
    linkSent: 'Revisa tu correo y abre el enlace.', needSignin: 'Inicia sesión desde el menú para usar esta sección.',
    pass: 'Contraseña', passInfo: 'Opcional. Una vez creada, podrás entrar con tu correo y contraseña. El enlace por correo sigue funcionando.', newPass: 'Nueva contraseña', confirmPass: 'Confirma la contraseña',
    setPass: 'Guardar la contraseña', passShort: 'Usa al menos 8 caracteres.', passMismatch: 'Las dos contraseñas no coinciden.', passOk: 'Contraseña guardada.',
    devices: 'Dispositivos conectados', thisDevice: 'Este dispositivo', activeNow: 'Activo ahora', lastSignIn: 'Último acceso', outOthers: 'Cerrar sesión en los demás dispositivos',
    outDone: 'Se cerró la sesión en los demás dispositivos.', devNote: 'Solo aparece este dispositivo. El botón cierra la sesión de todos los demás a la vez.',
    fav: 'Juegos favoritos', favHint: 'Toca la estrella para añadir o quitar un favorito.', timeT: 'Tiempo dedicado a cada juego', noTime: 'Aún no hay tiempo de juego registrado.', total: 'Total', bestT: 'Mejor puntuación de cada juego',
    coins: 'Monedas', coinsSub: 'La plata es la moneda base: 1 Oro = 1.000 Plata y 1 Platino = 1.000 Oro.', icons: 'Iconos', frames: 'Marcos', none: 'Aún no has comprado nada.', equipped: 'Equipado', openStore: 'Abrir la tienda',
    uh: 'h', um: 'min', us: 's',
  },
  AR: {
    tabAccount: 'الحساب', tabSecurity: 'الأمان', tabActivity: 'مركز النشاط', tabWallet: 'المحفظة',
    info: 'معلومات الحساب', name: 'الاسم', email: 'البريد الإلكتروني', phone: 'رقم الهاتف', birth: 'تاريخ الميلاد', region: 'منطقة الحساب', regionPick: 'اختر منطقة',
    save: 'حفظ', saved: 'تم الحفظ', saveFail: 'تعذّر الحفظ على هذا الجهاز.', badPhone: 'أدخل رقم هاتف صحيحًا.', badBirth: 'أدخل تاريخ ميلاد صحيحًا.',
    noEmail: 'غير مسجَّل الدخول', noteCloud: 'تُحفظ هذه المعلومات في حسابك.', noteLocal: 'لم تسجّل الدخول: تبقى هذه المعلومات على هذا الجهاز فقط.',
    share: 'مشاركة الملف الشخصي', shareText: 'أرسل نتيجتك في CORTEX إلى أصدقائك.', shareMsg: 'CORTEX: {coins} في محفظتي ومجموع أفضل النتائج {best}. تعال وتحدَّني!', copied: 'تم نسخ الرسالة.',
    del: 'حذف الحساب', delCloud: 'يمحو هذا حسابك ونتائجك ومشترياتك وصورتك نهائيًا. لا يمكن التراجع.',
    delLocal: 'لم تسجّل الدخول: يمحو هذا التقدم والمعلومات المحفوظة على هذا الجهاز. لا يمكن التراجع.',
    delType: 'اكتب {word} للتأكيد', word: 'حذف', delGo: 'احذف نهائيًا', cancel: 'إلغاء', delNoServer: 'حذف الحساب غير مفعّل على الخادم بعد.',
    verify: 'التحقق بالبريد الإلكتروني', verified: 'بريدك الإلكتروني موثّق.', notVerified: 'بريدك الإلكتروني غير موثّق بعد.', sendLink: 'أرسل رابط التحقق',
    linkSent: 'افحص بريدك وافتح الرابط.', needSignin: 'سجّل الدخول من القائمة لاستعمال هذا القسم.',
    pass: 'كلمة المرور', passInfo: 'اختيارية. بعد تعيينها يمكنك الدخول ببريدك وكلمة المرور، ويبقى رابط البريد يعمل.', newPass: 'كلمة مرور جديدة', confirmPass: 'أكّد كلمة المرور',
    setPass: 'احفظ كلمة المرور', passShort: 'استعمل 8 أحرف على الأقل.', passMismatch: 'كلمتا المرور غير متطابقتين.', passOk: 'تم حفظ كلمة المرور.',
    devices: 'الأجهزة المتصلة', thisDevice: 'هذا الجهاز', activeNow: 'نشط الآن', lastSignIn: 'آخر دخول', outOthers: 'تسجيل خروج الأجهزة الأخرى',
    outDone: 'تم تسجيل خروج الأجهزة الأخرى.', devNote: 'يظهر هذا الجهاز فقط. الزر يُخرج كل الأجهزة الأخرى دفعة واحدة.',
    fav: 'الألعاب المفضلة', favHint: 'اضغط النجمة لإضافة لعبة إلى المفضلة أو إزالتها.', timeT: 'الوقت المقضي في كل لعبة', noTime: 'لا يوجد وقت لعب مسجّل بعد.', total: 'المجموع', bestT: 'أفضل نتيجة لكل لعبة',
    coins: 'العملات', coinsSub: 'الفضة هي العملة الأساسية: 1 ذهب = 1000 فضة و1 بلاتين = 1000 ذهب.', icons: 'الأيقونات', frames: 'الإطارات', none: 'لم تشترِ شيئًا بعد.', equipped: 'مُفعّل', openStore: 'افتح المتجر',
    uh: 'س', um: 'د', us: 'ث',
  },
}

// ISO 3166 country / region codes; the names come from the browser in the page language.
const REGIONS = 'AD AE AF AG AI AL AM AO AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GT GU GW GY HK HN HR HT HU ID IE IL IM IN IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG US UY UZ VA VC VE VG VI VN VU WF WS XK YE YT ZA ZM ZW'.split(' ')

type Info = { name: string; phone: string; birth: string; region: string }
const NO_INFO: Info = { name: '', phone: '', birth: '', region: '' }
const INFO_KEY = 'cortex-info-v1' // details typed while signed out stay in this browser only
const toInfo = (o: Record<string, unknown>): Info => ({ name: String(o.name ?? ''), phone: String(o.phone ?? ''), birth: String(o.birth ?? ''), region: String(o.region ?? '') })
const readLocal = (): Info => { try { return toInfo(JSON.parse(localStorage.getItem(INFO_KEY) || '{}')) } catch { return NO_INFO } }

type P = Ctx & { s: Str; L: Lang4 }
const LOCALE: Record<Lang4, string> = { EN: 'en', FR: 'fr', ES: 'es', AR: 'ar-u-nu-latn' }
const fmtTime = (sec: number, s: Str) =>
  sec < 60 ? `${sec} ${s.us}` : sec < 3600 ? `${Math.floor(sec / 60)} ${s.um}` : `${Math.floor(sec / 3600)} ${s.uh} ${String(Math.floor((sec % 3600) / 60)).padStart(2, '0')} ${s.um}`

const deviceName = () => {
  const ua = navigator.userAgent
  const os = /Windows/.test(ua) ? 'Windows' : /Android/.test(ua) ? 'Android' : /iPhone|iPad|iPod/.test(ua) ? 'iOS' : /Mac OS X/.test(ua) ? 'macOS' : /CrOS/.test(ua) ? 'ChromeOS' : /Linux/.test(ua) ? 'Linux' : ''
  const br = /Edg\//.test(ua) ? 'Edge' : /OPR\//.test(ua) ? 'Opera' : /Firefox\//.test(ua) ? 'Firefox' : /Chrome\//.test(ua) ? 'Chrome' : /Safari\//.test(ua) ? 'Safari' : ''
  return [br, os].filter(Boolean).join(' · ') || ua.slice(0, 40)
}

export function SettingsPage(ctx: Ctx) {
  const { t, lang } = ctx
  const L = asLang(lang), s = S[L]
  const [tab, setTab] = useState<'account' | 'security' | 'activity' | 'wallet'>('account')
  const tabs = [['account', s.tabAccount], ['security', s.tabSecurity], ['activity', s.tabActivity], ['wallet', s.tabWallet]] as const
  const p: P = { ...ctx, s, L }
  return (
    <>
      <Head title={t('settings')} />
      <div className="st-tabs" role="tablist">
        {tabs.map(([id, label]) => <button key={id} role="tab" aria-selected={tab === id} className={'st-tab' + (tab === id ? ' on' : '')} onClick={() => setTab(id)}>{label}</button>)}
      </div>
      {tab === 'account' && <AccountTab {...p} />}
      {tab === 'security' && <SecurityTab {...p} />}
      {tab === 'activity' && <ActivityTab {...p} />}
      {tab === 'wallet' && <WalletTab {...p} />}
    </>
  )
}

function AccountTab({ save, setSave, notify, cloud, s, L }: P) {
  const [bump, setBump] = useState(0)
  const stored: Info = cloud.email ? toInfo(cloud.meta) : readLocal()
  const key = (cloud.email ?? '') + JSON.stringify(stored) + bump
  const [d, setD] = useState<Info>(stored)
  useEffect(() => { setD(stored) }, [key]) // eslint-disable-line react-hooks/exhaustive-deps
  const [busy, setBusy] = useState(false)
  const dirty = JSON.stringify(d) !== JSON.stringify(stored)
  const today = new Date().toISOString().slice(0, 10)
  const set = (k: keyof Info) => (v: string) => setD(o => ({ ...o, [k]: v }))

  const regions = useMemo(() => {
    let dn: Intl.DisplayNames | null = null
    try { dn = new Intl.DisplayNames([LOCALE[L]], { type: 'region' }) } catch { /* old browser: show the codes */ }
    return REGIONS.map(c => ({ c, n: dn?.of(c) ?? c })).sort((a, b) => a.n.localeCompare(b.n, LOCALE[L]))
  }, [L])

  const submit = async () => {
    const phone = d.phone.trim()
    if (phone && !/^\+?[0-9 ()\-.]{6,20}$/.test(phone)) return notify(s.badPhone)
    if (d.birth && (d.birth > today || d.birth < '1900-01-01')) return notify(s.badBirth)
    const next: Info = { name: d.name.trim().slice(0, 40), phone, birth: d.birth, region: d.region }
    setBusy(true)
    if (cloud.email) notify((await cloud.updateMeta(next)) ?? s.saved)
    else { try { localStorage.setItem(INFO_KEY, JSON.stringify(next)); notify(s.saved) } catch { notify(s.saveFail) } }
    setBump(b => b + 1)
    setBusy(false)
  }

  const total = Object.values(save.best).reduce((a, b) => a + b, 0)
  const share = async () => {
    const who = stored.name.trim()
    const text = (who ? who + ' — ' : '') + s.shareMsg.replace('{coins}', coinText(save.coins, L)).replace('{best}', String(total))
    const url = location.origin
    try { if (navigator.share) { await navigator.share({ title: 'CORTEX', text, url }); return } } catch (e) { if ((e as Error).name === 'AbortError') return }
    try { await navigator.clipboard.writeText(`${text} ${url}`); notify(s.copied) } catch { notify(url) }
  }

  const [askDel, setAskDel] = useState(false), [word, setWord] = useState(''), [deleting, setDeleting] = useState(false)
  const wipeAndReload = () => {
    try { Object.keys(localStorage).filter(k => k.startsWith('cortex-')).forEach(k => localStorage.removeItem(k)) } catch { /* storage unavailable */ }
    location.reload()
  }
  const remove = async () => {
    setDeleting(true)
    if (cloud.email) {
      const err = await cloud.deleteAccount()
      if (err) { setDeleting(false); notify(/delete_my_account|function|schema cache/i.test(err) ? s.delNoServer : err); return }
    } else setSave(() => EMPTY)
    wipeAndReload()
  }

  return (
    <>
      <section className="st-card">
        <h3>{s.info}</h3>
        <div className="st-grid">
          <label><span>{s.name}</span><input value={d.name} maxLength={40} autoComplete="name" onChange={e => set('name')(e.target.value)} /></label>
          <label><span>{s.email}</span><input dir="ltr" readOnly value={cloud.email ?? ''} placeholder={s.noEmail} /></label>
          <label><span>{s.phone}</span><input dir="ltr" type="tel" value={d.phone} maxLength={20} autoComplete="tel" onChange={e => set('phone')(e.target.value)} /></label>
          <label><span>{s.birth}</span><input type="date" value={d.birth} min="1900-01-01" max={today} autoComplete="bday" onChange={e => set('birth')(e.target.value)} /></label>
          <label className="wide"><span>{s.region}</span>
            <select value={d.region} onChange={e => set('region')(e.target.value)}>
              <option value="">{s.regionPick}</option>
              {regions.map(r => <option key={r.c} value={r.c}>{r.n}</option>)}
            </select>
          </label>
        </div>
        <p className="st-note">{cloud.email ? s.noteCloud : s.noteLocal}</p>
        <button className="primary-button" disabled={!dirty || busy} onClick={submit}>{s.save}</button>
      </section>

      <section className="st-card st-line">
        <div><h3>{s.share}</h3><p className="st-note">{s.shareText}</p></div>
        <button className="secondary-button" onClick={share}>{s.share}</button>
      </section>

      <section className="st-card danger">
        <h3>{s.del}</h3>
        <p className="st-note">{cloud.email ? s.delCloud : s.delLocal}</p>
        {!askDel
          ? <button className="danger-button" onClick={() => setAskDel(true)}>{s.del}</button>
          : <div className="st-confirm">
              <label><span>{s.delType.replace('{word}', s.word)}</span><input value={word} autoComplete="off" onChange={e => setWord(e.target.value)} /></label>
              <div className="st-btns">
                <button className="danger-button" disabled={deleting || word.trim().toLowerCase() !== s.word.toLowerCase()} onClick={remove}>{s.delGo}</button>
                <button className="ghost-button" disabled={deleting} onClick={() => { setAskDel(false); setWord('') }}>{s.cancel}</button>
              </div>
            </div>}
      </section>
    </>
  )
}

function SecurityTab({ notify, cloud, s, L }: P) {
  const [pw1, setPw1] = useState(''), [pw2, setPw2] = useState(''), [busy, setBusy] = useState(false)
  if (!cloud.email) return <p className="st-empty">{s.needSignin}</p>
  const when = cloud.lastSignIn ? new Date(cloud.lastSignIn).toLocaleString(LOCALE[L], { dateStyle: 'medium', timeStyle: 'short' }) : ''
  const sendLink = async () => { setBusy(true); notify((await cloud.signIn(cloud.email!)) ?? s.linkSent); setBusy(false) }
  const savePass = async () => {
    if (pw1.length < 8) return notify(s.passShort)
    if (pw1 !== pw2) return notify(s.passMismatch)
    setBusy(true)
    const err = await cloud.setPassword(pw1)
    if (!err) { setPw1(''); setPw2('') }
    notify(err ?? s.passOk)
    setBusy(false)
  }
  const outOthers = async () => { setBusy(true); notify((await cloud.signOutOthers()) ?? s.outDone); setBusy(false) }
  return (
    <>
      <section className="st-card">
        <h3>{s.verify}</h3>
        <p className="st-note" dir="ltr">{cloud.email}</p>
        {cloud.verified
          ? <p className="st-ok">✓ {s.verified}</p>
          : <><p className="st-note">{s.notVerified}</p><button className="secondary-button" disabled={busy} onClick={sendLink}>{s.sendLink}</button></>}
      </section>

      <section className="st-card">
        <h3>{s.pass}</h3>
        <p className="st-note">{s.passInfo}</p>
        <div className="st-grid">
          <label><span>{s.newPass}</span><input type="password" autoComplete="new-password" value={pw1} onChange={e => setPw1(e.target.value)} /></label>
          <label><span>{s.confirmPass}</span><input type="password" autoComplete="new-password" value={pw2} onChange={e => setPw2(e.target.value)} /></label>
        </div>
        <button className="primary-button" disabled={busy || !pw1} onClick={savePass}>{s.setPass}</button>
      </section>

      <section className="st-card">
        <h3>{s.devices}</h3>
        <div className="st-row">
          <div className="st-orb">💻</div>
          <div className="st-grow"><strong>{deviceName()}</strong><small>{s.thisDevice} · {s.activeNow}{when ? ` · ${s.lastSignIn}: ${when}` : ''}</small></div>
        </div>
        <p className="st-note">{s.devNote}</p>
        <button className="secondary-button" disabled={busy} onClick={outOthers}>{s.outOthers}</button>
      </section>
    </>
  )
}

function ActivityTab({ save, setSave, s }: P) {
  const favs = save.favs ?? []
  const time = save.time ?? {}
  const toggle = (id: string) => setSave(o => { const f = o.favs ?? []; return { ...o, favs: f.includes(id) ? f.filter(x => x !== id) : [...f, id] } })
  const byFav = [...META].sort((a, b) => Number(favs.includes(b.id)) - Number(favs.includes(a.id)))
  const maxT = Math.max(1, ...META.map(g => time[g.id] ?? 0))
  const sumT = META.reduce((a, g) => a + (time[g.id] ?? 0), 0)
  return (
    <>
      <section className="st-card">
        <h3>{s.fav}</h3>
        <p className="st-note">{s.favHint}</p>
        {byFav.map(g => {
          const on = favs.includes(g.id)
          return (
            <div key={g.id} className="st-row">
              <div className="st-orb">{g.icon}</div>
              <div className="st-grow"><strong>{g.name}</strong><small>{g.tag}</small></div>
              <button className={'st-star' + (on ? ' on' : '')} aria-pressed={on} aria-label={g.name} onClick={() => toggle(g.id)}>{on ? '★' : '☆'}</button>
            </div>
          )
        })}
      </section>

      <section className="st-card">
        <h3>{s.timeT}</h3>
        {sumT === 0 && <p className="st-note">{s.noTime}</p>}
        {META.map(g => {
          const v = time[g.id] ?? 0
          return (
            <div key={g.id} className="st-row">
              <div className="st-orb">{g.icon}</div>
              <div className="st-grow"><strong>{g.name}</strong><div className="st-bar"><span style={{ width: `${(v / maxT) * 100}%` }} /></div></div>
              <b className="st-val">{v ? fmtTime(v, s) : '—'}</b>
            </div>
          )
        })}
        {sumT > 0 && <p className="st-total">{s.total}: <b>{fmtTime(sumT, s)}</b></p>}
      </section>

      <section className="st-card">
        <h3>{s.bestT}</h3>
        {META.map(g => (
          <div key={g.id} className="st-row">
            <div className="st-orb">{g.icon}</div>
            <div className="st-grow"><strong>{g.name}</strong></div>
            <b className="st-val">{save.best[g.id] ?? '—'}</b>
          </div>
        ))}
      </section>
    </>
  )
}

function WalletTab({ save, go, s, L }: P) {
  const icons = save.owned.filter(o => o.startsWith('avatar')).map(o => o.slice(6)).filter(id => AVATARS.some(a => a.id === id) || LEGACY_AVATARS.includes(id))
  const frames = save.owned.filter(o => o.startsWith('frame')).map(o => o.slice(5)).filter(id => FRAMES.some(f => f.id === id))
  return (
    <>
      <section className="st-card">
        <h3>{s.coins}</h3>
        <div className="st-purse">
          {([['platinum', Math.floor(save.coins / UNIT.platinum)], ['gold', Math.floor((save.coins % UNIT.platinum) / UNIT.gold)], ['silver', save.coins % UNIT.gold]] as [Tier, number][]).map(([tier, n]) => (
            <div key={tier} className={'st-purse-item' + (n ? '' : ' zero')}>
              <Coin tier={tier} size={72} />
              <b>{n}</b>
              <small>{coinName(L, tier)}</small>
            </div>
          ))}
        </div>
        <p className="st-note">{s.coinsSub}</p>
      </section>

      <section className="st-card">
        <h3>{s.icons} <small>{icons.length} / {AVATARS.length}</small></h3>
        {icons.length === 0
          ? <p className="st-note">{s.none}</p>
          : <div className="st-items">{icons.map(id => (
              <div key={id} className={'st-item' + (save.avatar === id ? ' on' : '')}>
                <Avatar size={84} avatar={id} />
                {save.avatar === id && <small>{s.equipped}</small>}
              </div>
            ))}</div>}
      </section>

      <section className="st-card">
        <h3>{s.frames} <small>{frames.length} / {FRAMES.length}</small></h3>
        {frames.length === 0
          ? <p className="st-note">{s.none}</p>
          : <div className="st-items">{frames.map(id => (
              <div key={id} className={'st-item' + (save.frame === id ? ' on' : '')}>
                <Avatar size={84} frame={id} empty />
                {save.frame === id && <small>{s.equipped}</small>}
              </div>
            ))}</div>}
      </section>

      <button className="secondary-button" onClick={() => go('Store')}>{s.openStore}</button>
    </>
  )
}
