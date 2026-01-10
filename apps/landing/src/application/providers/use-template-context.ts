/**
 * Template Context Hook
 * 
 * Hook to access the template context.
 */

import { createContext, useContext } from "react";
import type { ThemeTemplate } from "@overcore/templates";

export interface TemplateContextValue {
  templates: ThemeTemplate[];
  activeTemplateId: string;
  activeTemplate: ThemeTemplate;
  onTemplateChange: (templateId: string) => void;
}

export const TemplateContext = createContext<TemplateContextValue | null>(null);

export function useTemplateContext() {
  const context = useContext(TemplateContext);
  if (!context) {
    throw new Error("useTemplateContext must be used within TemplateProvider");
  }
  return context;
}
