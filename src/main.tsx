import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './styles.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode><App /></React.StrictMode>,
)

// Installable app + offline play (production only, so local development is never cached).
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => { navigator.serviceWorker.register('/sw.js').catch(() => { /* not critical */ }) })
}

// Ask the browser to keep this site's data (including the saved sign-in) instead of clearing it when space is short.
try { void navigator.storage?.persist?.() } catch { /* not supported */ }
