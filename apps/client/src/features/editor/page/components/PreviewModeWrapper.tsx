/**
 * Preview Mode Wrapper
 *
 * Renders the page in preview mode without editor controls:
 * - Full width canvas (no sidebar or inspector)
 * - Non-editable, view-only mode
 * - Exit button to return to editor
 */

import {
  Box,
  ActionIcon,
  Tooltip,
  Paper,
  Group,
  Text,
  Transition,
} from "@mantine/core";
import { IconX, IconEye } from "@tabler/icons-react";
import { useTranslation } from "react-i18next";
import { usePageEditorStore } from "@features/pages/store/pageEditorStore";
import { renderPage } from "@features/pages/page-renderer";

interface PreviewModeWrapperProps {
  /** Callback when user exits preview mode */
  onExit: () => void;
}

export function PreviewModeWrapper({ onExit }: PreviewModeWrapperProps) {
  const { t } = useTranslation("editor");
  
  // Get page data from store
  const nodesJson = usePageEditorStore((s) => s.nodesJson);
  const canvasSettings = usePageEditorStore((s) => s.canvasSettings);
  const currentPageName = usePageEditorStore((s) => s.currentPageName);

  return (
    <Box
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "auto",
      }}
    >
      {/* Preview Mode Header Bar */}
      <Transition mounted={true} transition="slide-down" duration={200}>
        {(styles) => (
          <Paper
            style={{
              ...styles,
              position: "fixed",
              top: 12,
              left: "50%",
              transform: "translateX(-50%)",
              zIndex: 1000,
            }}
            shadow="md"
            radius="xl"
            p="xs"
            px="md"
            withBorder
          >
            <Group gap="sm">
              <IconEye size={18} />
              <Text size="sm" fw={500}>
                {t("previewMode", "Preview Mode")}
                {currentPageName && ` - ${currentPageName}`}
              </Text>
              <Tooltip label={t("exitPreview", "Exit Preview")} withArrow>
                <ActionIcon
                  size="sm"
                  variant="subtle"
                  color="red"
                  onClick={onExit}
                >
                  <IconX size={16} />
                </ActionIcon>
              </Tooltip>
            </Group>
          </Paper>
        )}
      </Transition>

      {/* Page Content - Read Only */}
      <Box
        style={{
          width: "100%",
          minHeight: "100%",
          paddingTop: 60, // Space for header bar
          backgroundColor: canvasSettings?.backgroundColor || undefined,
        }}
      >
        {renderPage(nodesJson, { editorMode: false })}
      </Box>
    </Box>
  );
}
