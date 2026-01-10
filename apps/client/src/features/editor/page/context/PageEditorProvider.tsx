import { ReactNode } from "react";
import { useParams } from "react-router";
import { PageEditorProviderBase } from "./PageEditorProviderBase";
import { useServerStorageStrategy } from "./useServerStorageStrategy";

/**
 * Page Editor Provider for SERVER-BASED projects (authenticated users)
 * Uses REST API to fetch and save page data
 * 
 * This is a thin wrapper around PageEditorProviderBase that provides
 * the server storage strategy.
 */
export function PageEditorProvider({ children }: { children: ReactNode }) {
  const { pageId, projectId } = useParams<{ pageId: string; projectId: string }>();
  
  const storage = useServerStorageStrategy(pageId ?? null, projectId ?? null);

  return (
    <PageEditorProviderBase
      pageId={pageId ?? ""}
      projectId={projectId ?? ""}
      storage={storage}
    >
      {children}
    </PageEditorProviderBase>
  );
}
