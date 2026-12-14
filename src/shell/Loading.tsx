// Shown while a part of the app that loads on demand (a game, Settings, the legal text) is on its way.
// Look only: a calm ring in the brand colours. The word is read out by screen readers.
const WORD: Record<string, string> = { EN: 'Loading…', FR: 'Chargement…', ES: 'Cargando…', AR: 'جارٍ التحميل…' }

export function Loading({ lang, fill }: { lang: string; fill?: boolean }) {
  return (
    <div className={'cx-loading' + (fill ? ' cx-loading--fill' : '')} role="status" aria-live="polite" dir={lang === 'AR' ? 'rtl' : 'ltr'}>
      <span className="cx-loading__ring" aria-hidden="true" />
      <span className="cx-sr">{WORD[lang] ?? WORD.EN}</span>
    </div>
  )
}
