import { useState, useCallback } from 'react';

// Import all language files
import en from '@/lang/en.json';
import fr from '@/lang/fr.json';
import de from '@/lang/de.json';
import es from '@/lang/es.json';
import it from '@/lang/it.json';
import pt from '@/lang/pt.json';
import nl from '@/lang/nl.json';
import ru from '@/lang/ru.json';
import ja from '@/lang/ja.json';
import zh from '@/lang/zh.json';
import ko from '@/lang/ko.json';

const translations: Record<string, Record<string, string>> = { en, fr, de, es, it, pt, nl, ru, ja, zh, ko };

export const AVAILABLE_LANGUAGES = [
    { code: 'en', name: 'English' },
    { code: 'fr', name: 'Français' },
    { code: 'de', name: 'Deutsch' },
    { code: 'es', name: 'Español' },
    { code: 'it', name: 'Italiano' },
    { code: 'pt', name: 'Português' },
    { code: 'nl', name: 'Nederlands' },
    { code: 'ru', name: 'Русский' },
    { code: 'ja', name: '日本語' },
    { code: 'zh', name: '中文' },
    { code: 'ko', name: '한국어' },
];

function getStoredLocale(): string {
    if (typeof window !== 'undefined') {
        return localStorage.getItem('locale') || 'en';
    }
    return 'en';
}

export function useTranslation() {
    const [locale, setLocaleState] = useState(getStoredLocale);

    const setLocale = useCallback((code: string) => {
        setLocaleState(code);
        localStorage.setItem('locale', code);
    }, []);

    const t = useCallback((key: string): string => {
        return translations[locale]?.[key] || translations['en']?.[key] || key;
    }, [locale]);

    return { t, locale, setLocale, languages: AVAILABLE_LANGUAGES };
}
