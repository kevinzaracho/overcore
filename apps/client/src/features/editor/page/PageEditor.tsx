import { Box, Center, Loader, Stack, Text } from "@mantine/core";
import { useParams } from "react-router";
import { useEffect, useCallback } from "react";
import { PageEditorProvider } from "./PageEditorProvider";
import { PageEditorCanvas } from "./PageEditorCanvas";
import { PageEditorSidebar } from "./PageEditorSidebar";
import { PageEditorInspector } from "./PageEditorInspector";
import { useQueryPageDetails } from "../../pages/queryPageDetails";
import { usePageEditorStore } from "../../pages/pageEditorStore";
import { Shell } from "../../shell/Shell";

function PageEditorLoading() {
  return (
    <Center h="100vh">
      <Stack align="center" gap="md">
        <Loader size="lg" />
        <Text c="dimmed">Loading page...</Text>
      </Stack>
    </Center>
  );
}

function PageEditorError({ message }: { message: string }) {
  return (
    <Center h="100vh">
      <Stack align="center" gap="md">
        <Text c="red" fw="bold">
          Error loading page
        </Text>
        <Text c="dimmed">{message}</Text>
      </Stack>
    </Center>
  );
}

function PageEditorContent() {
  const { pageId } = useParams<{ pageId: string }>();
  const { queryPageDetails } = useQueryPageDetails({ pageId: pageId ?? null });

  if (queryPageDetails.isPending) {
    return <PageEditorLoading />;
  }

  if (queryPageDetails.isError) {
    return (
      <PageEditorError
        message={
          queryPageDetails.error instanceof Error
            ? queryPageDetails.error.message
            : "Unknown error"
        }
      />
    );
  }

  return (
    <Box
      h="100%"
      display="grid"
      style={{ gridTemplateColumns: "1fr" }}
    >
      <PageEditorCanvas />
    </Box>
  );
}

/**
 * Page Editor with just the canvas content
 * Used when sidebar/inspector are provided separately
 */
export function PageEditor() {
  return <PageEditorContent />;
}

/**
 * Full Page Editor Layout with Provider, Sidebar, Inspector, and Canvas
 * Use this when you need the complete editor experience
 */
export function PageEditorLayout() {
  return (
    <PageEditorProvider>
      <PageEditorLayoutContent />
    </PageEditorProvider>
  );
}

/**
 * Inner component that can use the store
 */
function PageEditorLayoutContent() {
  const setOutlinedNode = usePageEditorStore((s) => s.setOutlinedNode);

  // Global click handler to clear outline
  const handleGlobalClick = useCallback((e: MouseEvent) => {
    const target = e.target as HTMLElement;
    
    // Check if click is on RadioIndicator (outline toggle button)
    const isRadioIndicator = target.closest('[data-outline-toggle]');
    if (isRadioIndicator) return;
    
    // Check if click is on a canvas node (has data-node-id)
    const isCanvasNode = target.closest('[data-node-id]');
    if (isCanvasNode) return;
    
    // Clear outline for any other click
    setOutlinedNode(null);
  }, [setOutlinedNode]);

  useEffect(() => {
    document.addEventListener('click', handleGlobalClick, true);
    return () => {
      document.removeEventListener('click', handleGlobalClick, true);
    };
  }, [handleGlobalClick]);

  return (
    <Shell sidebar={<PageEditorSidebar />} aside={<PageEditorInspector />}>
      <PageEditorContent />
    </Shell>
  );
}

export { PageEditorSidebar } from "./PageEditorSidebar";
export { PageEditorInspector } from "./PageEditorInspector";
