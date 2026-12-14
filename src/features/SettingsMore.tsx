import { useEffect, useState } from 'react'
import type { Cloud } from './cloud'
import type { Ctx } from './Sections'
import { asLang, CONTACT_EMAIL } from './legalMeta'
import { InstallButton } from './Install'
import { canVibrate, feedback, usePrefs } from './prefs'

// Settings extras: Compete name, e-mail change, my data, Preferences tab and About tab.
type Lang4 = ReturnType<typeof asLang>

const EN = {
  nameT: 'Compete name', nameInfo: 'The name other players see in the daily ranking. 3 to 16 characters, one change per day.', nameLabel: 'Name in the ranking', nameSave: 'Save name', nameSaved: 'Name updated.',
  nameSign: 'Sign in to choose your Compete name.', nameLen: 'The name must be 3 to 16 characters.', nameChars: 'This name contains characters that are not allowed.', nameReserved: 'This name is reserved.',
  nameTaken: 'This name is already taken.', nameWait: 'You can change your name once a day.',
  mailT: 'E-mail address', mailChange: 'Change e-mail', mailNew: 'New e-mail address', mailSend: 'Send confirmation', mailBad: 'Enter a valid e-mail address.', mailSame: 'This is already your address.',
  mailSent: 'Check your inbox and open the confirmation link to finish the change. If a message also arrives at the old address, confirm it too.', cancel: 'Cancel',
  dataT: 'My data', dataInfo: 'Download a copy of what CORTEX holds about you, or clear the data stored on this device.', dataDl: 'Download my data', dataDone: 'Your data was downloaded.',
  dataClear: 'Clear data on this device', dataClearInfo: 'Removes the progress, coins and settings stored in this browser. Your account is not deleted.', dataClearYes: 'Yes, clear this device',
  prefT: 'Preferences', sound: 'Sounds', soundInfo: 'Short sounds when you finish a game or buy an item.', vib: 'Vibration', vibInfo: 'A short vibration at the same moments.', vibNo: 'Not supported by this browser (iPhone does not allow it).',
  motion: 'Reduce motion', motionInfo: 'Fewer animations. Your device’s own setting is also respected.', language: 'Language', prefNote: 'These preferences are saved on this device only.',
  aboutT: 'About CORTEX', version: 'Version', contact: 'Contact', contactInfo: 'Questions, feedback or data requests.', report: 'Report a problem', reportSubject: 'CORTEX problem report',
  legal: 'Legal', privacy: 'Privacy policy', terms: 'Terms of use', noContact: 'A contact address will be added soon.',
}
type Str = typeof EN
const M: Record<Lang4, Str> = {
  EN,
  FR: {
    nameT: 'Nom en Compétition', nameInfo: 'Le nom que les autres joueurs voient dans le classement du jour. 3 à 16 caractères, un changement par jour.', nameLabel: 'Nom dans le classement', nameSave: 'Enregistrer le nom', nameSaved: 'Nom mis à jour.',
    nameSign: 'Connectez-vous pour choisir votre nom en Compétition.', nameLen: 'Le nom doit comporter de 3 à 16 caractères.', nameChars: 'Ce nom contient des caractères non autorisés.', nameReserved: 'Ce nom est réservé.',
    nameTaken: 'Ce nom est déjà pris.', nameWait: 'Vous pouvez changer de nom une fois par jour.',
    mailT: 'Adresse e-mail', mailChange: 'Changer l’e-mail', mailNew: 'Nouvelle adresse e-mail', mailSend: 'Envoyer la confirmation', mailBad: 'Saisissez une adresse e-mail valide.', mailSame: 'C’est déjà votre adresse.',
    mailSent: 'Vérifiez votre boîte de réception et ouvrez le lien de confirmation pour finaliser le changement. Si un message arrive aussi à l’ancienne adresse, confirmez-le aussi.', cancel: 'Annuler',
    dataT: 'Mes données', dataInfo: 'Téléchargez une copie de ce que CORTEX conserve sur vous, ou effacez les données stockées sur cet appareil.', dataDl: 'Télécharger mes données', dataDone: 'Vos données ont été téléchargées.',
    dataClear: 'Effacer les données de cet appareil', dataClearInfo: 'Supprime la progression, les pièces et les réglages stockés dans ce navigateur. Votre compte n’est pas supprimé.', dataClearYes: 'Oui, effacer cet appareil',
    prefT: 'Préférences', sound: 'Sons', soundInfo: 'De courts sons quand vous terminez une partie ou achetez un objet.', vib: 'Vibration', vibInfo: 'Une courte vibration aux mêmes moments.', vibNo: 'Non pris en charge par ce navigateur (l’iPhone ne le permet pas).',
    motion: 'Réduire les animations', motionInfo: 'Moins d’animations. Le réglage de votre appareil est aussi respecté.', language: 'Langue', prefNote: 'Ces préférences sont enregistrées uniquement sur cet appareil.',
    aboutT: 'À propos de CORTEX', version: 'Version', contact: 'Contact', contactInfo: 'Questions, retours ou demandes concernant vos données.', report: 'Signaler un problème', reportSubject: 'Signalement d’un problème CORTEX',
    legal: 'Mentions légales', privacy: 'Politique de confidentialité', terms: 'Conditions d’utilisation', noContact: 'Une adresse de contact sera ajoutée prochainement.',
  },
  ES: {
    nameT: 'Nombre en Competir', nameInfo: 'El nombre que ven los demás jugadores en la clasificación del día. De 3 a 16 caracteres, un cambio al día.', nameLabel: 'Nombre en la clasificación', nameSave: 'Guardar nombre', nameSaved: 'Nombre actualizado.',
    nameSign: 'Inicia sesión para elegir tu nombre en Competir.', nameLen: 'El nombre debe tener de 3 a 16 caracteres.', nameChars: 'Este nombre contiene caracteres no permitidos.', nameReserved: 'Este nombre está reservado.',
    nameTaken: 'Este nombre ya está en uso.', nameWait: 'Puedes cambiar tu nombre una vez al día.',
    mailT: 'Correo electrónico', mailChange: 'Cambiar correo', mailNew: 'Nuevo correo electrónico', mailSend: 'Enviar confirmación', mailBad: 'Introduce un correo válido.', mailSame: 'Ya es tu dirección.',
    mailSent: 'Revisa tu bandeja de entrada y abre el enlace de confirmación para terminar el cambio. Si también llega un mensaje a la dirección anterior, confírmalo también.', cancel: 'Cancelar',
    dataT: 'Mis datos', dataInfo: 'Descarga una copia de lo que CORTEX guarda sobre ti, o borra los datos guardados en este dispositivo.', dataDl: 'Descargar mis datos', dataDone: 'Tus datos se han descargado.',
    dataClear: 'Borrar datos de este dispositivo', dataClearInfo: 'Elimina el progreso, las monedas y los ajustes guardados en este navegador. Tu cuenta no se elimina.', dataClearYes: 'Sí, borrar este dispositivo',
    prefT: 'Preferencias', sound: 'Sonidos', soundInfo: 'Sonidos breves al terminar una partida o comprar un objeto.', vib: 'Vibración', vibInfo: 'Una vibración breve en los mismos momentos.', vibNo: 'Este navegador no lo admite (el iPhone no lo permite).',
    motion: 'Reducir movimiento', motionInfo: 'Menos animaciones. También se respeta el ajuste de tu dispositivo.', language: 'Idioma', prefNote: 'Estas preferencias se guardan solo en este dispositivo.',
    aboutT: 'Acerca de CORTEX', version: 'Versión', contact: 'Contacto', contactInfo: 'Preguntas, comentarios o solicitudes sobre tus datos.', report: 'Informar de un problema', reportSubject: 'Informe de problema de CORTEX',
    legal: 'Legal', privacy: 'Política de privacidad', terms: 'Condiciones de uso', noContact: 'Pronto se añadirá una dirección de contacto.',
  },
  AR: {
    nameT: 'اسمك في المنافسة', nameInfo: 'الاسم الذي يراه اللاعبون الآخرون في ترتيب اليوم. من 3 إلى 16 حرفًا، وتغيير واحد في اليوم.', nameLabel: 'الاسم في الترتيب', nameSave: 'حفظ الاسم', nameSaved: 'تم تحديث الاسم.',
    nameSign: 'سجّل الدخول لتختار اسمك في المنافسة.', nameLen: 'يجب أن يكون الاسم من 3 إلى 16 حرفًا.', nameChars: 'يحتوي هذا الاسم على رموز غير مسموحة.', nameReserved: 'هذا الاسم محجوز.',
    nameTaken: 'هذا الاسم مستخدم بالفعل.', nameWait: 'يمكنك تغيير اسمك مرة واحدة في اليوم.',
    mailT: 'البريد الإلكتروني', mailChange: 'تغيير البريد', mailNew: 'البريد الإلكتروني الجديد', mailSend: 'إرسال التأكيد', mailBad: 'أدخل بريدًا إلكترونيًا صالحًا.', mailSame: 'هذا هو بريدك الحالي بالفعل.',
    mailSent: 'افتح بريدك واضغط رابط التأكيد لإتمام التغيير. وإن وصلتك رسالة على البريد القديم فأكّدها أيضًا.', cancel: 'إلغاء',
    dataT: 'بياناتي', dataInfo: 'نزّل نسخة مما يحتفظ به CORTEX عنك، أو امسح البيانات المحفوظة على هذا الجهاز.', dataDl: 'تنزيل بياناتي', dataDone: 'تم تنزيل بياناتك.',
    dataClear: 'مسح بيانات هذا الجهاز', dataClearInfo: 'يحذف التقدم والعملات والإعدادات المحفوظة في هذا المتصفح. حسابك لا يُحذف.', dataClearYes: 'نعم، امسح هذا الجهاز',
    prefT: 'التفضيلات', sound: 'الأصوات', soundInfo: 'أصوات قصيرة عند إنهاء لعبة أو شراء عنصر.', vib: 'الاهتزاز', vibInfo: 'اهتزاز قصير في اللحظات نفسها.', vibNo: 'غير مدعوم في هذا المتصفح (الآيفون لا يسمح به).',
    motion: 'تقليل الحركة', motionInfo: 'حركات أقل. ويُراعى أيضًا إعداد جهازك.', language: 'اللغة', prefNote: 'تُحفظ هذه التفضيلات على هذا الجهاز فقط.',
    aboutT: 'حول CORTEX', version: 'الإصدار', contact: 'التواصل', contactInfo: 'أسئلة أو ملاحظات أو طلبات تخص بياناتك.', report: 'الإبلاغ عن مشكلة', reportSubject: 'بلاغ عن مشكلة في CORTEX',
    legal: 'قانوني', privacy: 'سياسة الخصوصية', terms: 'شروط الاستخدام', noContact: 'سيُضاف عنوان للتواصل قريبًا.',
  },
}

const RESERVED = /^(admin|moderator|support|staff|official|cortex)/i
// Same rules as set_username on the server (supabase/profile_name.sql); the server stays the judge.
const checkName = (raw: string): 'nameLen' | 'nameChars' | 'nameReserved' | null => {
  const n = raw.trim().replace(/\s+/g, ' ')
  const len = Array.from(n).length
  if (len < 3 || len > 16) return 'nameLen'
  if (/[<>&"`\\\u0000-\u001f\u007f]/.test(n)) return 'nameChars'
  if (RESERVED.test(n)) return 'nameReserved'
  return null
}
const nameError = (msg: string, s: Str) =>
  /already taken/.test(msg) ? s.nameTaken : /once a day/.test(msg) ? s.nameWait : /3 to 16/.test(msg) ? s.nameLen : /not allowed/.test(msg) ? s.nameChars : /reserved/.test(msg) ? s.nameReserved : msg

export function NameCard({ cloud, notify, L }: { cloud: Cloud; notify: (m: string) => void; L: Lang4 }) {
  const s = M[L]
  const [v, setV] = useState(cloud.username ?? ''), [busy, setBusy] = useState(false)
  useEffect(() => { setV(cloud.username ?? '') }, [cloud.username])
  if (!cloud.email) return <section className="st-card"><h3>{s.nameT}</h3><p className="st-note">{s.nameSign}</p></section>
  const dirty = v.trim().replace(/\s+/g, ' ') !== (cloud.username ?? '')
  const save = async () => {
    const bad = checkName(v)
    if (bad) return notify(s[bad])
    setBusy(true)
    const err = await cloud.setUsername(v.trim().replace(/\s+/g, ' '))
    notify(err ? nameError(err, s) : s.nameSaved)
    setBusy(false)
  }
  return (
    <section className="st-card">
      <h3>{s.nameT}</h3>
      <p className="st-note">{s.nameInfo}</p>
      <label className="st-field"><span>{s.nameLabel}</span><input value={v} maxLength={20} autoComplete="nickname" onChange={e => setV(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && dirty && !busy) save() }} /></label>
      <button className="cx-btn cx-btn--primary" disabled={!dirty || busy} onClick={save}>{s.nameSave}</button>
    </section>
  )
}

export function EmailCard({ cloud, notify, L }: { cloud: Cloud; notify: (m: string) => void; L: Lang4 }) {
  const s = M[L]
  const [open, setOpen] = useState(false), [v, setV] = useState(''), [busy, setBusy] = useState(false)
  const send = async () => {
    const e = v.trim().toLowerCase()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) return notify(s.mailBad)
    if (e === (cloud.email ?? '').toLowerCase()) return notify(s.mailSame)
    setBusy(true)
    const err = await cloud.changeEmail(e)
    setBusy(false)
    if (err) return notify(err)
    notify(s.mailSent); setOpen(false); setV('')
  }
  return (
    <section className="st-card">
      <h3>{s.mailT}</h3>
      <p className="st-note" dir="ltr">{cloud.email}</p>
      {!open
        ? <button className="cx-btn cx-btn--secondary" onClick={() => setOpen(true)}>{s.mailChange}</button>
        : <>
            <label className="st-field"><span>{s.mailNew}</span><input dir="ltr" type="email" value={v} autoComplete="email" autoFocus onChange={e => setV(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && !busy) send() }} /></label>
            <div className="st-actions">
              <button className="cx-btn cx-btn--primary" disabled={busy} onClick={send}>{s.mailSend}</button>
              <button className="cx-btn cx-btn--secondary" onClick={() => { setOpen(false); setV('') }}>{s.cancel}</button>
            </div>
          </>}
    </section>
  )
}

export function DataCard({ cloud, notify, L }: { cloud: Cloud; notify: (m: string) => void; L: Lang4 }) {
  const s = M[L]
  const [ask, setAsk] = useState(false), [busy, setBusy] = useState(false)
  const download = async () => {
    setBusy(true)
    const device: Record<string, unknown> = {}
    try {
      for (const k of Object.keys(localStorage)) {
        if (!k.startsWith('cortex-') || k === 'cortex-photo') continue // the photo is a large picture, not part of the export
        try { device[k] = JSON.parse(localStorage.getItem(k) || 'null') } catch { device[k] = localStorage.getItem(k) }
      }
    } catch { /* storage unavailable */ }
    const account = cloud.email ? { email: cloud.email, details: cloud.meta, ...(await cloud.exportData().catch(() => ({}))) } : null
    const blob = new Blob([JSON.stringify({ app: 'CORTEX', exportedAt: new Date().toISOString(), account, device }, null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob); a.download = `cortex-data-${new Date().toISOString().slice(0, 10)}.json`
    document.body.appendChild(a); a.click(); a.remove()
    setTimeout(() => URL.revokeObjectURL(a.href), 4000)
    setBusy(false); notify(s.dataDone)
  }
  const clear = () => {
    try { Object.keys(localStorage).filter(k => k.startsWith('cortex-')).forEach(k => localStorage.removeItem(k)) } catch { /* storage unavailable */ }
    location.reload()
  }
  return (
    <section className="st-card">
      <h3>{s.dataT}</h3>
      <p className="st-note">{s.dataInfo}</p>
      <div className="st-actions">
        <button className="cx-btn cx-btn--secondary" disabled={busy} onClick={download}>{s.dataDl}</button>
        {!ask && <button className="cx-btn cx-btn--secondary" onClick={() => setAsk(true)}>{s.dataClear}</button>}
      </div>
      {ask && (
        <div className="st-confirm">
          <p className="st-note">{s.dataClearInfo}</p>
          <div className="st-actions">
            <button className="cx-btn cx-btn--danger" onClick={clear}>{s.dataClearYes}</button>
            <button className="cx-btn cx-btn--secondary" onClick={() => setAsk(false)}>{s.cancel}</button>
          </div>
        </div>
      )}
    </section>
  )
}

const LANGS = [['EN', 'English'], ['FR', 'Français'], ['ES', 'Español'], ['AR', 'العربية']] as const

function Switch({ on, onChange, label, disabled }: { on: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean }) {
  return <button type="button" role="switch" aria-checked={on} aria-label={label} disabled={disabled} className="cx-switch" onClick={() => onChange(!on)} />
}

export function PreferencesTab({ lang, setLang, L }: { lang: string; setLang: (l: string) => void; L: Lang4 }) {
  const s = M[L]
  const [p, set] = usePrefs()
  const vib = canVibrate()
  return (
    <section className="st-card">
      <h3>{s.prefT}</h3>
      <div className="st-pref"><div><strong>{s.sound}</strong><small>{s.soundInfo}</small></div>
        <Switch on={p.sound} label={s.sound} onChange={v => { set({ sound: v }); if (v) setTimeout(() => feedback('done'), 30) }} /></div>
      <div className="st-pref"><div><strong>{s.vib}</strong><small>{vib ? s.vibInfo : s.vibNo}</small></div>
        <Switch on={p.vibrate && vib} disabled={!vib} label={s.vib} onChange={v => { set({ vibrate: v }); if (v) setTimeout(() => feedback('done'), 30) }} /></div>
      <div className="st-pref"><div><strong>{s.motion}</strong><small>{s.motionInfo}</small></div>
        <Switch on={p.reduceMotion} label={s.motion} onChange={v => set({ reduceMotion: v })} /></div>
      <div className="st-pref"><div><strong>{s.language}</strong></div>
        <select className="st-select" value={lang} aria-label={s.language} onChange={e => setLang(e.target.value)}>
          {LANGS.map(([c, n]) => <option key={c} value={c}>{n}</option>)}
        </select></div>
      <p className="st-note">{s.prefNote}</p>
    </section>
  )
}

const APP_VERSION = '0.1.0'

export function AboutTab({ lang, L }: { lang: string; L: Lang4 }) {
  const s = M[L]
  const mail = (subject?: string) => `mailto:${CONTACT_EMAIL}${subject ? `?subject=${encodeURIComponent(subject)}` : ''}`
  return (
    <>
      <section className="st-card">
        <h3>{s.aboutT}</h3>
        <p className="st-note">THINK. SOLVE. COMPETE.</p>
        <p className="st-note">{s.version} <b dir="ltr">{APP_VERSION}</b></p>
        <InstallButton lang={lang} />
      </section>
      <section className="st-card">
        <h3>{s.contact}</h3>
        <p className="st-note">{s.contactInfo}</p>
        {CONTACT_EMAIL
          ? <div className="st-actions">
              <a className="cx-btn cx-btn--secondary" href={mail()}>{CONTACT_EMAIL}</a>
              <a className="cx-btn cx-btn--secondary" href={mail(s.reportSubject)}>{s.report}</a>
            </div>
          : <p className="st-note">{s.noContact}</p>}
      </section>
      <section className="st-card">
        <h3>{s.legal}</h3>
        <div className="st-actions">
          <a className="cx-btn cx-btn--secondary" href="#privacy">{s.privacy}</a>
          <a className="cx-btn cx-btn--secondary" href="#terms">{s.terms}</a>
        </div>
      </section>
    </>
  )
}
