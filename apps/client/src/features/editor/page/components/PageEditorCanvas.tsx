import {
  Box,
  Paper,
  Center,
  Loader,
  DEFAULT_THEME,
  useMantineTheme,
} from "@mantine/core";
import { usePageEditorContext } from "../context/PageEditorContext";
import { usePageEditorStore } from "@features/pages/store/pageEditorStore";
import { renderPage } from "@renderer/page-renderer";
import { useCallback, useMemo } from "react";
import { usePageFonts } from "@hooks/fonts/use-page-fonts";
import { IframeCanvas } from "../iframe/IframeCanvas";

/**
 * Feature flag: set to true to use the new iframe-based canvas.
 * Set to false to fall back to the legacy inline renderer.
 */
const USE_IFRAME_CANVAS = true;

/**
 * Extract font IDs from preview props (for live preview of font changes)
 */
function extractPreviewFontIds(
  previewProps: Record<string, Record<string, unknown>> | null,
): string[] {
  if (!previewProps) return [];
  const fontIds: string[] = [];
  for (const nodeProps of Object.values(previewProps)) {
    const ff = nodeProps.ff;
    if (typeof ff === "string" && ff.length > 0) {
      fontIds.push(ff);
    }
  }
  return fontIds;
}

export function PageEditorCanvas() {
  const {
    nodesJson,
    selectedNodeId,
    outlinedNodeId,
    selectNode,
    setOutlinedNode,
    getParentNode,
  } = usePageEditorContext();
  const canvasSettings = usePageEditorStore((s) => s.canvasSettings);
  const previewProps = usePageEditorStore((s) => s.previewProps);
  const viewportIndex = usePageEditorStore((s) => s.viewportIndex);
  const theme = useMantineTheme();

  // Extract font IDs from preview props for live preview
  const previewFontIds = useMemo(
    () => extractPreviewFontIds(previewProps),
    [previewProps],
  );

  // Load and inject fonts used in the page (including preview fonts)
  const { fontFamilyMap } = usePageFonts(nodesJson, previewFontIds);

  // Build the ancestor chain from a node up to root
  // Returns array from root to the node: [root, ..., parent, node]
  const getAncestorChain = useCallback(
    (nodeId: string): string[] => {
      const chain: string[] = [];
      let currentId: string | null = nodeId;

      while (currentId) {
        chain.unshift(currentId); // Add to beginning
        const parent = getParentNode(currentId);
        currentId = parent?.id ?? null;
      }

      return chain;
    },
    [getParentNode],
  );

  // Find the deepest common ancestor between two chains
  // Returns the index in both chains where they diverge
  const findNearestCommonAncestor = useCallback(
    (chain1: string[], chain2: string[]): number => {
      let commonIndex = -1;
      const minLength = Math.min(chain1.length, chain2.length);

      for (let i = 0; i < minLength; i++) {
        if (chain1[i] === chain2[i]) {
          commonIndex = i;
        } else {
          break;
        }
      }

      return commonIndex;
    },
    [],
  );

  // NCA-based node selection logic
  // Used by both legacy canvas (directly) and iframe canvas (via message)
  const handleNodeSelection = useCallback(
    (clickedNodeId: string, ctrlKey: boolean) => {
      // Ctrl/Cmd + click = direct selection (bypass NCA algorithm)
      if (ctrlKey) {
        selectNode(clickedNodeId);
        setOutlinedNode(clickedNodeId);
        return;
      }

      // Get the ancestor chain from root to clicked node
      const clickedChain = getAncestorChain(clickedNodeId);

      if (clickedChain.length === 0) {
        selectNode(clickedNodeId);
        setOutlinedNode(clickedNodeId);
        return;
      }

      // If nothing is selected, start from root
      if (!selectedNodeId) {
        selectNode(clickedChain[0]);
        setOutlinedNode(clickedChain[0]);
        return;
      }

      // If the clicked element IS the selected element, stay there
      if (selectedNodeId === clickedNodeId) {
        setOutlinedNode(selectedNodeId);
        return;
      }

      // Check if selection is in the clicked chain (same branch, can drill down)
      const selectedIndexInClickedChain = clickedChain.indexOf(selectedNodeId);

      if (selectedIndexInClickedChain !== -1) {
        const nextIndex = selectedIndexInClickedChain + 1;
        if (nextIndex < clickedChain.length) {
          selectNode(clickedChain[nextIndex]);
          setOutlinedNode(clickedChain[nextIndex]);
        }
        return;
      }

      // Selection is in a different branch - find nearest common ancestor
      const selectedChain = getAncestorChain(selectedNodeId);
      const ncaIndex = findNearestCommonAncestor(selectedChain, clickedChain);

      if (ncaIndex === -1) {
        selectNode(clickedChain[0]);
        setOutlinedNode(clickedChain[0]);
        return;
      }

      const nextIndex = ncaIndex + 1;
      if (nextIndex < clickedChain.length) {
        selectNode(clickedChain[nextIndex]);
        setOutlinedNode(clickedChain[nextIndex]);
      } else {
        selectNode(clickedChain[ncaIndex]);
        setOutlinedNode(clickedChain[ncaIndex]);
      }
    },
    [
      getAncestorChain,
      findNearestCommonAncestor,
      selectNode,
      selectedNodeId,
      setOutlinedNode,
    ],
  );

  const handleEmptyClick = useCallback(() => {
    selectNode(null);
    setOutlinedNode(null);
  }, [selectNode, setOutlinedNode]);

  // Loading state
  if (!nodesJson) {
    return (
      <Center h="100%">
        <Loader size="lg" />
      </Center>
    );
  }

  // ─── Iframe-based canvas ──────────────────────────────────────────
  if (USE_IFRAME_CANVAS) {
    return (
      <IframeCanvas
        nodesJson={nodesJson}
        selectedNodeId={selectedNodeId}
        outlinedNodeId={outlinedNodeId}
        canvasSettings={canvasSettings}
        fontFamilyMap={fontFamilyMap}
        previewProps={previewProps}
        viewportIndex={viewportIndex}
        onNodeClicked={handleNodeSelection}
        onEmptyClick={handleEmptyClick}
      />
    );
  }

  // ─── Legacy inline canvas (fallback) ─────────────────────────────

  // Resolve canvas background color
  const getCanvasBackground = () => {
    const bg = canvasSettings.backgroundColor;
    if (bg === "body") {
      return "var(--mantine-color-body)";
    }

    const colors = theme.colors ?? DEFAULT_THEME.colors;
    const primaryShade =
      typeof theme.primaryShade === "number" ? theme.primaryShade : 6;

    const dotMatch = bg.match(/^([a-zA-Z]+)\.(\d)$/);
    if (dotMatch) {
      const [, baseColor, shadeStr] = dotMatch;
      const shade = parseInt(shadeStr, 10);
      if (colors[baseColor] && shade >= 0 && shade <= 9) {
        return colors[baseColor][shade];
      }
    }

    if (colors[bg]) {
      return colors[bg][primaryShade];
    }

    return bg;
  };

  const handleLegacyClickCapture = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    const closestNode = target.closest("[data-node-id]");

    if (closestNode) {
      const clickedNodeId = closestNode.getAttribute("data-node-id");
      if (!clickedNodeId) return;

      e.stopPropagation();
      e.preventDefault();

      handleNodeSelection(clickedNodeId, e.ctrlKey || e.metaKey);
    } else {
      handleEmptyClick();
    }
  };

  return (
    <Box h="100%" onClickCapture={handleLegacyClickCapture}>
      <Paper
        h="100%"
        radius={0}
        style={{
          overflow: "auto",
          backgroundColor:
            "light-dark(var(--mantine-color-gray-0), var(--mantine-color-dark-7))",
        }}
      >
        <Box
          style={{
            minHeight: "100%",
            backgroundColor: getCanvasBackground(),
          }}
        >
          {renderPage(nodesJson, {
            editorMode: true,
            selectedNodeId,
            outlinedNodeId,
            fontFamilyMap,
            previewProps,
          })}
        </Box>
      </Paper>
    </Box>
  );
}
