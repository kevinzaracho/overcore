import { Alert, ScrollArea, Stack } from "@mantine/core";
import { useMemo } from "react";
import { useParams } from "react-router";
import { useTranslation } from "react-i18next";
import { ModalEditJSON } from "./components/ModalEditJSON";
import { ThemeEditorHeader } from "./ThemeEditorHeader";
import { ThemeEditorPanel } from "./ThemeEditorPanel";
import { ThemeEditorProvider } from "./context/ThemeEditorProvider";
import { ThemeEditorSkeleton } from "./ThemeEditorSkeleton";
import { useThemeEditorState } from "./hooks/useThemeEditorState";

export function ThemeEditorSidebar() {
  const { t } = useTranslation("editor");
  const { projectId, themeId } = useParams<{
    projectId: string;
    themeId: string;
  }>();

  const {
    queryThemeEditor,
    mutationUpdateTheme,
    themeData,
    effectiveThemeData,
    updateTheme,
    saveTheme,
    isWorking,
    isDirty,
    isSaving,
    saveError,
    previewTheme,
    clearPreview,
    expandedSections,
    toggleSection,
    expandAll,
    collapseAll,
    isExpanded,
    jsonModalOpened,
    openJsonModal,
    closeJsonModal,
    undo,
    redo,
    canUndo,
    canRedo,
  } = useThemeEditorState(themeId);

  const panel = useMemo(() => {
    if (!themeId) {
      return (
        <Alert color="red" title={t("missingTheme")}>
          {t("noThemeIdMessage")}
        </Alert>
      );
    }

    if (queryThemeEditor.isError) {
      return (
        <Alert color="red" title={t("themeError")}>
          {(queryThemeEditor.error as Error)?.message ??
            t("unableToLoadTheme")}
        </Alert>
      );
    }

    if (queryThemeEditor.isPending) {
      return <ThemeEditorSkeleton />;
    }

    return <ThemeEditorPanel />;
  }, [
    queryThemeEditor.isError,
    queryThemeEditor.error,
    queryThemeEditor.isPending,
    t,
    themeId,
  ]);

  const contextValue = useMemo(
    () => ({
      themeId,
      themeData,
      effectiveThemeData,
      queryThemeEditor,
      mutationUpdateTheme,
      isWorking,
      updateTheme,
      saveTheme,
      isDirty,
      isSaving,
      saveError,
      previewTheme,
      clearPreview,
      expandedSections,
      toggleSection,
      expandAll,
      collapseAll,
      isExpanded,
      openJsonModal,
      undo,
      redo,
      canUndo,
      canRedo,
    }),
    [
      themeId,
      themeData,
      effectiveThemeData,
      queryThemeEditor,
      mutationUpdateTheme,
      isWorking,
      updateTheme,
      saveTheme,
      isDirty,
      isSaving,
      saveError,
      previewTheme,
      clearPreview,
      expandedSections,
      toggleSection,
      expandAll,
      collapseAll,
      isExpanded,
      openJsonModal,
      undo,
      redo,
      canUndo,
      canRedo,
    ]
  );

  return (
    <ThemeEditorProvider value={contextValue}>
      <ScrollArea w="100%" h="100%" overscrollBehavior="contain">
        <Stack p="md" gap="md">
          <ThemeEditorHeader
            projectId={projectId!}
            themeId={themeId!}
            expandedSections={expandedSections}
            onExpandAll={expandAll}
            onCollapseAll={collapseAll}
          />

          {panel}
        </Stack>
      </ScrollArea>

      <ModalEditJSON
        opened={jsonModalOpened}
        onClose={closeJsonModal}
        themeData={themeData}
        mutationUpdateTheme={mutationUpdateTheme}
      />
    </ThemeEditorProvider>
  );
}
