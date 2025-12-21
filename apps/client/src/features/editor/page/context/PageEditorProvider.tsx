import { ReactNode, useCallback, useEffect } from "react";
import { useParams, useSearchParams } from "react-router";
import { PageEditorContext, PageEditorContextValue } from "./PageEditorContext";
import { usePageEditorStore } from "@features/pages/store/pageEditorStore";
import { usePageEditorHistory } from "@features/pages/store/usePageEditorHistory";
import { useQueryPageDetails } from "@features/pages/api/queryPageDetails";
import { useMutationUpdatePage } from "@features/pages/api/mutationsPages";
import { usePageEditorKeyboard } from "../hooks/usePageEditorKeyboard";
import { notifications } from "@mantine/notifications";
import type { PageNode, PageSettings } from "@shared/schemas";

/**
 * Normalize nodesJson to always be an array
 * Handles migration from old format (single PageNode) to new format (PageNode[])
 */
function normalizeNodesJson(nodesJson: unknown): PageNode[] {
  if (!nodesJson) return [];
  if (Array.isArray(nodesJson)) return nodesJson;
  // Old format: single PageNode object - wrap in array
  if (typeof nodesJson === 'object' && 'id' in nodesJson && 'type' in nodesJson) {
    return [nodesJson as PageNode];
  }
  return [];
}

export function PageEditorProvider({ children }: { children: ReactNode }) {
  const { pageId, projectId } = useParams<{ pageId: string; projectId: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  
  const { queryPageDetails } = useQueryPageDetails({ pageId: pageId ?? null });
  const updatePageMutation = useMutationUpdatePage();
  
  const store = usePageEditorStore();

  // Undo/Redo functionality
  const { undo, redo, canUndo, canRedo, clearHistory } = usePageEditorHistory();

  // Load page data into store when query completes
  useEffect(() => {
    if (queryPageDetails.data) {
      store.setCurrentPage(
        queryPageDetails.data.id,
        queryPageDetails.data.name,
        normalizeNodesJson(queryPageDetails.data.nodesJson),
        queryPageDetails.data.settings as PageSettings | null | undefined
      );
      
      // Clear undo/redo history after loading page
      // This prevents the initial load from being undoable
      clearHistory();
      
      // After loading page, restore selected node from URL if present
      const nodeIdFromUrl = searchParams.get('node');
      if (nodeIdFromUrl) {
        // Validate that the node exists in the loaded page
        const nodeExists = store.getNodeById(nodeIdFromUrl);
        if (nodeExists) {
          store.selectNode(nodeIdFromUrl);
        } else {
          // Node doesn't exist, clean up URL
          setSearchParams((prev) => {
            prev.delete('node');
            return prev;
          }, { replace: true });
        }
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queryPageDetails.data]);

  // Sync selectedNodeId to URL (but not on initial load)
  useEffect(() => {
    const currentNodeInUrl = searchParams.get('node');
    
    // Only update URL if it's different from current selection
    if (store.selectedNodeId !== currentNodeInUrl) {
      setSearchParams((prev) => {
        if (store.selectedNodeId) {
          prev.set('node', store.selectedNodeId);
        } else {
          prev.delete('node');
        }
        return prev;
      }, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [store.selectedNodeId]);

  // Clear store on unmount
  useEffect(() => {
    return () => {
      store.clearCurrentPage();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const savePage = useCallback(async () => {
    if (!pageId) return;

    store.setSaving(true);
    store.setSaveError(false);

    try {
      await updatePageMutation.mutateAsync({
        pageId,
        nodesJson: store.nodesJson,
        settings: store.getPageSettings(),
        projectId,
      });

      // Mark current state as the new saved state
      store.markAsSaved();
      store.clearDraft();
      // Clear undo/redo history after successful save
      // The server now has the latest version in its history
      clearHistory();

      notifications.show({
        title: "Saved",
        message: "Page saved successfully",
        color: "green",
      });
    } catch (error) {
      store.setSaveError(true);
      notifications.show({
        title: "Error",
        message: error instanceof Error ? error.message : "Failed to save page",
        color: "red",
      });
    } finally {
      store.setSaving(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pageId, projectId, store.nodesJson, store.getPageSettings]);

  // Delete selected node callback for keyboard shortcut
  const deleteSelectedNode = useCallback(() => {
    if (store.selectedNodeId) {
      store.removeNode(store.selectedNodeId);
    }
  }, [store]);

  // Register keyboard shortcuts
  usePageEditorKeyboard({
    undo,
    redo,
    savePage,
    canUndo,
    canRedo,
    isDirty: store.isDirty,
    isSaving: store.isSaving,
    deleteSelectedNode,
    hasSelectedNode: !!store.selectedNodeId,
  });

  const contextValue: PageEditorContextValue = {
    pageId: pageId ?? "",
    pageName: store.currentPageName,
    projectId: projectId ?? "",
    nodesJson: store.nodesJson,
    selectedNodeId: store.selectedNodeId,
    outlinedNodeId: store.outlinedNodeId,
    isDirty: store.isDirty,
    isSaving: store.isSaving,
    saveError: store.saveError,
    canUndo,
    canRedo,
    selectNode: store.selectNode,
    setOutlinedNode: store.setOutlinedNode,
    updateNodeProps: store.updateNodeProps,
    updateNodeMeta: store.updateNodeMeta,
    addNode: store.addNode,
    removeNode: store.removeNode,
    moveNode: store.moveNode,
    duplicateNode: store.duplicateNode,
    toggleNodeVisibility: store.toggleNodeVisibility,
    getNodeIndex: store.getNodeIndex,
    getNodeSiblings: store.getNodeSiblings,
    getNodeById: store.getNodeById,
    getParentNode: store.getParentNode,
    savePage,
    undo,
    redo,
    setPreviewProps: store.setPreviewProps,
    clearPreviewProps: store.clearPreviewProps,
  };

  return (
    <PageEditorContext.Provider value={contextValue}>
      {children}
    </PageEditorContext.Provider>
  );
}
