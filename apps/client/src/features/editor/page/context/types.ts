import type { PageNode, PageSettings } from "@shared/schemas";

/**
 * Represents page data from either server API or local IndexedDB storage
 */
export interface PageData {
  id: string;
  name: string;
  nodesJson: unknown;
  settings: PageSettings | null | undefined;
}

/**
 * Query result from a page data source
 */
export interface PageQueryResult {
  data: PageData | undefined;
  isPending: boolean;
  isError: boolean;
  error: Error | null;
}

/**
 * Parameters for saving a page
 */
export interface SavePageParams {
  pageId: string;
  projectId: string;
  nodesJson: PageNode[];
  settings: PageSettings | null | undefined;
}

/**
 * Storage strategy interface for page editor
 * Abstracts the difference between server API and local IndexedDB storage
 */
export interface PageEditorStorageStrategy {
  /** Query hook result for fetching page data */
  query: PageQueryResult;
  /** Save page mutation function */
  savePage: (params: SavePageParams) => Promise<void>;
  /** Whether to preserve local=true in URL params */
  preserveLocalParam: boolean;
}
