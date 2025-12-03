import { Alert, ScrollArea, Stack } from "@mantine/core";
import { useMemo } from "react";
import { useParams } from "react-router";
import { ModalEditJSON } from "./components/ModalEditJSON";
import { ThemeEditorHeader } from "./ThemeEditorHeader";
import { ThemeEditorPanel } from "./ThemeEditorPanel";
import { ThemeEditorProvider } from "./context/ThemeEditorProvider";
import { ThemeEditorSkeleton } from "./ThemeEditorSkeleton";
import { useThemeEditorState } from "./hooks/useThemeEditorState";

export function ThemeEditorSidebar() {
  const { projectId, themeId } = useParams<{
    projectId: string;
    themeId: string;
  }>();

  const {
    queryThemeEditor,
    mutationUpdateTheme,
    themeData,
    updateTheme,
    isWorking,
    expandedSections,
    toggleSection,
    expandAll,
    collapseAll,
    isExpanded,
    jsonModalOpened,
    openJsonModal,
    closeJsonModal,
  } = useThemeEditorState(themeId);

  const panel = useMemo(() => {
    if (!themeId) {
      return (
        <Alert color="red" title="Missing theme">
          Unable to find a theme identifier in the URL. This should not happen.
        </Alert>
      );
    }

    if (queryThemeEditor.isError) {
      return (
        <Alert color="red" title="Theme error">
          {(queryThemeEditor.error as Error)?.message ??
            "Unable to load this theme."}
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
    themeId,
  ]);

  const contextValue = useMemo(
    () => ({
      themeId,
      themeData,
      queryThemeEditor,
      mutationUpdateTheme,
      isWorking,
      updateTheme,
      expandedSections,
      toggleSection,
      expandAll,
      collapseAll,
      isExpanded,
      openJsonModal,
    }),
    [
      themeId,
      themeData,
      queryThemeEditor,
      mutationUpdateTheme,
      isWorking,
      updateTheme,
      expandedSections,
      toggleSection,
      expandAll,
      collapseAll,
      isExpanded,
      openJsonModal,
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
