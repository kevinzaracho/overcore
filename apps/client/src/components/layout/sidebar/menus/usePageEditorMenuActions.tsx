/**
 * Hook for accessing page editor actions in the menu
 * 
 * This hook provides the state and actions needed by PageEditorMenu
 * without requiring the component to be inside the PageEditorContext.
 */

import { useCallback, useMemo } from "react";
import { useDisclosure } from "@mantine/hooks";
import { usePageEditorStore } from "@features/pages/store/pageEditorStore";
import { usePageEditorHistory } from "@features/pages/store/usePageEditorHistory";
import { useMutationUpdatePage } from "@features/pages/api/mutationsPages";
import { openModalRenamePage } from "@features/pages/components/openModalRenamePage";
import { openModalDeletePage } from "@features/pages/components/openModalDeletePage";
import { GenericHistoryDrawer } from "@components/common/GenericHistoryPanel";
import { useQueryPageHistory, useMutationRestorePageHistory } from "@features/pages/api/historyApi";
import type { PageHistoryEntry } from "@shared/schemas";

interface UsePageEditorMenuActionsProps {
  projectId: string;
  pageId: string;
  pageName: string;
  isLocalProject?: boolean;
}

export function usePageEditorMenuActions({
  projectId,
  pageId,
  pageName,
  isLocalProject,
}: UsePageEditorMenuActionsProps) {
  // Get state from store
  const nodesJson = usePageEditorStore((state) => state.nodesJson);
  const isDirty = usePageEditorStore((state) => state.isDirty);
  const markAsSaved = usePageEditorStore((state) => state.markAsSaved);

  // History (undo/redo)
  const { undo, redo, canUndo, canRedo } = usePageEditorHistory();

  // Mutations
  const updatePageMutation = useMutationUpdatePage();

  // History drawer
  const [historyOpened, { open: openHistory, close: closeHistory }] = useDisclosure(false);

  // Derived state
  const isSaving = updatePageMutation.isPending;
  const saveError = updatePageMutation.error;

  // Actions
  const savePage = useCallback(async () => {
    if (!nodesJson || !pageId || isLocalProject) return;

    await updatePageMutation.mutateAsync({
      pageId,
      projectId,
      nodesJson,
    });
    markAsSaved();
  }, [nodesJson, pageId, projectId, isLocalProject, updatePageMutation, markAsSaved]);

  const handleRename = useCallback(() => {
    openModalRenamePage(pageId, pageName, projectId);
  }, [pageId, pageName, projectId]);

  const handleDelete = useCallback(() => {
    openModalDeletePage(pageId, pageName, projectId);
  }, [pageId, pageName, projectId]);

  // History drawer config
  const historyConfig = useMemo(() => ({
    entityId: pageId,
    entityIdField: "pageId" as const,
    useQuery: useQueryPageHistory,
    useRestoreMutation: useMutationRestorePageHistory,
    createRestoreParams: (entityId: string, historyId: string) => ({
      pageId: entityId,
      historyId,
    }),
  }), [pageId]);

  // Return rendered JSX element instead of a component function to avoid
  // unmount/remount on every render of the consumer
  const historyDrawerElement = (
    <GenericHistoryDrawer<PageHistoryEntry, { pageId: string; historyId: string }>
      opened={historyOpened}
      onClose={closeHistory}
      config={historyConfig}
    />
  );

  return {
    // State
    isDirty,
    isSaving,
    saveError,
    canUndo,
    canRedo,
    historyOpened,
    // Actions
    savePage,
    undo,
    redo,
    handleRename,
    handleDelete,
    openHistory,
    closeHistory,
    // Elements
    historyDrawerElement,
  };
}
