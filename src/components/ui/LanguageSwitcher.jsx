import { Languages } from 'lucide-react';
import { useTranslation } from '../../i18n/useTranslation';
import { cn } from '../../utils/cn';

export default function LanguageSwitcher({ className }) {
  const { locale, setLocale, loading, t } = useTranslation();

  const toggleLocale = () => {
    setLocale(locale === 'ar' ? 'en' : 'ar');
  };

  return (
    <button
      onClick={toggleLocale}
      disabled={loading}
      title={t('common.language')}
      className={cn(
        'flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium',
        'text-text-muted hover:text-white hover:bg-secondary transition-colors cursor-pointer',
        'disabled:opacity-50 disabled:cursor-wait',
        className
      )}
    >
      <Languages size={16} />
      <span>{locale === 'ar' ? t('common.switchToEnglish') : t('common.switchToArabic')}</span>
    </button>
  );
}
