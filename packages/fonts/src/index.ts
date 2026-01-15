/**
 * @overcore/fonts
 *
 * Centralized font loading utilities for Overcore.
 * Provides both pure functions and React hooks for loading fonts from Fontsource.
 *
 * Usage:
 *
 * // Pure function (no React)
 * import { loadFont, fetchFont, injectFontFace } from "@overcore/fonts";
 * const family = await loadFont("inter");
 *
 * // React hooks
 * import { useFont, useFonts, useTemplateFont } from "@overcore/fonts";
 * const { family, isLoading } = useFont("inter");
 */

// Types
export type { FontSource, FontFromList } from "./types";

// Core functions (no React)
export {
  fetchFont,
  injectFontFace,
  loadFont,
  getFontFamilyCss,
  isFontInjected,
  clearFontCache,
} from "./core";

// React hooks
export {
  useFontById,
  useInjectFont,
  useFont,
  useFonts,
  useTemplateFont,
  brandFont,
  useBrandFont,
} from "./hooks";
