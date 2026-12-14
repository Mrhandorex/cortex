import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { asLang } from './legalMeta'

// "Install the app" button, shown in every browser (unless CORTEX already runs as an installed app).
// Chrome / Edge / Android can install with one tap; every other browser gets a short how-to for its own menu.

type Evt = Event & { prompt: () => Promise<void> }
type Kind = 'ios' | 'android' | 'desktop' | 'safari' | 'firefox'

const T = {
  EN: {
    btn: 'Install the app', title: 'Install CORTEX', close: 'Close',
    ios: ['Tap the Share button (the square with an arrow) in your browser.', 'Scroll down and choose “Add to Home Screen”.', 'Tap “Add”. CORTEX opens like an app.'],
    android: ['Open the browser menu (⋮).', 'Choose “Install app” or “Add to Home screen”.', 'Confirm. CORTEX opens like an app.'],
    desktop: ['Click the install icon at the end of the address bar, or open the ⋮ menu and choose “Install CORTEX”.', 'Confirm. CORTEX opens in its own window.'],
    safari: ['In the menu bar, choose File, then “Add to Dock”.', 'CORTEX opens in its own window.'],
    firefox: ['Firefox on computers can’t install apps. Open this page in Chrome or Edge to install it, or press Ctrl+D to bookmark it.'],
  },
  FR: {
    btn: 'Installer l’application', title: 'Installer CORTEX', close: 'Fermer',
    ios: ['Touchez le bouton Partager (le carré avec une flèche) dans votre navigateur.', 'Faites défiler et choisissez « Sur l’écran d’accueil ».', 'Touchez « Ajouter ». CORTEX s’ouvre comme une application.'],
    android: ['Ouvrez le menu du navigateur (⋮).', 'Choisissez « Installer l’application » ou « Ajouter à l’écran d’accueil ».', 'Confirmez. CORTEX s’ouvre comme une application.'],
    desktop: ['Cliquez sur l’icône d’installation au bout de la barre d’adresse, ou ouvrez le menu ⋮ et choisissez « Installer CORTEX ».', 'Confirmez. CORTEX s’ouvre dans sa propre fenêtre.'],
    safari: ['Dans la barre des menus, choisissez Fichier, puis « Ajouter au Dock ».', 'CORTEX s’ouvre dans sa propre fenêtre.'],
    firefox: ['Firefox sur ordinateur ne peut pas installer d’applications. Ouvrez cette page dans Chrome ou Edge pour l’installer, ou appuyez sur Ctrl+D pour l’ajouter aux favoris.'],
  },
  ES: {
    btn: 'Instalar la app', title: 'Instalar CORTEX', close: 'Cerrar',
    ios: ['Toca el botón Compartir (el cuadrado con una flecha) en tu navegador.', 'Desplázate y elige «Añadir a pantalla de inicio».', 'Toca «Añadir». CORTEX se abre como una app.'],
    android: ['Abre el menú del navegador (⋮).', 'Elige «Instalar app» o «Añadir a la pantalla de inicio».', 'Confirma. CORTEX se abre como una app.'],
    desktop: ['Haz clic en el icono de instalación al final de la barra de direcciones, o abre el menú ⋮ y elige «Instalar CORTEX».', 'Confirma. CORTEX se abre en su propia ventana.'],
    safari: ['En la barra de menús, elige Archivo y luego «Añadir al Dock».', 'CORTEX se abre en su propia ventana.'],
    firefox: ['Firefox en ordenador no puede instalar apps. Abre esta página en Chrome o Edge para instalarla, o pulsa Ctrl+D para guardarla en favoritos.'],
  },
  AR: {
    btn: 'ثبّت التطبيق', title: 'تثبيت CORTEX', close: 'إغلاق',
    ios: ['اضغط على زر المشاركة (المربع الذي يخرج منه سهم) في المتصفح.', 'مرّر للأسفل واختر «إضافة إلى الشاشة الرئيسية».', 'اضغط «إضافة». يفتح CORTEX كأنه تطبيق.'],
    android: ['افتح قائمة المتصفح (⋮).', 'اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».', 'أكّد. يفتح CORTEX كأنه تطبيق.'],
    desktop: ['اضغط على أيقونة التثبيت في نهاية شريط العنوان، أو افتح قائمة ⋮ واختر «تثبيت CORTEX».', 'أكّد. يفتح CORTEX في نافذته الخاصة.'],
    safari: ['من شريط القوائم اختر File ثم «Add to Dock».', 'يفتح CORTEX في نافذته الخاصة.'],
    firefox: ['متصفح Firefox على الحاسوب لا يثبّت التطبيقات. افتح هذه الصفحة في Chrome أو Edge لتثبيتها، أو اضغط Ctrl+D لحفظها في المفضلة.'],
  },
}

// Is CORTEX running as an installed app? Any app-like display mode counts (standalone, fullscreen, minimal-ui, window controls), plus the iOS flag and the Android app referrer.
const runsAsApp = () => {
  try {
    return ['standalone', 'fullscreen', 'minimal-ui', 'window-controls-overlay'].some(m => window.matchMedia(`(display-mode: ${m})`).matches)
      || (navigator as Navigator & { standalone?: boolean }).standalone === true
      || document.referrer.startsWith('android-app://')
  } catch { return false }
}
// Remembered on this device: once the app has been opened as an app (or the browser reported the install), the button stays hidden
// in the browser too, on systems where the browser and the installed app share their storage (Chrome, Edge, Android).
const FLAG = 'cortex-installed'
const flag = (v?: boolean) => {
  try { if (v === true) localStorage.setItem(FLAG, '1'); else if (v === false) localStorage.removeItem(FLAG); return localStorage.getItem(FLAG) === '1' } catch { return false }
}
const standalone = () => { if (runsAsApp()) { flag(true); return true } return flag() }

const kindOf = (): Kind => {
  const ua = navigator.userAgent
  if (/iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) return 'ios'
  if (/Android/i.test(ua)) return 'android'
  if (/Firefox\//.test(ua)) return 'firefox'
  if (/Safari\//.test(ua) && !/Chrome\/|Chromium\/|Edg\/|OPR\//.test(ua)) return 'safari'
  return 'desktop'
}

export function InstallButton({ lang }: { lang: string }) {
  const L = asLang(lang), s = T[L]
  const [evt, setEvt] = useState<Evt | null>(null)
  const [installed, setInstalled] = useState(standalone)
  const [help, setHelp] = useState(false)
  useEffect(() => {
    // The browser offers the install only while the app is NOT installed: forget an old "installed" mark.
    const on = (e: Event) => { e.preventDefault(); setEvt(e as Evt); if (!runsAsApp()) { flag(false); setInstalled(false) } }
    const done = () => { flag(true); setEvt(null); setInstalled(true); setHelp(false) }
    const mq = window.matchMedia?.('(display-mode: standalone)')
    const mode = () => { if (runsAsApp()) done() }
    mq?.addEventListener?.('change', mode)
    // Chrome and Edge can say whether CORTEX is installed on this device.
    const nav = navigator as Navigator & { getInstalledRelatedApps?: () => Promise<{ platform: string }[]> }
    nav.getInstalledRelatedApps?.().then(apps => {
      if (apps.length) { flag(true); setInstalled(true) } // an empty answer proves nothing, so it never un-hides the button
    }).catch(() => undefined)
    window.addEventListener('beforeinstallprompt', on)
    window.addEventListener('appinstalled', done)
    return () => { window.removeEventListener('beforeinstallprompt', on); window.removeEventListener('appinstalled', done); mq?.removeEventListener?.('change', mode) }
  }, [])
  if (installed) return null
  const click = () => {
    if (evt) { evt.prompt().catch(() => setHelp(true)).finally(() => setEvt(null)) } // one-tap install where the browser allows it
    else setHelp(true)
  }
  const steps = s[kindOf()]
  return (
    <>
      <button className="install-button" onClick={click}>⬇ {s.btn}</button>
      {help && createPortal(
        <div className="auth-scrim" onClick={() => setHelp(false)}>
          <div className="auth-card" dir={L === 'AR' ? 'rtl' : 'ltr'} role="dialog" aria-modal="true" onClick={e => e.stopPropagation()}>
            <button className="auth-x" onClick={() => setHelp(false)} aria-label={s.close}>✕</button>
            <h3>{s.title}</h3>
            <ol className="inst-steps">{steps.map((x, i) => <li key={i}>{x}</li>)}</ol>
            <button className="cx-btn cx-btn--primary" onClick={() => setHelp(false)}>{s.close}</button>
          </div>
        </div>, document.body)}
    </>
  )
}
