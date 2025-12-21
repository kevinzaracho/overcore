import { Box, Paper, Center, Loader, DEFAULT_THEME, useMantineTheme } from "@mantine/core";
import { usePageEditorContext } from "../context/PageEditorContext";
import { usePageEditorStore } from "@features/pages/store/pageEditorStore";
import { renderPage } from "@features/pages/page-renderer";

export function PageEditorCanvas() {
  const { nodesJson, selectedNodeId, outlinedNodeId, selectNode, setOutlinedNode } =
    usePageEditorContext();
  const canvasSettings = usePageEditorStore((s) => s.canvasSettings);
  const theme = useMantineTheme();

  if (!nodesJson) {
    return (
      <Center h="100%">
        <Loader size="lg" />
      </Center>
    );
  }

  // Single capture handler at canvas root level
  // This bypasses Mantine's cloneElement that overwrites handlers on child components
  const handleCanvasClickCapture = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    const closestNode = target.closest('[data-node-id]');
    
    if (closestNode) {
      // A component was clicked - select it
      const nodeId = closestNode.getAttribute('data-node-id');
      if (nodeId) {
        e.stopPropagation();
        e.preventDefault();
        selectNode(nodeId);
        setOutlinedNode(nodeId);
      }
    } else {
      // Empty canvas area was clicked - deselect
      selectNode(null);
      setOutlinedNode(null);
    }
  };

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
          style={{
            minHeight: "100%",
            backgroundColor: getCanvasBackground(),
          }}
        >
          {renderPage(nodesJson, {
            editorMode: true,
            selectedNodeId,
            outlinedNodeId,
          })}
        </Box>
      </Paper>
    </Box>
  );
}
