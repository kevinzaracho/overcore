/**
 * Preview Mode Wrapper
 *
 * Renders the page in preview mode without editor controls.
 * Uses an iframe (like the editor canvas) so heavy rendering
 * doesn't block the main thread — enter/exit is near-instant.
 */

import {
  Box,
  ActionIcon,
  Tooltip,
  Paper,
  Group,
  Text,
  Affix,
} from "@mantine/core";
import { IconX, IconEye } from "@tabler/icons-react";
import { useTranslation } from "react-i18next";
import { usePageEditorStore } from "@features/pages/store/pageEditorStore";
import { IframeCanvas } from "../iframe/IframeCanvas";
import { usePageFonts } from "@hooks/fonts/use-page-fonts";
import { useMemo, useCallback } from "react";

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

  // Load fonts for the preview iframe
  const previewFontIds = useMemo(() => [] as string[], []);
  const { fontFamilyMap } = usePageFonts(nodesJson, previewFontIds);

  // No-op handlers — preview is read-only
  const noop = useCallback(() => {}, []);
  const noopClick = useCallback((_id: string, _ctrl: boolean) => {}, []);

  return (
    <Box
      style={{
        position: "relative",
        width: "100%",
        height: "100vh",
      }}
    >
      {/* Preview Mode Header Bar */}
      <Affix position={{ top: 12, left: "50%" }} zIndex={1000}>
        <Paper
          style={{
            transform: "translateX(-50%)",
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
      </Affix>

      {/* Page Content — rendered in iframe for performance isolation */}
      <IframeCanvas
        nodesJson={nodesJson}
        selectedNodeId={null}
        outlinedNodeId={null}
        canvasSettings={canvasSettings}
        fontFamilyMap={fontFamilyMap}
        previewProps={null}
        viewportIndex={0}
        onNodeClicked={noopClick}
        onEmptyClick={noop}
      />
    </Box>
  );
}
