/**
 * Template Provider
 * 
 * Manages the active theme template for the landing page.
 */

import { useState, useMemo, type ReactNode } from "react";
import {
  MantineProvider,
  createTheme,
  mergeMantineTheme,
  DEFAULT_THEME,
} from "@mantine/core";
import { themeTemplates, type ThemeTemplate } from "@overcore/templates";
import { useTemplateFont } from "@overcore/fonts";
import { TemplateContext, type TemplateContextValue } from "./use-template-context";

// Filter out "custom" template (no actual theme) for landing
const landingTemplates = themeTemplates.filter((t) => t.id !== "custom");

/**
 * Build the active theme from template
 */
function buildTheme(template: ThemeTemplate, fontFamilyCss: string) {
  // Base theme
  const baseTheme = createTheme({
    fontFamily: fontFamilyCss,
    headings: {
      fontFamily: fontFamilyCss,
    },
  });

  // If template has no theme (like mantine-default), just use base
  if (!template.theme) {
    return baseTheme;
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

interface TemplateProviderProps {
  children: ReactNode;
}

export function TemplateProvider({ children }: TemplateProviderProps) {
  const [activeTemplateId, setActiveTemplateId] = useState("mantine-default");
  
  const activeTemplate = useMemo(
    () => landingTemplates.find((t) => t.id === activeTemplateId) ?? landingTemplates[0],
    [activeTemplateId]
  );

  // Get font ID from template and load it
  const fontId =
    typeof activeTemplate.theme?.fontFamily === "string"
      ? activeTemplate.theme.fontFamily
      : undefined;
  const { fontFamilyCss } = useTemplateFont(fontId);

  // Build theme with loaded font
  const theme = useMemo(
    () => buildTheme(activeTemplate, fontFamilyCss),
    [activeTemplate, fontFamilyCss]
  );

  const contextValue = useMemo<TemplateContextValue>(
    () => ({
      templates: landingTemplates,
      activeTemplateId,
      activeTemplate,
      onTemplateChange: setActiveTemplateId,
    }),
    [activeTemplateId, activeTemplate]
  );

  return (
    <TemplateContext.Provider value={contextValue}>
      <MantineProvider defaultColorScheme="auto" theme={theme}>
        {children}
      </MantineProvider>
    </TemplateContext.Provider>
  );
}
