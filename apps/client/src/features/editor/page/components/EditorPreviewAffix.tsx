import {
  Affix,
  ActionIcon,
  Popover,
  Stack,
  Button,
  Text,
  Tooltip,
  Divider,
} from "@mantine/core";
import {
  IconEye,
  IconExternalLink,
  IconLink,
  IconDeviceFloppy,
  IconPlayerPlay,
} from "@tabler/icons-react";
import { useState, useCallback } from "react";
import { useTranslation } from "react-i18next";
import { useParams } from "react-router";
import { notifications } from "@mantine/notifications";
import { 
  useMutationCreatePreview, 
  useMutationCreatePreviewFromNodes,
  getPreviewUrl 
} from "@features/pages/api";
import { usePageEditorStore } from "@features/pages/store/pageEditorStore";

interface EditorPreviewAffixProps {
  /** Position of the Affix. Default: bottom-right */
  position?: "top-left" | "top-right" | "bottom-left" | "bottom-right";
  /** Offset from the edge in pixels. Default: 20 */
  offset?: number;
  /** Callback to toggle inline preview mode */
  onPreviewModeToggle?: () => void;
}

export function EditorPreviewAffix({
  position = "bottom-right",
  offset = 20,
  onPreviewModeToggle,
}: EditorPreviewAffixProps) {
  const { t } = useTranslation("editor");
  const { pageId, projectId } = useParams<{ pageId: string; projectId: string }>();
  const [opened, setOpened] = useState(false);
  
  // Get current state from editor store
  const nodesJson = usePageEditorStore((s) => s.nodesJson);
  const canvasSettings = usePageEditorStore((s) => s.canvasSettings);
  const currentPageName = usePageEditorStore((s) => s.currentPageName);
  const isDirty = usePageEditorStore((s) => s.isDirty);

  // Mutations
  const createPreviewMutation = useMutationCreatePreview();
  const createPreviewFromNodesMutation = useMutationCreatePreviewFromNodes();

  const isLoading = createPreviewMutation.isPending || createPreviewFromNodesMutation.isPending;

  // Calculate position
  const affixPosition = {
    top: position.includes("top") ? offset : undefined,
    bottom: position.includes("bottom") ? offset : undefined,
    left: position.includes("left") ? offset : undefined,
    right: position.includes("right") ? offset : undefined,
  };

  // Create preview from saved page
  const handleCreateFromSaved = useCallback(async () => {
    if (!pageId) return;
    
    try {
      const result = await createPreviewMutation.mutateAsync({ pageId });
      const url = getPreviewUrl(result.id);
      
      // Open in new tab
      window.open(url, "_blank");
      
      notifications.show({
        title: t("previewCreated", "Preview created"),
        message: t("previewOpenedInNewTab", "Preview opened in a new tab"),
        color: "green",
      });
      
      setOpened(false);
    } catch (error) {
      notifications.show({
        title: t("error", "Error"),
        message: error instanceof Error ? error.message : t("unknownError", "Unknown error"),
        color: "red",
      });
    }
  }, [pageId, createPreviewMutation, t]);

  // Create preview from current (unsaved) state
  const handleCreateFromCurrent = useCallback(async () => {
    if (!currentPageName) return;
    
    try {
      const result = await createPreviewFromNodesMutation.mutateAsync({
        nodesJson: nodesJson,
        settings: { canvas: canvasSettings },
        pageName: currentPageName,
        sourcePageId: pageId,
        sourceProjectId: projectId,
      });
      const url = getPreviewUrl(result.id);
      
      // Open in new tab
      window.open(url, "_blank");
      
      notifications.show({
        title: t("previewCreated", "Preview created"),
        message: t("previewWithCurrentChanges", "Preview created with your current changes"),
        color: "green",
      });
      
      setOpened(false);
    } catch (error) {
      notifications.show({
        title: t("error", "Error"),
        message: error instanceof Error ? error.message : t("unknownError", "Unknown error"),
        color: "red",
      });
    }
  }, [nodesJson, canvasSettings, currentPageName, pageId, projectId, createPreviewFromNodesMutation, t]);

  // Create and copy link
  const handleCopyLink = useCallback(async () => {
    if (!pageId) return;
    
    try {
      const result = await createPreviewMutation.mutateAsync({ pageId });
      const url = getPreviewUrl(result.id);
      
      await navigator.clipboard.writeText(url);
      
      notifications.show({
        title: t("linkCopied", "Link copied!"),
        message: t("previewLinkCopied", "Preview link copied to clipboard"),
        color: "green",
      });
      
      setOpened(false);
    } catch (error) {
      notifications.show({
        title: t("error", "Error"),
        message: error instanceof Error ? error.message : t("unknownError", "Unknown error"),
        color: "red",
      });
    }
  }, [pageId, createPreviewMutation, t]);

  if (!pageId) return null;

  return (
    <Affix position={affixPosition} zIndex={200}>
      <Popover
        opened={opened}
        onChange={setOpened}
        position="top-end"
        withArrow
        shadow="md"
        width={280}
      >
        <Popover.Target>
          <Tooltip label={t("preview", "Preview")} position="left" withArrow>
            <ActionIcon
              size="xl"
              radius="xl"
              variant="filled"
              color="blue"
              onClick={() => setOpened((o) => !o)}
              loading={isLoading}
            >
              <IconEye size={24} />
            </ActionIcon>
          </Tooltip>
        </Popover.Target>

        <Popover.Dropdown>
          <Stack gap="sm">
            <Text fw={500} size="sm">
              {t("previewOptions", "Preview Options")}
            </Text>
            
            <Divider />

            {/* Inline Preview Mode */}
            {onPreviewModeToggle && (
              <Button
                variant="filled"
                leftSection={<IconPlayerPlay size={16} />}
                onClick={() => {
                  setOpened(false);
                  onPreviewModeToggle();
                }}
                fullWidth
              >
                {t("previewInline", "Preview Inline")}
              </Button>
            )}

            {/* Open preview in new tab (saved version) */}
            <Button
              variant="light"
              leftSection={<IconExternalLink size={16} />}
              onClick={handleCreateFromSaved}
              loading={createPreviewMutation.isPending}
              disabled={isLoading}
              fullWidth
            >
              {t("openInNewTab", "Open in New Tab")}
            </Button>

            {/* Open preview with current changes (if unsaved) */}
            {isDirty && (
              <Button
                variant="light"
                color="orange"
                leftSection={<IconDeviceFloppy size={16} />}
                onClick={handleCreateFromCurrent}
                loading={createPreviewFromNodesMutation.isPending}
                disabled={isLoading}
                fullWidth
              >
                {t("previewCurrentChanges", "Preview Current Changes")}
              </Button>
            )}

            {/* Copy share link */}
            <Button
              variant="subtle"
              leftSection={<IconLink size={16} />}
              onClick={handleCopyLink}
              loading={createPreviewMutation.isPending}
              disabled={isLoading}
              fullWidth
            >
              {t("copyShareLink", "Copy Share Link")}
            </Button>

            <Text size="xs" c="dimmed" ta="center">
              {t("previewDescription", "Previews are snapshots that can be shared with anyone.")}
            </Text>
          </Stack>
        </Popover.Dropdown>
      </Popover>
    </Affix>
  );
}
