import { useParams } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { Box, Center, Loader, Text, Stack, Paper, useMantineTheme, MantineProvider, createTheme } from "@mantine/core";
import type { MantineColorsTuple, MantineColorShade } from "@mantine/core";
import { IconAlertTriangle } from "@tabler/icons-react";
import { renderPage } from "@renderer/page-renderer";
import type { PageNode } from "@shared/schemas";

// API base URL from environment
const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:3000";

interface PreviewData {
  id: string;
  nodesJson: PageNode[];
  settings: {
    canvas?: {
      backgroundColor?: string;
    };
  } | null;
  themeJson: Record<string, unknown> | null;
  pageName: string;
  createdAt: string;
  expiresAt: string | null;
  isPublic: boolean;
  viewCount: number;
}

async function fetchPreview(previewId: string): Promise<PreviewData> {
  const response = await fetch(`${API_BASE}/api/preview/get?previewId=${previewId}`, {
    credentials: "include",
  });
  
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || `Failed to fetch preview: ${response.status}`);
  }
  
  return response.json();
}

// Convert theme JSON to Mantine theme
function createMantineTheme(themeJson: Record<string, unknown> | null) {
  if (!themeJson) {
    return createTheme({});
  }

  // Extract colors if present
  const colors: Partial<Record<string, MantineColorsTuple>> = {};
  if (themeJson.colors && typeof themeJson.colors === "object") {
    for (const [key, value] of Object.entries(themeJson.colors as Record<string, string[]>)) {
      if (Array.isArray(value) && value.length === 10) {
        colors[key] = value as unknown as MantineColorsTuple;
      }
    }
  }

  // Parse primaryShade
  let primaryShade: MantineColorShade | undefined;
  if (typeof themeJson.primaryShade === "number" && themeJson.primaryShade >= 0 && themeJson.primaryShade <= 9) {
    primaryShade = themeJson.primaryShade as MantineColorShade;
  }

  return createTheme({
    primaryColor: (themeJson.primaryColor as string) || "blue",
    primaryShade,
    colors: Object.keys(colors).length > 0 ? colors : undefined,
    fontFamily: (themeJson.fontFamily as string) || undefined,
    headings: themeJson.headings as { fontFamily?: string } || undefined,
    defaultRadius: (themeJson.defaultRadius as string) || undefined,
  });
}

export function PreviewPage() {
  const { previewId } = useParams<{ previewId: string }>();
  const mantineTheme = useMantineTheme();
  
  const { data: preview, isLoading, error } = useQuery({
    queryKey: ["preview", previewId],
    queryFn: () => fetchPreview(previewId!),
    enabled: !!previewId,
    staleTime: 1000 * 60 * 10, // 10 minutes - previews are immutable
  });

  if (isLoading) {
    return (
      <Center h="100vh">
        <Stack align="center" gap="md">
          <Loader size="lg" />
          <Text c="dimmed">Loading preview...</Text>
        </Stack>
      </Center>
    );
  }

  if (error) {
    return (
      <Center h="100vh">
        <Paper p="xl" withBorder>
          <Stack align="center" gap="md">
            <IconAlertTriangle size={48} color={mantineTheme.colors.red[6]} />
            <Text fw={500} size="lg">Unable to load preview</Text>
            <Text c="dimmed" size="sm">{(error as Error).message}</Text>
          </Stack>
        </Paper>
      </Center>
    );
  }

  if (!preview) {
    return (
      <Center h="100vh">
        <Paper p="xl" withBorder>
          <Stack align="center" gap="md">
            <IconAlertTriangle size={48} color={mantineTheme.colors.yellow[6]} />
            <Text fw={500} size="lg">Preview not found</Text>
            <Text c="dimmed" size="sm">This preview may have expired or been deleted.</Text>
          </Stack>
        </Paper>
      </Center>
    );
  }

  const previewTheme = createMantineTheme(preview.themeJson);
  const backgroundColor = preview.settings?.canvas?.backgroundColor || "transparent";

  return (
    <MantineProvider theme={previewTheme}>
      <Box
        style={{
          minHeight: "100vh",
          backgroundColor,
        }}
      >
        {renderPage(preview.nodesJson)}
      </Box>
    </MantineProvider>
  );
}
