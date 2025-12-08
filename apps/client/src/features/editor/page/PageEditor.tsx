import { Box, Center, Group, Paper, Skeleton, Stack, Text, useComputedColorScheme } from "@mantine/core";
import { useParams } from "react-router";
import { useEffect, useCallback } from "react";
import { useTranslation } from "react-i18next";
import { PageEditorProvider } from "./context/PageEditorProvider";
import { PageEditorCanvas } from "./components/PageEditorCanvas";
import { PageEditorSidebar } from "./components/PageEditorSidebar";
import { PageEditorInspector } from "./components/PageEditorInspector";
import { useQueryPageDetails } from "@features/pages/api/queryPageDetails";
import { usePageEditorStore } from "@features/pages/store/pageEditorStore";
import { Shell } from "@components/layout/shell/Shell";

function PageEditorLoading() {
  const scheme = useComputedColorScheme();
  
  return (
    <Box p="md" bg={scheme === "dark" ? "dark.7" : "gray.0"} h="100%">
      <Center h="100%">
        <Paper p="xl" radius="md" w="80%" maw={800} shadow="sm">
          <Stack gap="md">
            <Skeleton height={40} width="60%" radius="sm" />
            <Skeleton height={20} width="80%" radius="sm" />
            <Skeleton height={20} width="70%" radius="sm" />
            <Skeleton height={100} radius="md" mt="md" />
            <Group>
              <Skeleton height={36} width={100} radius="sm" />
              <Skeleton height={36} width={100} radius="sm" />
            </Group>
          </Stack>
        </Paper>
      </Center>
    </Box>
  );
}

function PageEditorError({ message }: { message: string }) {
  const { t } = useTranslation("editor");
  return (
    <Center h="100vh">
      <Stack align="center" gap="md">
        <Text c="red" fw="bold">
          {t("errorLoadingPage")}
        </Text>
        <Text c="dimmed">{message}</Text>
      </Stack>
    </Center>
  );
}

function PageEditorContent() {
  const { t } = useTranslation("editor");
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
            : t("unknownError")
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

export { PageEditorSidebar } from "./components/PageEditorSidebar";
export { PageEditorInspector } from "./components/PageEditorInspector";
