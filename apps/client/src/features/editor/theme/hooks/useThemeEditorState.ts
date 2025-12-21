import { useCallback, useEffect, useState } from "react";
import { useDisclosure } from "@mantine/hooks";
import { MantineThemeOverride } from "@shared/schemas";
import { MutationUpdateTheme } from "../api/MutationUpdateTheme";
import { ALL_THEME_SECTIONS, ThemeSection } from "../types";
import { useQueryThemeEditor } from "./useQueryThemeEditor";
import { useThemeEditorStore } from "../store/themeEditorStore";
import { useThemeEditorHistory } from "./useThemeEditorHistory";
import { useThemeEditorKeyboard } from "./useThemeEditorKeyboard";

export function useThemeEditorState(themeId: string | undefined) {
  const { queryThemeEditor } = useQueryThemeEditor({ themeId });
  const { mutationUpdateTheme } = MutationUpdateTheme();
  
  // Local store for undo/redo and preview
  const store = useThemeEditorStore();
  
  // Undo/redo history
  const { undo: undoBase, redo: redoBase, canUndo, canRedo, clearHistory } = useThemeEditorHistory();

  // Wrap undo/redo to clear preview first
  const undo = useCallback(() => {
    store.clearPreviewOverrides();
    undoBase();
  }, [store, undoBase]);

  const redo = useCallback(() => {
    store.clearPreviewOverrides();
    redoBase();
  }, [store, redoBase]);

  // Modal state for JSON editor
  const [jsonModalOpened, { open: openJsonModal, close: closeJsonModal }] =
    useDisclosure(false);

  const isWorking =
    queryThemeEditor.isPending ||
    queryThemeEditor.isFetching ||
    mutationUpdateTheme.isPending;

  // Sync server data to local store when query completes
  useEffect(() => {
    if (queryThemeEditor.data && themeId) {
      const serverData = queryThemeEditor.data.json as MantineThemeOverride | null;
      // Only update if this is a new theme or initial load
      if (store.currentThemeId !== themeId) {
        store.setCurrentTheme(themeId, serverData);
        clearHistory(); // Clear history when switching themes
      }
    }
  }, [queryThemeEditor.data, themeId, store, clearHistory]);

  // Clear store when unmounting
  useEffect(() => {
    return () => {
      store.clearCurrentTheme();
      clearHistory();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Use local store data (with undo/redo support)
  const themeData = store.themeData;
  
  // Effective theme data with preview overrides applied
  const effectiveThemeData = store.getEffectiveThemeData();

  const updateTheme = useCallback(
    (
      updater:
        | Partial<MantineThemeOverride>
        | ((prev: MantineThemeOverride) => Partial<MantineThemeOverride>)
    ) => {
      // Update local store first (for undo/redo)
      store.updateThemeData(updater);
      
      // Then sync to server
      const currentData = store.themeData ?? {};
      const newData =
        typeof updater === "function"
          ? { ...currentData, ...updater(currentData as MantineThemeOverride) }
          : { ...currentData, ...updater };

      mutationUpdateTheme.mutate({ json: newData });
    },
    [store, mutationUpdateTheme]
  );

  // Preview functions - apply changes visually without committing
  const previewTheme = useCallback(
    (overrides: Partial<MantineThemeOverride>) => {
      store.setPreviewOverrides(overrides);
    },
    [store]
  );

  const clearPreview = useCallback(() => {
    store.clearPreviewOverrides();
  }, [store]);

  // Register keyboard shortcuts
  useThemeEditorKeyboard({
    undo,
    redo,
    canUndo,
    canRedo,
  });

  // Expanded sections state
  const [expandedSections, setExpandedSections] = useState<ThemeSection[]>([
    ...ALL_THEME_SECTIONS,
  ]);

  const toggleSection = useCallback((section: ThemeSection) => {
    setExpandedSections((prev) =>
      prev.includes(section)
        ? prev.filter((s) => s !== section)
        : [...prev, section]
    );
  }, []);

  const expandAll = useCallback(() => {
    setExpandedSections([...ALL_THEME_SECTIONS]);
  }, []);

  const collapseAll = useCallback(() => {
    setExpandedSections([]);
  }, []);

  const isExpanded = useCallback(
    (section: ThemeSection) => expandedSections.includes(section),
    [expandedSections]
  );

  return {
    // Query & mutation
    queryThemeEditor,
    mutationUpdateTheme,
    
    // Theme data
    themeData,
    effectiveThemeData,
    updateTheme,
    isWorking,
    
    // Preview functions
    previewTheme,
    clearPreview,
    
    // Sections
    expandedSections,
    toggleSection,
    expandAll,
    collapseAll,
    isExpanded,
    
    // JSON modal
    jsonModalOpened,
    openJsonModal,
    closeJsonModal,
    
    // Undo/Redo
    undo,
    redo,
    canUndo,
    canRedo,
  };
}
