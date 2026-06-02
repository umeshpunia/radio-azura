import { Head } from '@inertiajs/react';
import { Globe, Check } from 'lucide-react';
import { useTranslation, AVAILABLE_LANGUAGES } from '@/hooks/use-translation';
import AppLayout from '@/layouts/app-layout';
import SettingsLayout from '@/layouts/settings/layout';

export default function LanguageSettings() {
    const { t, locale, setLocale } = useTranslation();

    return (
        <AppLayout breadcrumbs={[{ title: 'Settings', href: '/settings/profile' }, { title: 'Language', href: '/settings/language' }]}>
            <Head title="Language Settings" />
            <SettingsLayout>
                <div className="space-y-6">
                    <div>
                        <h2 className="text-lg font-semibold flex items-center gap-2">
                            <Globe className="h-5 w-5 text-primary" /> {t('language')} Settings
                        </h2>
                        <p className="text-sm text-muted-foreground mt-1">Choose your preferred interface language.</p>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                        {AVAILABLE_LANGUAGES.map((lang) => (
                            <button
                                key={lang.code}
                                onClick={() => setLocale(lang.code)}
                                className={`flex items-center justify-between p-4 rounded-xl border transition-all ${
                                    locale === lang.code
                                        ? 'border-primary bg-primary/5 ring-2 ring-primary/20'
                                        : 'border-border hover:border-primary/30 hover:bg-muted/30'
                                }`}
                            >
                                <div className="flex items-center gap-3">
                                    <div className="text-left">
                                        <p className="font-medium text-sm">{lang.name}</p>
                                        <p className="text-xs text-muted-foreground uppercase">{lang.code}</p>
                                    </div>
                                </div>
                                {locale === lang.code && (
                                    <Check className="h-5 w-5 text-primary" />
                                )}
                            </button>
                        ))}
                    </div>
                </div>
            </SettingsLayout>
        </AppLayout>
    );
}
