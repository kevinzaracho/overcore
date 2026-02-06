import { Box, Paper, Center, Loader, DEFAULT_THEME, useMantineTheme } from "@mantine/core";
import { usePageEditorContext } from "../context/PageEditorContext";
import { usePageEditorStore } from "@features/pages/store/pageEditorStore";
import { renderPage } from "@renderer/page-renderer";
import { useCallback, useMemo, useState } from "react";
import { usePageFonts } from "@hooks/fonts/use-page-fonts";

/**
 * Extract font IDs from preview props (for live preview of font changes)
 */
function extractPreviewFontIds(
  previewProps: Record<string, Record<string, unknown>> | null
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
  const { nodesJson, selectedNodeId, outlinedNodeId, selectNode, setOutlinedNode, getParentNode } =
    usePageEditorContext();
  const canvasSettings = usePageEditorStore((s) => s.canvasSettings);
  const previewProps = usePageEditorStore((s) => s.previewProps);
  const updateNodeMeta = usePageEditorStore((s) => s.updateNodeMeta);
  const theme = useMantineTheme();
  
  // Canvas container ref for portal targeting (Modal/Drawer render inside canvas)
  const [canvasContainer, setCanvasContainer] = useState<HTMLDivElement | null>(null);

  // Callback to close overlay (toggle _forceOpen off)
  const handleCloseOverlay = useCallback((nodeId: string) => {
    updateNodeMeta(nodeId, { _forceOpen: false });
  }, [updateNodeMeta]);

  // Extract font IDs from preview props for live preview
  const previewFontIds = useMemo(
    () => extractPreviewFontIds(previewProps),
    [previewProps]
  );
  
  // Load and inject fonts used in the page (including preview fonts)
  const { fontFamilyMap } = usePageFonts(nodesJson, previewFontIds);

  // Build the ancestor chain from a node up to root
  // Returns array from root to the node: [root, ..., parent, node]
  const getAncestorChain = useCallback((nodeId: string): string[] => {
    const chain: string[] = [];
    let currentId: string | null = nodeId;
    
    while (currentId) {
      chain.unshift(currentId); // Add to beginning
      const parent = getParentNode(currentId);
      currentId = parent?.id ?? null;
    }
    
    return chain;
  }, [getParentNode]);

  // Find the deepest common ancestor between two chains
  // Returns the index in both chains where they diverge
  const findNearestCommonAncestor = useCallback((chain1: string[], chain2: string[]): number => {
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
  }, []);

  // Single capture handler at canvas root level with drill-down behavior
  // Uses Nearest Common Ancestor (NCA) algorithm for intuitive navigation
  // With Ctrl/Cmd held: direct selection (bypasses NCA algorithm)
  const handleCanvasClickCapture = useCallback((e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    
    // Allow clicks on interactive elements inside overlays (buttons, inputs, etc.)
    // Check if we're clicking on a Mantine CloseButton or other interactive element
    const isInteractiveElement = target.closest('button, a, input, select, textarea, [role="button"], .mantine-CloseButton-root, .mantine-Modal-close, .mantine-Drawer-close');
    if (isInteractiveElement) {
      // Let the click pass through to the interactive element
      return;
    }
    
    const closestNode = target.closest('[data-node-id]');
    
    if (closestNode) {
      const clickedNodeId = closestNode.getAttribute('data-node-id');
      if (!clickedNodeId) return;
      
      e.stopPropagation();
      e.preventDefault();
      
      // Ctrl/Cmd + click = direct selection (bypass NCA algorithm)
      if (e.ctrlKey || e.metaKey) {
        selectNode(clickedNodeId);
        setOutlinedNode(clickedNodeId);
        return;
      }
      
      // Get the ancestor chain from root to clicked node
      const clickedChain = getAncestorChain(clickedNodeId);
      
      if (clickedChain.length === 0) {
        // Shouldn't happen, but fallback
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
        // Selection is an ancestor of clicked - drill down to next level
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
        // No common ancestor (shouldn't happen in same tree), start from root
        selectNode(clickedChain[0]);
        setOutlinedNode(clickedChain[0]);
        return;
      }
      
      // Select the child of NCA that's in the clicked chain
      // This is the entry point to the branch containing the clicked element
      const nextIndex = ncaIndex + 1;
      if (nextIndex < clickedChain.length) {
        selectNode(clickedChain[nextIndex]);
        setOutlinedNode(clickedChain[nextIndex]);
      } else {
        // NCA is the clicked element itself
        selectNode(clickedChain[ncaIndex]);
        setOutlinedNode(clickedChain[ncaIndex]);
      }
    } else {
      // Empty canvas area was clicked - deselect
      selectNode(null);
      setOutlinedNode(null);
    }
  }, [getAncestorChain, findNearestCommonAncestor, selectNode, selectedNodeId, setOutlinedNode]);

  // Loading state
  if (!nodesJson) {
    return (
      <Center h="100%">
        <Loader size="lg" />
      </Center>
    );
  }

  // Resolve canvas background color
  const getCanvasBackground = () => {
    const bg = canvasSettings.backgroundColor;
    if (bg === "body") {
      return "var(--mantine-color-body)";
    }
    
    const colors = theme.colors ?? DEFAULT_THEME.colors;
    const primaryShade = typeof theme.primaryShade === "number" ? theme.primaryShade : 6;
    
    // Check if it's a theme color with shade (e.g., "dark.9", "blue.5")
    const dotMatch = bg.match(/^([a-zA-Z]+)\.(\d)$/);
    if (dotMatch) {
      const [, baseColor, shadeStr] = dotMatch;
      const shade = parseInt(shadeStr, 10);
      if (colors[baseColor] && shade >= 0 && shade <= 9) {
        return colors[baseColor][shade];
      }
    }
    
    // Check if it's just a theme color name (uses primary shade)
    if (colors[bg]) {
      return colors[bg][primaryShade];
    }
    
    // Return as-is (could be a CSS color like hex, rgb, etc.)
    return bg;
  };

  return (
    <Box h="100%" onClickCapture={handleCanvasClickCapture}>
      <Paper
        h="100%"
        radius={0}
        style={{
          overflow: "auto",
          backgroundColor: "var(--mantine-color-gray-0)",
        }}
      >
        <Box
          ref={setCanvasContainer}
          style={{
            minHeight: "100%",
            position: "relative",
            // contain: layout makes this a containing block for position: fixed
            // This traps Modal/Drawer overlays inside the canvas instead of viewport
            contain: "layout",
            backgroundColor: getCanvasBackground(),
          }}
        >
          {renderPage(nodesJson, {
            editorMode: true,
            selectedNodeId,
            outlinedNodeId,
            fontFamilyMap,
            previewProps,
            canvasContainer,
            onCloseOverlay: handleCloseOverlay,
          })}
        </Box>
      </Paper>
    </Box>
  );
}
