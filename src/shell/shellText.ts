// Words used only by the app shell (navigation, More sheet). The page texts stay where they are.
export type ShellLang = 'EN' | 'FR' | 'ES' | 'AR'

export const SHELL: Record<ShellLang, { home: string; more: string; daily: string; close: string; main: string; tabs: string; version: string }> = {
  EN: { home: 'Home', more: 'More', daily: 'DAILY', close: 'Close', main: 'Main navigation', tabs: 'Tabs', version: 'CORTEX v0.1.0 · Preview' },
  FR: { home: 'Accueil', more: 'Plus', daily: 'DU JOUR', close: 'Fermer', main: 'Navigation principale', tabs: 'Onglets', version: 'CORTEX v0.1.0 · Aperçu' },
  ES: { home: 'Inicio', more: 'Más', daily: 'DIARIO', close: 'Cerrar', main: 'Navegación principal', tabs: 'Pestañas', version: 'CORTEX v0.1.0 · Vista previa' },
  AR: { home: 'الرئيسية', more: 'المزيد', daily: 'يومي', close: 'إغلاق', main: 'التنقل الرئيسي', tabs: 'علامات التبويب', version: 'CORTEX v0.1.0 · معاينة' },
}

export const shellLang = (lang: string): ShellLang => (lang === 'FR' || lang === 'ES' || lang === 'AR' ? lang : 'EN')

// Shorter words for the narrow phone tab bar and the tablet rail, where a long name would wrap onto two lines.
export const SHORT: Partial<Record<ShellLang, Record<string, string>>> = {
  AR: { Profile: 'ملفي' },
}
