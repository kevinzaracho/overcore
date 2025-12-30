/**
 * Preview Panel for Sidebar
 *
 * Shows existing previews for the current page with options to:
 * - View preview inline (fullscreen in editor)
 * - View preview in new tab
 * - Copy share link
 * - Delete preview
 */

import {
  Box,
  Stack,
  Text,
  Group,
  ActionIcon,
  Tooltip,
  Paper,
  Badge,
  Skeleton,
  Button,
  Collapse,
  Divider,
} from "@mantine/core";
import {
  IconExternalLink,
  IconTrash,
  IconLink,
  IconChevronDown,
  IconChevronRight,
  IconEye,
  IconPlus,
  IconPlayerPlay,
} from "@tabler/icons-react";
import { useTranslation } from "react-i18next";
import { notifications } from "@mantine/notifications";
import { useDisclosure } from "@mantine/hooks";
import {
  useQueryPreviewsByPage,
  useMutationDeletePreview,
  useMutationCreatePreview,
  getPreviewUrl,
} from "@features/pages/api";
import { usePageEditorStore } from "@features/pages/store/pageEditorStore";

interface PreviewPanelProps {
  /** Page ID to show previews for */
  pageId: string;
}

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffMins < 1) return "just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  
  return date.toLocaleDateString();
}

function isExpired(expiresAt: string | null): boolean {
  if (!expiresAt) return false;
  return new Date(expiresAt) < new Date();
}

export function PreviewPanel({ pageId }: PreviewPanelProps) {
  const { t } = useTranslation("editor");
  const [opened, { toggle }] = useDisclosure(false);
  const setPreviewMode = usePageEditorStore((s) => s.setPreviewMode);
  
  const { data: previews, isLoading, error } = useQueryPreviewsByPage(pageId);
  const deleteMutation = useMutationDeletePreview();
  const createMutation = useMutationCreatePreview();

  const handlePreviewInline = () => {
    setPreviewMode(true);
  };

  const handleOpenPreview = (previewId: string) => {
    const url = getPreviewUrl(previewId);
    window.open(url, "_blank");
  };

  const handleCopyLink = async (previewId: string) => {
    const url = getPreviewUrl(previewId);
    await navigator.clipboard.writeText(url);
    notifications.show({
      title: t("linkCopied", "Link copied!"),
      message: t("previewLinkCopied", "Preview link copied to clipboard"),
      color: "green",
    });
  };

  const handleDelete = async (previewId: string) => {
    try {
      await deleteMutation.mutateAsync({ previewId });
      notifications.show({
        title: t("previewDeleted", "Preview deleted"),
        message: t("previewDeletedMessage", "The preview has been deleted"),
        color: "green",
      });
    } catch (err) {
      notifications.show({
        title: t("error", "Error"),
        message: err instanceof Error ? err.message : t("unknownError"),
        color: "red",
      });
    }
  };

  const handleCreateNew = async () => {
    try {
      const result = await createMutation.mutateAsync({ pageId });
      const url = getPreviewUrl(result.id);
      window.open(url, "_blank");
      notifications.show({
        title: t("previewCreated", "Preview created"),
        message: t("previewOpenedInNewTab", "Preview opened in a new tab"),
        color: "green",
      });
    } catch (err) {
      notifications.show({
        title: t("error", "Error"),
        message: err instanceof Error ? err.message : t("unknownError"),
        color: "red",
      });
    }
  };

  const previewCount = previews?.items?.length ?? 0;

  return (
    <Box>
      {/* Collapsible Header */}
      <Button
        variant="subtle"
        fullWidth
        radius={0}
        onClick={toggle}
        justify="space-between"
        rightSection={
          <Group gap="xs">
            {previewCount > 0 && (
              <Badge size="xs" variant="light" color="blue">
                {previewCount}
              </Badge>
            )}
            {opened ? <IconChevronDown size={14} /> : <IconChevronRight size={14} />}
          </Group>
        }
        leftSection={<IconEye size={16} />}
        styles={{
          root: { paddingLeft: 8, paddingRight: 8 },
          label: { flex: 1 },
        }}
      >
        {t("previews", "Previews")}
      </Button>

      <Collapse in={opened}>
        <Stack gap="xs" p="xs">
          {/* Preview Inline Button */}
          <Button
            variant="default"
            size="xs"
            leftSection={<IconPlayerPlay size={14} />}
            onClick={handlePreviewInline}
            fullWidth
          >
            {t("previewInline", "Preview Inline")}
          </Button>

          <Divider label={t("shareableLinks", "Shareable Links")} labelPosition="center" />

          {/* Create New Shareable Preview */}
          <Button
            variant="light"
            size="xs"
            leftSection={<IconPlus size={14} />}
            onClick={handleCreateNew}
            loading={createMutation.isPending}
            fullWidth
          >
            {t("createNewPreview", "Create New Preview")}
          </Button>

          {/* Loading State */}
          {isLoading && (
            <Stack gap="xs">
              <Skeleton height={50} radius="sm" />
              <Skeleton height={50} radius="sm" />
            </Stack>
          )}

          {/* Error State */}
          {error && (
            <Text size="xs" c="red" ta="center">
              {t("errorLoadingPreviews", "Error loading previews")}
            </Text>
          )}

          {/* Empty State */}
          {!isLoading && !error && previewCount === 0 && (
            <Text size="xs" c="dimmed" ta="center" py="sm">
              {t("noPreviewsYet", "No previews yet")}
            </Text>
          )}

          {/* Preview List */}
          {previews?.items?.map((preview) => (
            <Paper
              key={preview.id}
              p="xs"
              withBorder
              radius="sm"
              style={{ opacity: isExpired(preview.expiresAt) ? 0.5 : 1 }}
            >
              <Group justify="space-between" wrap="nowrap">
                <Box style={{ flex: 1, minWidth: 0 }}>
                  <Group gap={4}>
                    <Text size="xs" fw={500} truncate>
                      {preview.pageName || t("untitledPage", "Untitled")}
                    </Text>
                    {isExpired(preview.expiresAt) && (
                      <Badge size="xs" color="red" variant="light">
                        {t("expired", "Expired")}
                      </Badge>
                    )}
                    {!preview.isPublic && (
                      <Badge size="xs" color="gray" variant="light">
                        {t("private", "Private")}
                      </Badge>
                    )}
                  </Group>
                  <Group gap={4}>
                    <Text size="xs" c="dimmed">
                      {formatDate(preview.createdAt)}
                    </Text>
                    {preview.viewCount > 0 && (
                      <Text size="xs" c="dimmed">
                        • {preview.viewCount} {t("views", "views")}
                      </Text>
                    )}
                  </Group>
                </Box>

                <Group gap={4}>
                  <Tooltip label={t("openInNewTab", "Open in New Tab")}>
                    <ActionIcon
                      size="sm"
                      variant="subtle"
                      onClick={() => handleOpenPreview(preview.id)}
                    >
                      <IconExternalLink size={14} />
                    </ActionIcon>
                  </Tooltip>

                  <Tooltip label={t("copyLink", "Copy Link")}>
                    <ActionIcon
                      size="sm"
                      variant="subtle"
                      onClick={() => handleCopyLink(preview.id)}
                    >
                      <IconLink size={14} />
                    </ActionIcon>
                  </Tooltip>

                  <Tooltip label={t("delete", "Delete")}>
                    <ActionIcon
                      size="sm"
                      variant="subtle"
                      color="red"
                      onClick={() => handleDelete(preview.id)}
                      loading={deleteMutation.isPending}
                    >
                      <IconTrash size={14} />
                    </ActionIcon>
                  </Tooltip>
                </Group>
              </Group>
            </Paper>
          ))}
        </Stack>
      </Collapse>
    </Box>
  );
}
