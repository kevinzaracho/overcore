import { Alert, ScrollArea, Stack } from "@mantine/core";
import { useMemo } from "react";
import { useParams, useSearchParams } from "react-router";
import { useTranslation } from "react-i18next";
import { ModalEditJSON } from "./components/ModalEditJSON";
import { ThemeEditorHeader } from "./ThemeEditorHeader";
import { ThemeEditorHeaderLocal } from "./ThemeEditorHeaderLocal";
import { ThemeEditorPanel } from "./ThemeEditorPanel";
import { ThemeEditorProvider } from "./context/ThemeEditorProvider";
import { ThemeEditorSkeleton } from "./ThemeEditorSkeleton";
import { useThemeEditorState } from "./hooks/useThemeEditorState";
import { useLocalThemeEditorState } from "./hooks/useLocalThemeEditorState";

export function ThemeEditorSidebar() {
  const { t } = useTranslation("editor");
  const { projectId, themeId } = useParams<{
    projectId: string;
    themeId: string;
  }>();
  const [searchParams] = useSearchParams();
  const isLocalProject = searchParams.get("local") === "true";

  // Use the appropriate hook based on project type
  const serverState = useThemeEditorState(isLocalProject ? undefined : themeId);
  const localState = useLocalThemeEditorState(
    isLocalProject ? projectId : undefined,
    isLocalProject ? themeId : undefined
  );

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
  } = isLocalProject ? localState : serverState;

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
          {isLocalProject ? (
            <ThemeEditorHeaderLocal
              projectId={projectId!}
              themeId={themeId!}
              expandedSections={expandedSections}
              onExpandAll={expandAll}
              onCollapseAll={collapseAll}
            />
          ) : (
            <ThemeEditorHeader
              projectId={projectId!}
              themeId={themeId!}
              expandedSections={expandedSections}
              onExpandAll={expandAll}
              onCollapseAll={collapseAll}
            />
          )}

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
