import { ReactNode, useCallback, useEffect, useMemo, useRef } from "react";
import { useSearchParams } from "react-router";
import { PageEditorContext, PageEditorContextValue } from "./PageEditorContext";
import { usePageEditorStore } from "@features/pages/store/pageEditorStore";
import { usePageEditorHistory } from "@features/pages/store/usePageEditorHistory";
import { usePageEditorKeyboard } from "../hooks/usePageEditorKeyboard";
import { notifications } from "@mantine/notifications";
import type { PageNode, PageSettings } from "@shared/schemas";
import type { PageEditorStorageStrategy } from "./types";

/**
 * Normalize nodesJson to always be an array
 * Handles migration from old format (single PageNode) to new format (PageNode[])
 */
function normalizeNodesJson(nodesJson: unknown): PageNode[] {
  if (!nodesJson) return [];
  if (Array.isArray(nodesJson)) return nodesJson;
  // Old format: single PageNode object - wrap in array
  if (typeof nodesJson === "object" && "id" in nodesJson && "type" in nodesJson) {
    return [nodesJson as PageNode];
  }
  return [];
}

interface PageEditorProviderBaseProps {
  children: ReactNode;
  pageId: string;
  projectId: string;
  storage: PageEditorStorageStrategy;
}

/**
 * Base Page Editor Provider that works with any storage strategy
 * This consolidates the shared logic between server and local providers
 */
export function PageEditorProviderBase({
  children,
  pageId,
  projectId,
  storage,
}: PageEditorProviderBaseProps) {
  const [searchParams, setSearchParams] = useSearchParams();

  const store = usePageEditorStore();

  // Undo/Redo functionality
  const { undo, redo, canUndo, canRedo, clearHistory } = usePageEditorHistory();

  // Refs for stable callbacks used in effects
  const storeRef = useRef(store);
  storeRef.current = store;
  const clearHistoryRef = useRef(clearHistory);
  clearHistoryRef.current = clearHistory;
  const setSearchParamsRef = useRef(setSearchParams);
  setSearchParamsRef.current = setSearchParams;

  // Extract the specific param to avoid re-running effect on every URL change
  const nodeParamFromUrl = searchParams.get("node");

  // Load page data into store when query completes
  useEffect(() => {
    if (storage.query.data) {
      storeRef.current.setCurrentPage(
        storage.query.data.id,
        storage.query.data.name,
        normalizeNodesJson(storage.query.data.nodesJson),
        storage.query.data.settings as PageSettings | null | undefined
      );

      // Clear undo/redo history after loading page
      clearHistoryRef.current();

      // Restore selected node from URL if present
      if (nodeParamFromUrl) {
        const nodeExists = storeRef.current.getNodeById(nodeParamFromUrl);
        if (nodeExists) {
          storeRef.current.selectNode(nodeParamFromUrl);
        } else {
          // Node doesn't exist, clean up URL
          setSearchParamsRef.current(
            (prev) => {
              prev.delete("node");
              return prev;
            },
            { replace: true }
          );
        }
      }
    }
  }, [storage.query.data, nodeParamFromUrl]);

  // Sync selectedNodeId to URL
  useEffect(() => {
    if (store.selectedNodeId !== nodeParamFromUrl) {
      setSearchParamsRef.current(
        (prev) => {
          if (store.selectedNodeId) {
            prev.set("node", store.selectedNodeId);
          } else {
            prev.delete("node");
          }
          // Preserve local=true if using local storage strategy
          if (storage.preserveLocalParam && !prev.has("local")) {
            prev.set("local", "true");
          }
          return prev;
        },
        { replace: true }
      );
    }
  }, [store.selectedNodeId, nodeParamFromUrl, storage.preserveLocalParam]);

  // Clear store on unmount
  useEffect(() => {
    return () => {
      storeRef.current.clearCurrentPage();
    };
  }, []);

  const savePage = useCallback(async () => {
    if (!pageId) return;

    storeRef.current.setSaving(true);
    storeRef.current.setSaveError(false);

    try {
      await storage.savePage({
        pageId,
        projectId,
        nodesJson: storeRef.current.nodesJson,
        settings: storeRef.current.getPageSettings(),
      });

      storeRef.current.markAsSaved();
      storeRef.current.clearDraft();
      clearHistoryRef.current();

      notifications.show({
        title: "Saved",
        message: "Page saved successfully",
        color: "green",
      });
    } catch (error) {
      storeRef.current.setSaveError(true);
      notifications.show({
        title: "Error",
        message: error instanceof Error ? error.message : "Failed to save page",
        color: "red",
      });
    } finally {
      storeRef.current.setSaving(false);
    }
  }, [pageId, projectId, storage]);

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

  // Memoize context value to prevent unnecessary re-renders
  // Actions are stable references from Zustand, so they don't need to be in deps
  const contextValue = useMemo<PageEditorContextValue>(() => ({
    pageId,
    pageName: store.currentPageName,
    projectId,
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
    // Include loading/error state from storage query
    isLoading: storage.query.isPending,
    isError: storage.query.isError,
    error: storage.query.error,
  }), [
    pageId,
    projectId,
    store.currentPageName,
    store.nodesJson,
    store.selectedNodeId,
    store.outlinedNodeId,
    store.isDirty,
    store.isSaving,
    store.saveError,
    canUndo,
    canRedo,
    savePage,
    undo,
    redo,
    storage.query.isPending,
    storage.query.isError,
    storage.query.error,
    // Actions are stable - included for completeness
    store.selectNode,
    store.setOutlinedNode,
    store.updateNodeProps,
    store.updateNodeMeta,
    store.addNode,
    store.removeNode,
    store.moveNode,
    store.duplicateNode,
    store.toggleNodeVisibility,
    store.getNodeIndex,
    store.getNodeSiblings,
    store.getNodeById,
    store.getParentNode,
    store.setPreviewProps,
    store.clearPreviewProps,
  ]);

  return (
    <PageEditorContext.Provider value={contextValue}>
      {children}
    </PageEditorContext.Provider>
  );
}
