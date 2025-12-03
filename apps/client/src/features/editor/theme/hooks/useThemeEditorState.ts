import { useCallback, useMemo, useState } from "react";
import { useDisclosure } from "@mantine/hooks";
import { MantineThemeOverride } from "@shared/schemas";
import { MutationUpdateTheme } from "../api/MutationUpdateTheme";
import { ALL_THEME_SECTIONS, ThemeSection } from "../types";
import { useQueryThemeEditor } from "./useQueryThemeEditor";

export function useThemeEditorState(themeId: string | undefined) {
  const { queryThemeEditor } = useQueryThemeEditor({ themeId });
  const { mutationUpdateTheme } = MutationUpdateTheme();

  // Modal state for JSON editor
  const [jsonModalOpened, { open: openJsonModal, close: closeJsonModal }] =
    useDisclosure(false);

  const isWorking =
    queryThemeEditor.isPending ||
    queryThemeEditor.isFetching ||
    mutationUpdateTheme.isPending;

  const themeData = useMemo(() => {
    return (queryThemeEditor.data?.json ?? null) as MantineThemeOverride | null;
  }, [queryThemeEditor.data]);

  const updateTheme = useCallback(
    (
      updater:
        | Partial<MantineThemeOverride>
        | ((prev: MantineThemeOverride) => Partial<MantineThemeOverride>)
    ) => {
      const currentData = themeData ?? {};
      const newData =
        typeof updater === "function"
          ? { ...currentData, ...updater(currentData as MantineThemeOverride) }
          : { ...currentData, ...updater };

      mutationUpdateTheme.mutate({ json: newData });
    },
    [themeData, mutationUpdateTheme]
  );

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
    updateTheme,
    isWorking,
    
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
  };
}
