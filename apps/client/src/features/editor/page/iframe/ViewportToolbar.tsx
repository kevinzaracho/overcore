/**
 * Viewport Toolbar
 *
 * Compact toolbar above the canvas that lets users switch between
 * Desktop / Tablet / Mobile viewport widths for responsive preview.
 */

import { Group, SegmentedControl, Text, Box } from "@mantine/core";
import { IconDeviceDesktop, IconDeviceTablet, IconDeviceMobile } from "@tabler/icons-react";
import { VIEWPORT_PRESETS } from "./IframeCanvas";

interface ViewportToolbarProps {
  viewportIndex: number;
  onViewportChange: (index: number) => void;
}

export function ViewportToolbar({ viewportIndex, onViewportChange }: ViewportToolbarProps) {
  const currentPreset = VIEWPORT_PRESETS[viewportIndex] ?? VIEWPORT_PRESETS[0];

  return (
    <Box
      px="md"
      py={6}
      style={{
        borderBottom: "1px solid var(--mantine-color-default-border)",
        backgroundColor: "var(--mantine-color-body)",
        flexShrink: 0,
      }}
    >
      <Group justify="center" gap="sm">
        <SegmentedControl
          size="xs"
          value={String(viewportIndex)}
          onChange={(val) => onViewportChange(Number(val))}
          data={[
            {
              value: "0",
              label: (
                <Group gap={4} wrap="nowrap">
                  <IconDeviceDesktop size={14} />
                  <Text size="xs">Desktop</Text>
                </Group>
              ),
            },
            {
              value: "1",
              label: (
                <Group gap={4} wrap="nowrap">
                  <IconDeviceTablet size={14} />
                  <Text size="xs">Tablet</Text>
                </Group>
              ),
            },
            {
              value: "2",
              label: (
                <Group gap={4} wrap="nowrap">
                  <IconDeviceMobile size={14} />
                  <Text size="xs">Mobile</Text>
                </Group>
              ),
            },
          ]}
        />
        {currentPreset.width && (
          <Text size="xs" c="dimmed">
            {currentPreset.width}px
          </Text>
        )}
      </Group>
    </Box>
  );
}
