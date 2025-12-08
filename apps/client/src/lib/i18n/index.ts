import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import HttpBackend from "i18next-http-backend";
import LanguageDetector from "i18next-browser-languagedetector";
import { apiPut } from "@lib/api";

export const supportedLanguages = ["en", "es"] as const;
export type SupportedLanguage = (typeof supportedLanguages)[number];

export const languageNames: Record<SupportedLanguage, string> = {
  en: "English",
  es: "Español",
};

i18n
  .use(HttpBackend)
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    fallbackLng: "en",
    supportedLngs: supportedLanguages,
    debug: import.meta.env.DEV,

    ns: ["common", "auth", "sidebar", "account", "projects", "editor", "start", "pages"],
    defaultNS: "common",

    interpolation: {
      escapeValue: false, // React already escapes
    },

    backend: {
      loadPath: "/locales/{{lng}}/{{ns}}.json",
    },

    detection: {
      order: ["localStorage", "navigator", "htmlTag"],
      caches: ["localStorage"],
      lookupLocalStorage: "i18nextLng",
    },

    react: {
      useSuspense: true,
    },
  });

export default i18n;

/**
 * Change the current language and persist it
 * If saveToServer is true, will also save to user's DB record
 */
export async function changeLanguage(
  lng: SupportedLanguage,
  saveToServer = false
): Promise<void> {
  await i18n.changeLanguage(lng);
  document.documentElement.lang = lng;

  if (saveToServer) {
    try {
      await apiPut("/user/locale", { locale: lng });
    } catch (error) {
      console.error("[i18n] Failed to save language preference to server:", error);
    }
  }
}

/**
 * Get the current language
 */
export function getCurrentLanguage(): SupportedLanguage {
  const lng = i18n.language;
  if (supportedLanguages.includes(lng as SupportedLanguage)) {
    return lng as SupportedLanguage;
  }
  // Handle cases like "es-AR" -> "es"
  const baseLng = lng.split("-")[0];
  if (supportedLanguages.includes(baseLng as SupportedLanguage)) {
    return baseLng as SupportedLanguage;
  }
  return "en";
}
