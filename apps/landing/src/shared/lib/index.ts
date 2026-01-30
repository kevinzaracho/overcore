/**
 * Shared library exports
 */

export { 
  staggerContainerVariants, 
  fadeUpItemVariants, 
  createStaggerContainer,
} from "./animation-variants";

export {
  default as i18n,
  changeLanguage,
  getCurrentLanguage,
  supportedLanguages,
  languageNames,
  parseLanguage,
  type SupportedLanguage,
} from "./i18n";
