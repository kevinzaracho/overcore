import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import HttpBackend from "i18next-http-backend";
import LanguageDetector from "i18next-browser-languagedetector";
import { apiPut } from "@lib/api";
import { queryClient } from "@providers/query/client";
import {
  supportedLanguages,
  type SupportedLanguage,
  languageNames,
  parseLanguage,
} from "@overcore/shared/constants";

export { supportedLanguages, type SupportedLanguage, languageNames, parseLanguage };

i18n
  .use(HttpBackend)
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    fallbackLng: "en",
    supportedLngs: supportedLanguages,
    load: "languageOnly", // Use "es" instead of "es-AR"
    debug: false,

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
  console.log("[i18n] changeLanguage called:", { lng, saveToServer });
  await i18n.changeLanguage(lng);
  document.documentElement.lang = lng;

  if (saveToServer) {
    try {
      console.log("[i18n] Saving to server...");
      await apiPut("/user/locale", { locale: lng });
      console.log("[i18n] Saved to server successfully");
      // Invalidate session query to sync the new locale and prevent resync from old value
      queryClient.invalidateQueries({ queryKey: ["session-user"] });
    } catch (error) {
      console.error("[i18n] Failed to save language preference to server:", error);
    }
  }
}

/**
 * Get the current language
 */
export function getCurrentLanguage(): SupportedLanguage {
  return parseLanguage(i18n.language);
}
