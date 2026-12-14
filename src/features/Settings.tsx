import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { EMPTY, type Ctx } from './Sections'
import { asLang } from './legalMeta'
import { EmailCard, DataCard, PreferencesTab, AboutTab } from './SettingsMore'
import { type Info, INFO_KEY, LOCALE, REGIONS, detectRegion, readInfo } from './info'
import '../design/gaming.css'
import '../pages/pages.css'
import '../pages/account.css'

// Settings page: Account and Security.
const EN = {
  tabAccount: 'Account', tabSecurity: 'Security', tabPrefs: 'Preferences', tabAbout: 'About',
  info: 'Account information', name: 'Name', bio: 'Bio', email: 'E-mail', phone: 'Phone number', birth: 'Date of birth', region: 'Account region', regionPick: 'Choose a region', searchPh: 'Search a country', noMatch: 'No country found', autoNote: 'Detected automatically from your device. You can change it.',
  edit: 'Edit',
  save: 'Save', saved: 'Saved', saveFail: 'Could not save on this device.', badPhone: 'Enter a valid phone number.', badBirth: 'Enter a valid date of birth.',
  noEmail: 'Not signed in', noteCloud: 'These details are saved on your account.', noteLocal: 'You are not signed in: these details stay on this device only.',
  del: 'Delete the account', delCloud: 'This permanently erases your account, your results, your purchases and your photo. It cannot be undone.',
  delLocal: 'You are not signed in: this erases the progress and details saved on this device. It cannot be undone.',
  delType: 'Type {word} to confirm', word: 'DELETE', delGo: 'Delete permanently', cancel: 'Cancel', delNoServer: 'Account deletion is not enabled on the server yet.',
  verify: 'Verify by e-mail', verified: 'Your e-mail address is verified.', notVerified: 'Your e-mail address is not verified yet.', sendLink: 'Send a verification link',
  linkSent: 'Check your email and open the link.', needSignin: 'Sign in from the menu to use this section.',
  pass: 'Password', passInfo: 'Optional. Once set, you can sign in with your e-mail and password. The e-mail link keeps working.', newPass: 'New password', confirmPass: 'Confirm the password',
  reqT: 'The password must contain:', reqLen: 'At least 8 characters', reqLet: 'Letters (a-z)', reqNum: 'Numbers (0-9)', reqSym: 'Symbols (! @ # $ % …)', passWeak: 'The password must contain letters, numbers and symbols.',
  setPass: 'Save the password', passShort: 'Use at least 8 characters.', passMismatch: 'The two passwords do not match.', passOk: 'Password saved.',
  devices: 'Connected devices', thisDevice: 'This device', activeNow: 'Active now', lastSignIn: 'Last sign-in', outOthers: 'Sign out the other devices',
  outDone: 'The other devices were signed out.', devNote: 'Only this device is listed. The button signs out every other device at once.',
 
 
 
}
type Str = typeof EN
type Lang4 = ReturnType<typeof asLang>

const S: Record<Lang4, Str> = {
  EN,
  FR: {
    tabAccount: 'Compte', tabSecurity: 'Sécurité', tabPrefs: 'Préférences', tabAbout: 'À propos',
    info: 'Informations du compte', name: 'Nom', bio: 'Bio', email: 'E-mail', phone: 'Numéro de téléphone', birth: 'Date de naissance', region: 'Région du compte', regionPick: 'Choisir une région', searchPh: 'Rechercher un pays', noMatch: 'Aucun pays trouvé', autoNote: 'Détectée automatiquement depuis votre appareil. Vous pouvez la modifier.',
    edit: 'Modifier',
    save: 'Enregistrer', saved: 'Enregistré', saveFail: 'Impossible d’enregistrer sur cet appareil.', badPhone: 'Entrez un numéro de téléphone valide.', badBirth: 'Entrez une date de naissance valide.',
    noEmail: 'Non connecté', noteCloud: 'Ces informations sont enregistrées sur votre compte.', noteLocal: 'Vous n’êtes pas connecté : ces informations restent uniquement sur cet appareil.',
    del: 'Supprimer le compte', delCloud: 'Cela efface définitivement votre compte, vos résultats, vos achats et votre photo. Impossible d’annuler.',
    delLocal: 'Vous n’êtes pas connecté : cela efface la progression et les informations enregistrées sur cet appareil. Impossible d’annuler.',
    delType: 'Tapez {word} pour confirmer', word: 'SUPPRIMER', delGo: 'Supprimer définitivement', cancel: 'Annuler', delNoServer: 'La suppression du compte n’est pas encore activée sur le serveur.',
    verify: 'Vérifier par e-mail', verified: 'Votre adresse e-mail est vérifiée.', notVerified: 'Votre adresse e-mail n’est pas encore vérifiée.', sendLink: 'Envoyer un lien de vérification',
    linkSent: 'Vérifiez votre e-mail et ouvrez le lien.', needSignin: 'Connectez-vous depuis le menu pour utiliser cette section.',
    pass: 'Mot de passe', passInfo: 'Facultatif. Une fois défini, vous pouvez vous connecter avec votre e-mail et ce mot de passe. Le lien e-mail continue de fonctionner.', newPass: 'Nouveau mot de passe', confirmPass: 'Confirmer le mot de passe',
    reqT: 'Le mot de passe doit contenir :', reqLen: 'Au moins 8 caractères', reqLet: 'Des lettres (a-z)', reqNum: 'Des chiffres (0-9)', reqSym: 'Des symboles (! @ # $ % …)', passWeak: 'Le mot de passe doit contenir des lettres, des chiffres et des symboles.',
    setPass: 'Enregistrer le mot de passe', passShort: 'Utilisez au moins 8 caractères.', passMismatch: 'Les deux mots de passe ne correspondent pas.', passOk: 'Mot de passe enregistré.',
    devices: 'Appareils connectés', thisDevice: 'Cet appareil', activeNow: 'Actif maintenant', lastSignIn: 'Dernière connexion', outOthers: 'Déconnecter les autres appareils',
    outDone: 'Les autres appareils ont été déconnectés.', devNote: 'Seul cet appareil est listé. Le bouton déconnecte d’un coup tous les autres appareils.',
   
   
   
  },
  ES: {
    tabAccount: 'Cuenta', tabSecurity: 'Seguridad', tabPrefs: 'Preferencias', tabAbout: 'Acerca de',
    info: 'Información de la cuenta', name: 'Nombre', bio: 'Bio', email: 'Correo', phone: 'Número de teléfono', birth: 'Fecha de nacimiento', region: 'Región de la cuenta', regionPick: 'Elige una región', searchPh: 'Buscar un país', noMatch: 'No se encontró ningún país', autoNote: 'Detectada automáticamente desde tu dispositivo. Puedes cambiarla.',
    edit: 'Editar',
    save: 'Guardar', saved: 'Guardado', saveFail: 'No se pudo guardar en este dispositivo.', badPhone: 'Introduce un teléfono válido.', badBirth: 'Introduce una fecha de nacimiento válida.',
    noEmail: 'Sin sesión', noteCloud: 'Estos datos se guardan en tu cuenta.', noteLocal: 'No has iniciado sesión: estos datos se quedan solo en este dispositivo.',
    del: 'Eliminar la cuenta', delCloud: 'Esto borra para siempre tu cuenta, tus resultados, tus compras y tu foto. No se puede deshacer.',
    delLocal: 'No has iniciado sesión: esto borra el progreso y los datos guardados en este dispositivo. No se puede deshacer.',
    delType: 'Escribe {word} para confirmar', word: 'ELIMINAR', delGo: 'Eliminar para siempre', cancel: 'Cancelar', delNoServer: 'La eliminación de cuentas aún no está activada en el servidor.',
    verify: 'Verificar por correo', verified: 'Tu correo está verificado.', notVerified: 'Tu correo aún no está verificado.', sendLink: 'Enviar enlace de verificación',
    linkSent: 'Revisa tu correo y abre el enlace.', needSignin: 'Inicia sesión desde el menú para usar esta sección.',
    pass: 'Contraseña', passInfo: 'Opcional. Una vez creada, podrás entrar con tu correo y contraseña. El enlace por correo sigue funcionando.', newPass: 'Nueva contraseña', confirmPass: 'Confirma la contraseña',
    reqT: 'La contraseña debe contener:', reqLen: 'Al menos 8 caracteres', reqLet: 'Letras (a-z)', reqNum: 'Números (0-9)', reqSym: 'Símbolos (! @ # $ % …)', passWeak: 'La contraseña debe contener letras, números y símbolos.',
    setPass: 'Guardar la contraseña', passShort: 'Usa al menos 8 caracteres.', passMismatch: 'Las dos contraseñas no coinciden.', passOk: 'Contraseña guardada.',
    devices: 'Dispositivos conectados', thisDevice: 'Este dispositivo', activeNow: 'Activo ahora', lastSignIn: 'Último acceso', outOthers: 'Cerrar sesión en los demás dispositivos',
    outDone: 'Se cerró la sesión en los demás dispositivos.', devNote: 'Solo aparece este dispositivo. El botón cierra la sesión de todos los demás a la vez.',
   
   
   
  },
  AR: {
    tabAccount: 'الحساب', tabSecurity: 'الأمان', tabPrefs: 'التفضيلات', tabAbout: 'حول',
    info: 'معلومات الحساب', name: 'الاسم', bio: 'نبذة عنك', email: 'البريد الإلكتروني', phone: 'رقم الهاتف', birth: 'تاريخ الميلاد', region: 'منطقة الحساب', regionPick: 'اختر منطقة', searchPh: 'ابحث عن دولة', noMatch: 'لم يتم العثور على دولة', autoNote: 'تم تحديدها تلقائيًا من جهازك. يمكنك تغييرها.',
    edit: 'تعديل',
    save: 'حفظ', saved: 'تم الحفظ', saveFail: 'تعذّر الحفظ على هذا الجهاز.', badPhone: 'أدخل رقم هاتف صحيحًا.', badBirth: 'أدخل تاريخ ميلاد صحيحًا.',
    noEmail: 'غير مسجَّل الدخول', noteCloud: 'تُحفظ هذه المعلومات في حسابك.', noteLocal: 'لم تسجّل الدخول: تبقى هذه المعلومات على هذا الجهاز فقط.',
    del: 'حذف الحساب', delCloud: 'يمحو هذا حسابك ونتائجك ومشترياتك وصورتك نهائيًا. لا يمكن التراجع.',
    delLocal: 'لم تسجّل الدخول: يمحو هذا التقدم والمعلومات المحفوظة على هذا الجهاز. لا يمكن التراجع.',
    delType: 'اكتب {word} للتأكيد', word: 'حذف', delGo: 'احذف نهائيًا', cancel: 'إلغاء', delNoServer: 'حذف الحساب غير مفعّل على الخادم بعد.',
    verify: 'التحقق بالبريد الإلكتروني', verified: 'بريدك الإلكتروني موثّق.', notVerified: 'بريدك الإلكتروني غير موثّق بعد.', sendLink: 'أرسل رابط التحقق',
    linkSent: 'افحص بريدك وافتح الرابط.', needSignin: 'سجّل الدخول من القائمة لاستعمال هذا القسم.',
    pass: 'كلمة المرور', passInfo: 'اختيارية. بعد تعيينها يمكنك الدخول ببريدك وكلمة المرور، ويبقى رابط البريد يعمل.', newPass: 'كلمة مرور جديدة', confirmPass: 'أكّد كلمة المرور',
    reqT: 'يجب أن تحتوي كلمة المرور على:', reqLen: '8 خانات على الأقل', reqLet: 'حروف (a-z)', reqNum: 'أرقام (0-9)', reqSym: 'رموز (! @ # $ % …)', passWeak: 'يجب أن تحتوي كلمة المرور على حروف وأرقام ورموز.',
    setPass: 'احفظ كلمة المرور', passShort: 'استعمل 8 أحرف على الأقل.', passMismatch: 'كلمتا المرور غير متطابقتين.', passOk: 'تم حفظ كلمة المرور.',
    devices: 'الأجهزة المتصلة', thisDevice: 'هذا الجهاز', activeNow: 'نشط الآن', lastSignIn: 'آخر دخول', outOthers: 'تسجيل خروج الأجهزة الأخرى',
    outDone: 'تم تسجيل خروج الأجهزة الأخرى.', devNote: 'يظهر هذا الجهاز فقط. الزر يُخرج كل الأجهزة الأخرى دفعة واحدة.',
   
   
   
  },
}



const fold = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()

// Country picker with a search box, so nobody has to scroll through ~250 countries.
function RegionPicker({ value, options, onPick, s, disabled }: { value: string; options: { c: string; n: string }[]; onPick: (c: string) => void; s: Str; disabled?: boolean }) {
  const [open, setOpen] = useState(false), [q, setQ] = useState(''), [act, setAct] = useState(0)
  const box = useRef<HTMLDivElement | null>(null)
  const list = useRef<HTMLUListElement | null>(null)
  const f = fold(q)
  const shown = f ? options.filter(o => fold(o.n).includes(f) || o.c.toLowerCase() === f) : options
  const cur = options.find(o => o.c === value)
  useEffect(() => {
    if (!open) return
    const away = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false) }
    document.addEventListener('mousedown', away)
    return () => document.removeEventListener('mousedown', away)
  }, [open])
  useEffect(() => { (list.current?.children[act] as HTMLElement | undefined)?.scrollIntoView?.({ block: 'nearest' }) }, [act, open])
  const close = () => { setOpen(false); setQ('') }
  const pick = (c: string) => { onPick(c); close() }
  const choose = (c: string) => (e: { preventDefault(): void }) => { e.preventDefault(); pick(c) } // keeps focus, then picks
  const key = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setAct(a => Math.min(a + 1, shown.length - 1)) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setAct(a => Math.max(a - 1, 0)) }
    else if (e.key === 'Enter') { e.preventDefault(); if (shown[act]) pick(shown[act].c) }
    else if (e.key === 'Escape') { e.preventDefault(); close() }
  }
  return (
    <div className="st-combo" ref={box}>
      <button type="button" className="st-combo-btn" aria-haspopup="listbox" aria-expanded={open} disabled={disabled}
        onClick={() => { setAct(Math.max(0, options.findIndex(o => o.c === value))); setOpen(o => !o) }}>
        <span>{cur?.n ?? s.regionPick}</span><i aria-hidden>▾</i>
      </button>
      {open && (
        <div className="st-combo-pop">
          <input autoFocus className="st-combo-q" value={q} placeholder={s.searchPh} aria-label={s.searchPh} autoComplete="off"
            onChange={e => { setQ(e.target.value); setAct(0) }} onKeyDown={key} />
          <ul ref={list} role="listbox">
            {shown.map((o, i) => (
              <li key={o.c} role="option" aria-selected={o.c === value} className={(i === act ? 'act ' : '') + (o.c === value ? 'sel' : '')}
                onMouseEnter={() => setAct(i)} onMouseDown={choose(o.c)}>{o.n}</li>
            ))}
            {!shown.length && <li className="none">{s.noMatch}</li>}
          </ul>
        </div>
      )}
    </div>
  )
}

type P = Ctx & { s: Str; L: Lang4 }

const deviceName = () => {
  const ua = navigator.userAgent
  const os = /Windows/.test(ua) ? 'Windows' : /Android/.test(ua) ? 'Android' : /iPhone|iPad|iPod/.test(ua) ? 'iOS' : /Mac OS X/.test(ua) ? 'macOS' : /CrOS/.test(ua) ? 'ChromeOS' : /Linux/.test(ua) ? 'Linux' : ''
  const br = /Edg\//.test(ua) ? 'Edge' : /OPR\//.test(ua) ? 'Opera' : /Firefox\//.test(ua) ? 'Firefox' : /Chrome\//.test(ua) ? 'Chrome' : /Safari\//.test(ua) ? 'Safari' : ''
  return [br, os].filter(Boolean).join(' · ') || ua.slice(0, 40)
}

export function SettingsPage(ctx: Ctx) {
  const { t, lang } = ctx
  const L = asLang(lang), s = S[L]
  const [tab, setTab] = useState<'account' | 'security' | 'prefs' | 'about'>('account')
  const tabs = [['account', s.tabAccount], ['security', s.tabSecurity], ['prefs', s.tabPrefs], ['about', s.tabAbout]] as const
  const p: P = { ...ctx, s, L }
  return (
    <div className="pg pa pa-settings" dir={lang === 'AR' ? 'rtl' : 'ltr'}>
      <header className="cx-sh cx-sh--page">
        <div className="cx-sh__lead"><span className="cx-sh__tick" /><h1 className="cx-sh__title">{t('settings')}</h1></div>
      </header>
      <div className="pa-seg">
        <div className="cx-segmented" role="tablist">
          {tabs.map(([id, label]) => <button key={id} role="tab" aria-selected={tab === id} data-stab={id} className="cx-segmented__item" onClick={() => setTab(id)}>{label}</button>)}
        </div>
      </div>
      <div className="pa-stack">
        {tab === 'account' && <AccountTab {...p} />}
        {tab === 'security' && <SecurityTab {...p} />}
        {tab === 'prefs' && <PreferencesTab lang={lang} setLang={ctx.setLang} L={L} />}
        {tab === 'about' && <AboutTab lang={lang} L={L} />}
      </div>
    </div>
  )
}

function AccountTab({ save, setSave, notify, cloud, s, L }: P) {
  const [bump, setBump] = useState(0)
  const raw: Info = readInfo(cloud)
  const auto = useMemo(detectRegion, [])
  const stored: Info = { ...raw, region: raw.region || auto } // nothing chosen yet: use the detected country
  const key = (cloud.email ?? '') + JSON.stringify(stored) + bump
  const [d, setD] = useState<Info>(stored)
  useEffect(() => { setD(stored) }, [key]) // eslint-disable-line react-hooks/exhaustive-deps
  const [busy, setBusy] = useState(false), [editing, setEditing] = useState(false)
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
    const next: Info = { name: d.name.trim().slice(0, 40), aka: d.aka.trim().slice(0, 30), bio: d.bio.trim().slice(0, 80), phone, birth: d.birth, region: d.region }
    setBusy(true)
    if (cloud.email) notify((await cloud.updateMeta(next)) ?? s.saved)
    else { try { localStorage.setItem(INFO_KEY, JSON.stringify(next)); notify(s.saved) } catch { notify(s.saveFail) } }
    setBump(b => b + 1)
    setBusy(false); setEditing(false)
  }
  const cancelEdit = () => { setD(stored); setEditing(false) }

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

      <section className={'st-card' + (editing ? '' : ' locked')}>
        <div className="st-head">
          <h3>{s.info}</h3>
          {!editing && <button type="button" className="st-edit" onClick={() => setEditing(true)} aria-label={s.edit} title={s.edit}>
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>
            <span>{s.edit}</span>
          </button>}
        </div>
        <div className="st-grid">
          <label><span>{s.name}</span><input disabled={!editing} value={d.name} maxLength={40} autoComplete="name" onChange={e => set('name')(e.target.value)} /></label>
          <label><span>AKA</span><input disabled={!editing} value={d.aka} maxLength={30} autoComplete="nickname" onChange={e => set('aka')(e.target.value)} /></label>
          <label className="wide"><span>{s.bio}</span><input disabled={!editing} value={d.bio} maxLength={80} onChange={e => set('bio')(e.target.value)} /></label>
          <label><span>{s.email}</span><input dir="ltr" disabled readOnly value={cloud.email ?? ''} placeholder={s.noEmail} /></label>
          <label><span>{s.phone}</span><input disabled={!editing} dir="ltr" type="tel" value={d.phone} maxLength={20} autoComplete="tel" onChange={e => set('phone')(e.target.value)} /></label>
          <label><span>{s.birth}</span><input disabled={!editing} type="date" value={d.birth} min="1900-01-01" max={today} autoComplete="bday" onChange={e => set('birth')(e.target.value)} /></label>
          <div className="wide st-field"><span>{s.region}</span>
            <RegionPicker value={d.region} options={regions} onPick={set('region')} s={s} disabled={!editing} />
            {editing && !raw.region && !!auto && d.region === auto && <small className="st-note">{s.autoNote}</small>}
          </div>
        </div>
        <p className="st-note">{cloud.email ? s.noteCloud : s.noteLocal}</p>
        {editing && <div className="st-btns">
          <button className="cx-btn cx-btn--primary" disabled={!dirty || busy} onClick={submit}>{s.save}</button>
          <button className="cx-btn cx-btn--ghost" disabled={busy} onClick={cancelEdit}>{s.cancel}</button>
        </div>}
      </section>

      <DataCard cloud={cloud} notify={notify} L={L} />

      <section className="st-card danger">
        <h3>{s.del}</h3>
        <p className="st-note">{cloud.email ? s.delCloud : s.delLocal}</p>
        {!askDel
          ? <button className="cx-btn cx-btn--danger" onClick={() => setAskDel(true)}>{s.del}</button>
          : <div className="st-confirm">
              <label><span>{s.delType.replace('{word}', s.word)}</span><input value={word} autoComplete="off" onChange={e => setWord(e.target.value)} /></label>
              <div className="st-btns">
                <button className="cx-btn cx-btn--danger" disabled={deleting || word.trim().toLowerCase() !== s.word.toLowerCase()} onClick={remove}>{s.delGo}</button>
                <button className="cx-btn cx-btn--ghost" disabled={deleting} onClick={() => { setAskDel(false); setWord('') }}>{s.cancel}</button>
              </div>
            </div>}
      </section>
    </>
  )
}

function SecurityTab({ notify, cloud, s, L }: P) {
  const [pw1, setPw1] = useState(''), [pw2, setPw2] = useState(''), [busy, setBusy] = useState(false)
  const okLen = pw1.length >= 8, okLet = /\p{L}/u.test(pw1), okNum = /\d/.test(pw1), okSym = /[^\p{L}\d\s]/u.test(pw1)
  if (!cloud.email) return <p className="st-empty">{s.needSignin}</p>
  const when = cloud.lastSignIn ? new Date(cloud.lastSignIn).toLocaleString(LOCALE[L], { dateStyle: 'medium', timeStyle: 'short' }) : ''
  const sendLink = async () => { setBusy(true); notify((await cloud.signIn(cloud.email!)) ?? s.linkSent); setBusy(false) }
  const savePass = async () => {
    if (pw1.length < 8) return notify(s.passShort)
    if (!(okLet && okNum && okSym)) return notify(s.passWeak)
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
      <EmailCard cloud={cloud} notify={notify} L={L} />

      <section className="st-card">
        <h3>{s.verify}</h3>
        {cloud.verified
          ? <p className="st-ok">✓ {s.verified}</p>
          : <><p className="st-note">{s.notVerified}</p><button className="cx-btn cx-btn--secondary" disabled={busy} onClick={sendLink}>{s.sendLink}</button></>}
      </section>

      <section className="st-card">
        <h3>{s.pass}</h3>
        <p className="st-note">{s.passInfo}</p>
        <div className="st-grid">
          <label><span>{s.newPass}</span><input type="password" autoComplete="new-password" value={pw1} onChange={e => setPw1(e.target.value)} /></label>
          <label><span>{s.confirmPass}</span><input type="password" autoComplete="new-password" value={pw2} onChange={e => setPw2(e.target.value)} /></label>
        </div>
        <div className="pw-req" aria-live="polite">
          <span>{s.reqT}</span>
          {([[okLen, s.reqLen], [okLet, s.reqLet], [okNum, s.reqNum], [okSym, s.reqSym]] as [boolean, string][]).map(([ok, label]) => <span key={label} className={ok ? 'ok' : ''}>{ok ? '✓' : '○'} {label}</span>)}
        </div>
        <button className="cx-btn cx-btn--primary" disabled={busy || !(okLen && okLet && okNum && okSym)} onClick={savePass}>{s.setPass}</button>
      </section>

      <section className="st-card">
        <h3>{s.devices}</h3>
        <div className="st-row">
          <div className="st-orb">💻</div>
          <div className="st-grow"><strong>{deviceName()}</strong><small>{s.thisDevice} · {s.activeNow}{when ? ` · ${s.lastSignIn}: ${when}` : ''}</small></div>
        </div>
        <p className="st-note">{s.devNote}</p>
        <button className="cx-btn cx-btn--secondary" disabled={busy} onClick={outOthers}>{s.outOthers}</button>
      </section>
    </>
  )
}
