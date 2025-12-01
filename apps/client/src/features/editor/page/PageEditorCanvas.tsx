import { Box, Paper, Center, Loader } from "@mantine/core";
import { usePageEditorContext } from "./PageEditorContext";
import { renderPage } from "../../pages/page-renderer";

export function PageEditorCanvas() {
  const { nodesJson, selectedNodeId, outlinedNodeId, selectNode, setOutlinedNode } =
    usePageEditorContext();

  if (!nodesJson) {
    return (
      <Center h="100%">
        <Loader size="lg" />
      </Center>
    );
  }

  const handleNodeClick = (nodeId: string, event: React.MouseEvent) => {
    event.stopPropagation();
    selectNode(nodeId);
  };

  const handleCanvasClick = () => {
    // Clear outline when clicking on canvas background
    setOutlinedNode(null);
  };

  return (
    <Box h="100%" onClick={handleCanvasClick}>
      <Paper
        h="100%"
        radius={0}
        style={{
          overflow: "auto",
          backgroundColor: "var(--mantine-color-gray-0)",
        }}
      >
        <Box
          p="xl"
          style={{
            minHeight: "100%",
            backgroundColor: "var(--mantine-color-body)",
          }}
        >
          {renderPage(nodesJson, {
            editorMode: true,
            selectedNodeId,
            outlinedNodeId,
            onNodeClick: handleNodeClick,
            onNodeOutline: setOutlinedNode,
          })}
        </Box>
      </Paper>
    </Box>
  );
}
