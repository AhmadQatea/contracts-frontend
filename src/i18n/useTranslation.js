import { useCallback } from 'react';
import { useLocaleStore } from '../store/localeStore';

function getNestedValue(obj, path) {
  return path.split('.').reduce((acc, key) => acc?.[key], obj);
}

function interpolate(str, params = {}) {
  if (typeof str !== 'string') return str;
  return Object.entries(params).reduce(
    (result, [key, value]) => result.replace(new RegExp(`\\{\\{${key}\\}\\}`, 'g'), value),
    str
  );
}

export function useTranslation() {
  const { locale, translations, setLocale, loading } = useLocaleStore();

  const t = useCallback(
    (key, params) => {
      const value = getNestedValue(translations, key);
      if (value === undefined) return key;
      return interpolate(value, params);
    },
    [translations]
  );

  const dir = locale === 'ar' ? 'rtl' : 'ltr';

  return { t, locale, setLocale, loading, dir, isRtl: dir === 'rtl' };
}
