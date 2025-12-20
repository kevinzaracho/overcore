import { ReactNode, useCallback, useEffect } from "react";
import { useParams } from "react-router";
import { PageEditorContext, PageEditorContextValue } from "./PageEditorContext";
import { usePageEditorStore } from "@features/pages/store/pageEditorStore";
import { useQueryPageDetails } from "@features/pages/api/queryPageDetails";
import { useMutationUpdatePage } from "@features/pages/api/mutationsPages";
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
  
  const { queryPageDetails } = useQueryPageDetails({ pageId: pageId ?? null });
  const updatePageMutation = useMutationUpdatePage();
  
  const store = usePageEditorStore();

  // Load page data into store when query completes
  useEffect(() => {
    if (queryPageDetails.data) {
      store.setCurrentPage(
        queryPageDetails.data.id,
        queryPageDetails.data.name,
        normalizeNodesJson(queryPageDetails.data.nodesJson),
        queryPageDetails.data.settings as PageSettings | null | undefined
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queryPageDetails.data]);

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

      store.setDirty(false);
      store.clearDraft();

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
  };

  return (
    <PageEditorContext.Provider value={contextValue}>
      {children}
    </PageEditorContext.Provider>
  );
}
