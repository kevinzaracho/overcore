import { ReactNode, useCallback, useEffect } from "react";
import { useParams, useSearchParams } from "react-router";
import { PageEditorContext, PageEditorContextValue } from "./PageEditorContext";
import { usePageEditorStore } from "@features/pages/store/pageEditorStore";
import { usePageEditorHistory } from "@features/pages/store/usePageEditorHistory";
import { useQueryLocalPage, useMutationUpdateLocalPage } from "@lib/storage";
import { usePageEditorKeyboard } from "../hooks/usePageEditorKeyboard";
import { notifications } from "@mantine/notifications";
import type { PageNode, PageSettings } from "@shared/schemas";

/**
 * Normalize nodesJson to always be an array
 */
function normalizeNodesJson(nodesJson: unknown): PageNode[] {
  if (!nodesJson) return [];
  if (Array.isArray(nodesJson)) return nodesJson;
  if (typeof nodesJson === 'object' && 'id' in nodesJson && 'type' in nodesJson) {
    return [nodesJson as PageNode];
  }
  return [];
}

/**
 * Page Editor Provider for LOCAL projects (guest mode)
 * Uses IndexedDB storage instead of server API
 */
export function PageEditorProviderLocal({ children }: { children: ReactNode }) {
  const { pageId, projectId } = useParams<{ pageId: string; projectId: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  
  // Use local storage instead of server API
  const { data: pageData, isPending, isError, error } = useQueryLocalPage(
    projectId ?? null,
    pageId ?? null
  );
  const updatePageMutation = useMutationUpdateLocalPage();
  
  const store = usePageEditorStore();

  // Undo/Redo functionality
  const { undo, redo, canUndo, canRedo, clearHistory } = usePageEditorHistory();

  // Load page data into store when query completes
  useEffect(() => {
    if (pageData) {
      store.setCurrentPage(
        pageData.id,
        pageData.name,
        normalizeNodesJson(pageData.nodesJson),
        pageData.settings as PageSettings | null | undefined
      );
      
      clearHistory();
      
      const nodeIdFromUrl = searchParams.get('node');
      if (nodeIdFromUrl) {
        const nodeExists = store.getNodeById(nodeIdFromUrl);
        if (nodeExists) {
          store.selectNode(nodeIdFromUrl);
        } else {
          setSearchParams((prev) => {
            prev.delete('node');
            return prev;
          }, { replace: true });
        }
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pageData]);

  // Sync selectedNodeId to URL
  useEffect(() => {
    const currentNodeInUrl = searchParams.get('node');
    
    if (store.selectedNodeId !== currentNodeInUrl) {
      setSearchParams((prev) => {
        if (store.selectedNodeId) {
          prev.set('node', store.selectedNodeId);
        } else {
          prev.delete('node');
        }
        // Preserve local=true
        if (!prev.has('local')) {
          prev.set('local', 'true');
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
    if (!pageId || !projectId) return;

    store.setSaving(true);
    store.setSaveError(false);

    try {
      await updatePageMutation.mutateAsync({
        projectId,
        pageId,
        data: {
          nodesJson: store.nodesJson,
          settings: store.getPageSettings(),
        },
      });

      store.markAsSaved();
      store.clearDraft();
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
    // Add loading/error state for local queries
    isLoading: isPending,
    isError,
    error: error instanceof Error ? error : null,
  };

  return (
    <PageEditorContext.Provider value={contextValue}>
      {children}
    </PageEditorContext.Provider>
  );
}
