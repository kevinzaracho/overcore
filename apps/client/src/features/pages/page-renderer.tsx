/**
 * Page Renderer
 *
 * Re-exports from @overcore/renderer package.
 * This file is kept for backwards compatibility with existing imports.
 *
 * @deprecated Import directly from @renderer/page-renderer instead.
 */

/* eslint-disable react-refresh/only-export-components */
export {
  renderPage,
  renderPageNode,
  convertElementNodeToPageNode,
  type PageRendererOptions,
} from "@renderer/page-renderer";
