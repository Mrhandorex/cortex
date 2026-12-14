import React, { Suspense } from 'react'
import './cssOrder'
import ReactDOM from 'react-dom/client'
import App from './App'
import './styles.css'

// Design-system preview (Phase 1): shown only at the address ending in #design-system.
// It is loaded on demand, so the normal app and its pages are unchanged.
const Showcase = React.lazy(() => import('./design/Showcase'))
const showDesignSystem = typeof location !== 'undefined' && location.hash === '#design-system'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    {showDesignSystem ? <Suspense fallback={null}><Showcase /></Suspense> : <App />}
  </React.StrictMode>,
)

// Installable app + offline play (production only, so local development is never cached).
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => { navigator.serviceWorker.register('/sw.js').catch(() => { /* not critical */ }) })
}

// Ask the browser to keep this site's data (including the saved sign-in) instead of clearing it when space is short.
try { void navigator.storage?.persist?.() } catch { /* not supported */ }
