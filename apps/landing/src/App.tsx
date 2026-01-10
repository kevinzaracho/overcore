import { useState } from "react";
import {
  MantineProvider,
  createTheme,
  mergeMantineTheme,
  DEFAULT_THEME,
} from "@mantine/core";
import { ModalsProvider } from "@mantine/modals";
import "@mantine/core/styles.css";

import { themeTemplates, type ThemeTemplate } from "@overcore/templates";
import { useTemplateFont } from "@overcore/fonts";

import { Header } from "./components/Header";
import { Hero } from "./sections/Hero";
import { Features } from "./sections/Features";
import { ComponentShowcase } from "./sections/ComponentShowcase";
import { Audience } from "./sections/Audience";
import { TechStack } from "./sections/TechStack";
import { CTA } from "./sections/CTA";
import { Footer } from "./components/Footer";

// Filter out "custom" template (no actual theme) for landing
const landingTemplates = themeTemplates.filter((t) => t.id !== "custom");

// Build the active theme from template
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

export function App() {
  const [activeTemplateId, setActiveTemplateId] = useState("mantine-default");
  const activeTemplate =
    landingTemplates.find((t) => t.id === activeTemplateId) ?? landingTemplates[0];

  // Get font ID from template and load it
  const fontId =
    typeof activeTemplate.theme?.fontFamily === "string"
      ? activeTemplate.theme.fontFamily
      : undefined;
  const { fontFamilyCss } = useTemplateFont(fontId);

  // Build theme with loaded font
  const theme = buildTheme(activeTemplate, fontFamilyCss);

  return (
    <MantineProvider defaultColorScheme="dark" theme={theme}>
      <ModalsProvider>
        <Header />
        <main>
          <Hero />
          <Features />
          <ComponentShowcase
            templates={landingTemplates}
            activeTemplateId={activeTemplateId}
            onTemplateChange={setActiveTemplateId}
          />
          <Audience />
          <TechStack />
          <CTA />
        </main>
        <Footer />
      </ModalsProvider>
    </MantineProvider>
  );
}
