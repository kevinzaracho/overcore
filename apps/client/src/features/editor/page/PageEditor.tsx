import { Box, Center, Group, Paper, Skeleton, Stack, Text, useComputedColorScheme } from "@mantine/core";
import { useParams, useSearchParams } from "react-router";
import { useEffect, useCallback, startTransition } from "react";
import { useTranslation } from "react-i18next";
import { PageEditorProvider } from "./context/PageEditorProvider";
import { PageEditorProviderLocal } from "./context/PageEditorProviderLocal";
import { PageEditorCanvas } from "./components/PageEditorCanvas";
import { PageEditorSidebar } from "./components/PageEditorSidebar";
import { PageEditorSidebarLocal } from "./components/PageEditorSidebarLocal";
import { PageEditorInspector } from "./components/PageEditorInspector";
import { PreviewModeWrapper } from "./components/PreviewModeWrapper";
import { PreviewPopoverButton } from "./components/PreviewPopoverButton";
import { useQueryPageDetails } from "@features/pages/api/queryPageDetails";
import { useQueryProjectDetails } from "@features/projects/api/queryProjectDetails";
import { useQueryLocalPage, useQueryLocalProject } from "@lib/storage";
import { usePageEditorStore } from "@features/pages/store/pageEditorStore";
import { Shell } from "@components/layout/shell/Shell";
import { PageEditorMenu } from "@components/layout/sidebar";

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
  const { pageId, projectId } = useParams<{ pageId: string; projectId: string }>();
  const [searchParams] = useSearchParams();
  const isLocalProject = searchParams.get("local") === "true";

  // Use the appropriate query based on project type
  const { queryPageDetails } = useQueryPageDetails({ 
    pageId: isLocalProject ? null : (pageId ?? null) 
  });
  const localPageQuery = useQueryLocalPage(
    isLocalProject ? (projectId ?? null) : null,
    isLocalProject ? (pageId ?? null) : null
  );

  const isPending = isLocalProject ? localPageQuery.isPending : queryPageDetails.isPending;
  const isError = isLocalProject ? localPageQuery.isError : queryPageDetails.isError;
  const error = isLocalProject ? localPageQuery.error : queryPageDetails.error;

  if (isPending) {
    return <PageEditorLoading />;
  }

  if (isError) {
    return (
      <PageEditorError
        message={
          error instanceof Error
            ? error.message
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
  const [searchParams] = useSearchParams();
  const isLocalProject = searchParams.get("local") === "true";

  if (isLocalProject) {
    return (
      <PageEditorProviderLocal>
        <PageEditorLayoutContentLocal />
      </PageEditorProviderLocal>
    );
  }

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
  const { t } = useTranslation(["editor", "projects"]);
  const { pageId, projectId } = useParams<{ pageId: string; projectId: string }>();
  const [searchParams] = useSearchParams();
  const isLocalProject = searchParams.get("local") === "true";
  
  const setOutlinedNode = usePageEditorStore((s) => s.setOutlinedNode);
  const isPreviewMode = usePageEditorStore((s) => s.isPreviewMode);
  const setPreviewMode = usePageEditorStore((s) => s.setPreviewMode);

  const { queryPageDetails } = useQueryPageDetails({ pageId: pageId ?? null });
  const { queryProjectDetails } = useQueryProjectDetails();
  const { data: localProject } = useQueryLocalProject(
    isLocalProject && projectId ? projectId : null
  );
  
  const pageName = queryPageDetails.data?.name ?? t("editor:untitledPage");
  const projectName = isLocalProject 
    ? (localProject?.name ?? t("projects:untitledProject"))
    : (queryProjectDetails.data?.name ?? t("projects:untitledProject"));

  // Global click handler to clear outline
  const handleGlobalClick = useCallback((e: MouseEvent) => {
    const target = e.target as HTMLElement;
    
    // Check if click is on RadioIndicator (outline toggle button)
    const isRadioIndicator = target.closest('[data-outline-toggle]');
    if (isRadioIndicator) return;
    
    // Check if click is on a canvas node (has data-node-id)
    const isCanvasNode = target.closest('[data-node-id]');
    if (isCanvasNode) return;
    
    // Check if click is on the iframe canvas (clicks inside iframe
    // are handled by the CanvasRenderer via postMessage)
    if (target.tagName === 'IFRAME' && target.title === 'Page Canvas') return;
    
    // Clear outline for any other click
    setOutlinedNode(null);
  }, [setOutlinedNode]);

  useEffect(() => {
    document.addEventListener('click', handleGlobalClick, true);
    return () => {
      document.removeEventListener('click', handleGlobalClick, true);
    };
  }, [handleGlobalClick]);

  // Preview mode - full screen without sidebar/inspector
  if (isPreviewMode) {
    return <PreviewModeWrapper onExit={() => startTransition(() => setPreviewMode(false))} />;
  }

  return (
    <Shell 
      sidebar={<PageEditorSidebar />} 
      aside={<PageEditorInspector />}
      sidebarHeader={{
        title: pageName,
        subtitle: projectName,
        titleLoading: queryPageDetails.isPending,
        subtitleLoading: queryProjectDetails.isPending,
        menu: pageId && projectId ? (
          <PageEditorMenu
            projectId={projectId}
            pageId={pageId}
            pageName={pageName}
            isLocalProject={isLocalProject}
          />
        ) : null,
        actions: pageId ? (
          <PreviewPopoverButton pageId={pageId} />
        ) : null,
      }}
    >
      <PageEditorContent />
    </Shell>
  );
}

/**
 * Inner component for local projects
 */
function PageEditorLayoutContentLocal() {
  const { t } = useTranslation(["editor", "projects"]);
  const { pageId, projectId } = useParams<{ pageId: string; projectId: string }>();
  
  const setOutlinedNode = usePageEditorStore((s) => s.setOutlinedNode);
  const isPreviewMode = usePageEditorStore((s) => s.isPreviewMode);
  const setPreviewMode = usePageEditorStore((s) => s.setPreviewMode);
  const currentPageName = usePageEditorStore((s) => s.currentPageName);

  const localPageQuery = useQueryLocalPage(projectId ?? null, pageId ?? null);
  const { data: localProject } = useQueryLocalProject(projectId ?? null);
  
  const pageName = currentPageName || (localPageQuery.data?.name ?? t("editor:untitledPage"));
  const projectName = localProject?.name ?? t("projects:untitledProject");

  const handleGlobalClick = useCallback((e: MouseEvent) => {
    const target = e.target as HTMLElement;
    
    const isRadioIndicator = target.closest('[data-outline-toggle]');
    if (isRadioIndicator) return;
    
    const isCanvasNode = target.closest('[data-node-id]');
    if (isCanvasNode) return;
    
    // Check if click is on the iframe canvas
    if (target.tagName === 'IFRAME' && target.title === 'Page Canvas') return;
    
    setOutlinedNode(null);
  }, [setOutlinedNode]);

  useEffect(() => {
    document.addEventListener('click', handleGlobalClick, true);
    return () => {
      document.removeEventListener('click', handleGlobalClick, true);
    };
  }, [handleGlobalClick]);

  // Preview mode - full screen without sidebar/inspector
  if (isPreviewMode) {
    return <PreviewModeWrapper onExit={() => startTransition(() => setPreviewMode(false))} />;
  }

  return (
    <Shell 
      sidebar={<PageEditorSidebarLocal />} 
      aside={<PageEditorInspector />}
      sidebarHeader={{
        title: pageName,
        subtitle: projectName,
        titleLoading: localPageQuery.isPending,
        subtitleLoading: false,
        menu: pageId && projectId ? (
          <PageEditorMenu
            projectId={projectId}
            pageId={pageId}
            pageName={pageName}
            isLocalProject
          />
        ) : null,
        actions: pageId ? (
          <PreviewPopoverButton pageId={pageId} />
        ) : null,
      }}
    >
      <PageEditorContent />
    </Shell>
  );
}

export { PageEditorSidebar } from "./components/PageEditorSidebar";
export { PageEditorInspector } from "./components/PageEditorInspector";
