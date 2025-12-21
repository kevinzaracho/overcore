import { createContext, useContext } from "react";
import { UseMutationResult, UseQueryResult } from "@tanstack/react-query";
import { MantineThemeOverride } from "@shared/schemas";
import { ThemeSection } from "../types";

export interface ThemeEditorContextValue {
  themeId: string | undefined;
  themeData: MantineThemeOverride | null;
  queryThemeEditor: UseQueryResult<
    { name: string; json: MantineThemeOverride | null },
    Error
  >;
  mutationUpdateTheme: UseMutationResult<
    unknown,
    Error,
    { json: unknown },
    unknown
  >;
  isWorking: boolean;
  updateTheme: (
    updater:
      | Partial<MantineThemeOverride>
      | ((prev: MantineThemeOverride) => Partial<MantineThemeOverride>)
  ) => void;
  // Expanded sections state
  expandedSections: ThemeSection[];
  toggleSection: (section: ThemeSection) => void;
  expandAll: () => void;
  collapseAll: () => void;
  isExpanded: (section: ThemeSection) => boolean;
  // JSON modal
  openJsonModal: () => void;
  // Undo/Redo
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
}

export const ThemeEditorContext = createContext<ThemeEditorContextValue | null>(null);

export function useThemeEditorContext(): ThemeEditorContextValue {
  const context = useContext(ThemeEditorContext);
  if (!context) {
    throw new Error(
      "useThemeEditorContext must be used within a ThemeEditorProvider"
    );
  }
  return context;
}
