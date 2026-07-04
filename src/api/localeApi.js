import api from './axios';
import enFallback from '../i18n/locales/en';

/**
 * Fetches translations from the backend API.
 * Falls back to local en.js when API is unavailable (frontend-only phase).
 *
 * Expected API response: GET /api/locale/:lang → { translations: { ... } }
 */
export const localeApi = {
  fetchTranslations: async (lang) => {
    try {
      const { data } = await api.get(`/locale/${lang}`);
      return data.translations ?? data;
    } catch {
      if (lang === 'en') return enFallback;
      throw new Error(`Translations not available for: ${lang}`);
    }
  },
};
