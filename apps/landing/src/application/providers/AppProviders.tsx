/**
 * App Providers Component
 * 
 * Wraps the app with all necessary providers.
 */

import type { ReactNode } from "react";
import { ModalsProvider } from "@mantine/modals";
import "@mantine/core/styles.css";

import { TemplateProvider } from "./TemplateContext";

interface AppProvidersProps {
  children: ReactNode;
}

/**
 * Inner providers that don't need QueryClient
 * QueryClient is provided at the main.tsx level for proper initialization
 */
export function AppProviders({ children }: AppProvidersProps) {
  return (
    <TemplateProvider>
      <ModalsProvider>
        {children}
      </ModalsProvider>
    </TemplateProvider>
  );
}
