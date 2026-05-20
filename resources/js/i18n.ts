import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import ar from './locales/ar.json';
import en from './locales/en.json';
import es from './locales/es.json';
import fr from './locales/fr.json';
import he from './locales/he.json';

const savedLang = typeof window !== 'undefined' ? localStorage.getItem('language') || 'en' : 'en';

i18n.use(initReactI18next).init({
    resources: { en: { translation: en }, es: { translation: es }, fr: { translation: fr }, ar: { translation: ar }, he: { translation: he } },
    lng: savedLang,
    fallbackLng: 'en',
    interpolation: { escapeValue: false },
});

// Set document direction for RTL languages
const rtlLanguages = ['ar', 'he'];
if (typeof document !== 'undefined') {
    document.documentElement.dir = rtlLanguages.includes(savedLang) ? 'rtl' : 'ltr';
    i18n.on('languageChanged', (lng) => {
        document.documentElement.dir = rtlLanguages.includes(lng) ? 'rtl' : 'ltr';
        localStorage.setItem('language', lng);
    });
}

export default i18n;
export const LANGUAGES = [
    { code: 'en', name: 'English', flag: '🇺🇸' },
    { code: 'es', name: 'Español', flag: '🇪🇸' },
    { code: 'fr', name: 'Français', flag: '🇫🇷' },
    { code: 'ar', name: 'العربية', flag: '🇸🇦', rtl: true },
    { code: 'he', name: 'עברית', flag: '🇮🇱', rtl: true },
];
