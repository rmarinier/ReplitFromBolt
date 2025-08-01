import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

// Import translation files
import enTranslations from './locales/en.json';
import frTranslations from './locales/fr.json';
import itTranslations from './locales/it.json';
import deTranslations from './locales/de.json';
import elTranslations from './locales/el.json';
import hiTranslations from './locales/hi.json';
import arTranslations from './locales/ar.json';

const resources = {
  en: { translation: enTranslations },
  fr: { translation: frTranslations },
  it: { translation: itTranslations },
  de: { translation: deTranslations },
  el: { translation: elTranslations },
  hi: { translation: hiTranslations },
  ar: { translation: arTranslations },
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'fr', // langue de secours également modifiée
    detection: {
      order: ['localStorage', 'navigator', 'htmlTag'],
      caches: ['localStorage'],
      lookupLocalStorage: 'i18nextLng'
    },
    interpolation: {
      escapeValue: false,
    },
  });

export default i18n;