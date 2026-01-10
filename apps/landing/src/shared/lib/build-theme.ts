/**
 * Build Mantine theme from template
 * 
 * Creates a Mantine theme by merging template configuration with loaded fonts.
 */

import {
  createTheme,
  mergeMantineTheme,
  DEFAULT_THEME,
  type MantineTheme,
} from "@mantine/core";
import type { ThemeTemplate } from "@overcore/templates";

/**
 * Build a complete Mantine theme from a template and font family CSS
 */
export function buildTheme(template: ThemeTemplate, fontFamilyCss: string): MantineTheme {
  // Base theme with font
  const baseTheme = createTheme({
    fontFamily: fontFamilyCss,
    headings: {
      fontFamily: fontFamilyCss,
    },
  });

  // If template has no theme (like mantine-default), just use base
  if (!template.theme) {
    return mergeMantineTheme(DEFAULT_THEME, baseTheme);
  }

  // Merge template theme with loaded font
  return mergeMantineTheme(DEFAULT_THEME, {
    ...template.theme,
    fontFamily: fontFamilyCss,
    headings: {
      ...template.theme.headings,
      fontFamily: fontFamilyCss,
    },
  });
}
