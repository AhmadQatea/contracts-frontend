import { create } from 'zustand';
import arTranslations from '../i18n/locales/ar';
import { localeApi } from '../api/localeApi';

const applyDocumentLocale = (locale, systemName) => {
  document.documentElement.lang = locale;
  document.documentElement.dir = locale === 'ar' ? 'rtl' : 'ltr';
  document.title = `A2Z Solutions - ${systemName}`;
};

export const useLocaleStore = create((set, get) => ({
  locale: 'ar',
  translations: arTranslations,
  loading: false,

  /**
   * Switch locale. Arabic loads from local bundle.
   * Other locales (e.g. en) are fetched via API with local fallback.
   */
  setLocale: async (locale) => {
    if (locale === get().locale && !get().loading) return;

    if (locale === 'ar') {
      applyDocumentLocale('ar', arTranslations.common.systemName);
      set({ locale: 'ar', translations: arTranslations, loading: false });
      return;
    }

    set({ loading: true });
    try {
      const translations = await localeApi.fetchTranslations(locale);
      applyDocumentLocale(locale, translations.common?.systemName || 'Contract Management System');
      set({ locale, translations, loading: false });
    } catch {
      set({ loading: false });
    }
  },

  init: () => {
    const { locale, translations } = get();
    applyDocumentLocale(locale, translations.common?.systemName);
  },
}));
