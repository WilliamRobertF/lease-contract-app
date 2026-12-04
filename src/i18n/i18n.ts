import i18n, { t } from "i18next";
import { initReactI18next } from "react-i18next";
import AsyncStorage from '@react-native-async-storage/async-storage';
import en from "./en.json";
import pt from "./pt.json";
import es from "./es.json";

const resources = {
  en: { translation: en },
  pt: { translation: pt },
  es: { translation: es },
};

const LANGUAGE_STORAGE_KEY = '@lease_app_language';
const SUPPORTED_LANGUAGES = ['pt', 'en', 'es'];

let deviceLanguage = 'pt';

const applyLanguage = async (language: string) => {
  const normalized = SUPPORTED_LANGUAGES.includes(language) ? language : 'pt';
  deviceLanguage = normalized;

  if (i18n.language !== normalized) {
    await i18n.changeLanguage(normalized);
  }
};

const initializeLanguage = async () => {
  try {
    const savedLanguage = await AsyncStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (savedLanguage) {
      await applyLanguage(savedLanguage);
      return;
    }
  } catch (error) {
    console.error('Error reading saved language:', error);
  }

  try {
    const navLang = (typeof navigator !== 'undefined' && (navigator as any).language) ||
      (typeof Intl !== 'undefined' && Intl?.DateTimeFormat()?.resolvedOptions()?.locale);
    if (navLang) {
      await applyLanguage(String(navLang).split('-')[0]);
    }
  } catch {
    await applyLanguage('pt');
  }
};

i18n.use(initReactI18next).init({
  resources,
  lng: deviceLanguage,
  fallbackLng: "en",
  interpolation: {
    escapeValue: false,
  },
});

export const saveLanguage = async (lang: string) => {
  try {
    await AsyncStorage.setItem(LANGUAGE_STORAGE_KEY, lang);
    await i18n.changeLanguage(lang);
  } catch (error) {
    console.error('Error saving language:', error);
  }
};

initializeLanguage();

export default i18n;
