import { Box, Center, Loader, ScrollArea, Stack, Text } from "@mantine/core";
import { useQueryPageDetails } from "../api/queryPageDetails";
import { renderPage } from "@renderer/page-renderer";
import type { PageNode } from "@overcore/shared/schemas";

interface PagePreviewProps {
  pageId: string;
}

export function PagePreview({ pageId }: PagePreviewProps) {
  const { queryPageDetails } = useQueryPageDetails({ pageId });

  if (queryPageDetails.isPending) {
    return (
      <Center h="100%">
        <Stack align="center" gap="md">
          <Loader size="lg" />
        </Stack>
      </Center>
    );
  }

  if (queryPageDetails.isError || !queryPageDetails.data) {
    return (
      <Center h="100%">
        <Text c="dimmed">Unable to load page preview</Text>
      </Center>
    );
  }

  const { nodesJson } = queryPageDetails.data;

  // Normalize nodesJson to always be an array
  const nodes: PageNode[] = Array.isArray(nodesJson) ? nodesJson : [nodesJson];

  if (nodes.length === 0) {
    return (
      <Center h="100%">
        <Text c="dimmed">This page is empty</Text>
      </Center>
    );
  }

  return (
    <ScrollArea h="100%" w="100%">
      <Box p="md" style={{ pointerEvents: "none" }}>
        {renderPage(nodes)}
      </Box>
    </ScrollArea>
  );
}
