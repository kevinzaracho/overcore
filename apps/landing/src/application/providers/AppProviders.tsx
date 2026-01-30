/**
 * App Providers Component
 * 
 * Wraps the app with all necessary providers.
 */

import type { ReactNode } from "react";
import { ModalsProvider } from "@mantine/modals";
import "@mantine/core/styles.css";

import { TemplateProvider } from "./TemplateContext";
import { I18nProvider } from "./I18nProvider";

// Import i18n configuration (initializes i18next)
import "@/shared/lib/i18n";

interface AppProvidersProps {
  children: ReactNode;
}

/**
 * Inner providers that don't need QueryClient
 * QueryClient is provided at the main.tsx level for proper initialization
 */
export function AppProviders({ children }: AppProvidersProps) {
  return (
    <I18nProvider>
      <TemplateProvider>
        <ModalsProvider>
          {children}
        </ModalsProvider>
      </TemplateProvider>
    </I18nProvider>
  );
}
