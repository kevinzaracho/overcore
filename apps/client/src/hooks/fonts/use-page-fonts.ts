/**
 * Hook to extract, load, and inject fonts used in a page's nodes.
 * 
 * Scans all nodes for 'ff' props (font-family IDs from fontsource),
 * fetches their data, and injects the font faces.
 * 
 * Returns a map of font IDs to their resolved font-family CSS values.
 */

import { useQueries } from "@tanstack/react-query";
import { useMemo, useEffect } from "react";
import type { PageNode } from "@shared/schemas";
import type { TypeFontSource } from "./types";

/**
 * Extract all unique font IDs from page nodes recursively
 */
function extractFontIds(nodes: PageNode[]): string[] {
  const fontIds = new Set<string>();

  function traverse(node: PageNode) {
    // Check if node has 'ff' prop (font-family)
    const ff = node.props?.ff;
    if (typeof ff === "string" && ff.length > 0) {
      fontIds.add(ff);
    }

    // Recursively check children
    if (node.children) {
      for (const child of node.children) {
        traverse(child);
      }
    }
  }

  for (const node of nodes) {
    traverse(node);
  }

  return Array.from(fontIds);
}

/**
 * Inject font-face CSS for a fontsource font
 */
function injectFontFace(font: TypeFontSource, subset: string = "latin") {
  // Skip if already injected
  if (document.querySelector(`style[data-fontsource="${font.id}"]`)) {
    return;
  }

  const style = document.createElement("style");
  style.setAttribute("data-fontsource", font.id);

  let fontFaceCss = "";
  let foundAtLeastOne = false;

  try {
    for (const [weightKey, weight] of Object.entries(font.variants)) {
      for (const [styleKey, variant] of Object.entries(weight)) {
        const subsetData = variant[subset];
        const url = subsetData?.url?.woff2;
        if (!url) continue;

        foundAtLeastOne = true;

        // Preload font file
        if (!document.querySelector(`link[href="${url}"]`)) {
          const link = document.createElement("link");
          link.rel = "preload";
          link.as = "font";
          link.href = url;
          link.type = "font/woff2";
          link.crossOrigin = "anonymous";
          document.head.appendChild(link);
        }

        fontFaceCss += `
          @font-face {
            font-family: '${font.family}';
            src: url('${url}') format('woff2');
            font-weight: ${weightKey};
            font-style: ${styleKey};
            font-display: swap;
            unicode-range: ${font.unicodeRange?.[subset] ?? "U+0000-00FF"};
          }
        `;
      }
    }

    if (foundAtLeastOne) {
      style.textContent = fontFaceCss.trim();
      document.head.appendChild(style);
    }
  } catch (err) {
    console.error("Error loading font:", err);
  }
}

/**
 * Hook to load and inject fonts used in page nodes.
 * Returns a map of font ID -> CSS font-family value (e.g., "'Adlam Display', sans-serif")
 * 
 * @param nodes - The page nodes to extract font IDs from
 * @param additionalFontIds - Additional font IDs to load (e.g., from preview props)
 */
export function usePageFonts(
  nodes: PageNode[] | null | undefined,
  additionalFontIds?: string[]
) {
  // Extract unique font IDs from nodes + additional IDs (e.g., from preview)
  const fontIds = useMemo(() => {
    const idsFromNodes = nodes ? extractFontIds(nodes) : [];
    const allIds = new Set([...idsFromNodes, ...(additionalFontIds ?? [])]);
    return Array.from(allIds);
  }, [nodes, additionalFontIds]);

  // Fetch font data for all font IDs
  const fontQueries = useQueries({
    queries: fontIds.map((id) => ({
      queryKey: ["font", id],
      queryFn: async ({ signal }: { signal: AbortSignal }) => {
        const url = `https://api.fontsource.org/v1/fonts/${id}`;
        const response = await fetch(url, { signal });
        if (!response.ok) {
          throw new Error(`Failed to fetch font: ${id}`);
        }
        return (await response.json()) as TypeFontSource;
      },
      staleTime: Infinity, // Font data doesn't change
    })),
  });

  // Inject fonts when data is available
  useEffect(() => {
    for (const query of fontQueries) {
      if (query.data) {
        injectFontFace(query.data, "latin");
      }
    }
  }, [fontQueries]);

  // Build map of font ID -> CSS font-family value
  const fontFamilyMap = useMemo(() => {
    const map: Record<string, string> = {};
    
    for (const query of fontQueries) {
      if (query.data) {
        const font = query.data;
        // Use quotes around family name to handle spaces correctly
        map[font.id] = `'${font.family}', ${font.category}`;
      }
    }
    
    return map;
  }, [fontQueries]);

  return {
    fontFamilyMap,
    isLoading: fontQueries.some((q) => q.isLoading),
  };
}
