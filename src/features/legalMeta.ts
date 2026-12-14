// Small shared bits of the legal pages (language helper, link labels, contact address).
// They live apart from the long Privacy/Terms text so that every page can use them without loading that text.
export type Lang = 'EN' | 'FR' | 'ES' | 'AR'

export const CONTACT_EMAIL = '' // the address players write to for questions and data deletion
export const LEGAL_UPDATED = '2026-12-09'

export const LEGAL_LINKS: Record<Lang, { privacy: string; terms: string; accept: string }> = {
  EN: { privacy: 'Privacy', terms: 'Terms', accept: 'By signing in you accept the' },
  FR: { privacy: 'Confidentialité', terms: 'Conditions', accept: 'En vous connectant, vous acceptez les' },
  ES: { privacy: 'Privacidad', terms: 'Términos', accept: 'Al iniciar sesión aceptas los' },
  AR: { privacy: 'الخصوصية', terms: 'الشروط', accept: 'بتسجيل الدخول فإنك توافق على' },
}

export const asLang = (l: string): Lang => (['EN', 'FR', 'ES', 'AR'].includes(l) ? l : 'EN') as Lang
