/**
 * Default theme configuration stripped of non-serializable properties.
 * Used as the base theme for new projects and as a fallback.
 */
import {
  DEFAULT_THEME as DEFAULT_THEME_ORIGINAL,
  MantineTheme as MantineThemeOriginal,
} from "@mantine/core";

/**
 * Serializable subset of MantineTheme.
 * Excludes variantColorResolver and components which contain functions.
 */
export type MantineTheme = Omit<
  MantineThemeOriginal,
  "variantColorResolver" | "components"
>;

/**
 * Default Mantine theme with non-serializable properties removed.
 * Safe to use with JSON serialization (localStorage, IndexedDB, API calls).
 */
export const DEFAULT_THEME: MantineTheme = (() => {
  const { variantColorResolver: _vcr, components: _c, ...theme } =
    DEFAULT_THEME_ORIGINAL;
  return theme;
})();
