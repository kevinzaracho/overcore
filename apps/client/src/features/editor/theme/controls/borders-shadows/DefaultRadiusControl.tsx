import { Box, Button, Group, MantineRadius, Popover, SegmentedControl, Stack, Text } from "@mantine/core";
import { notifications } from "@mantine/notifications";

import { useState, useRef } from "react";
import { useThemeEditorContext } from "../../hooks/useThemeEditorContext";
import { InputLabelInfoGroup } from "../../components/InputLabelInfoGroup";

const RADIUS_OPTIONS = ["xs", "sm", "md", "lg", "xl"] as MantineRadius[];

// Map radius to approximate pixel values for preview
const radiusPreviewMap: Record<string, string> = {
  xs: "2px",
  sm: "4px",
  md: "8px",
  lg: "16px",
  xl: "32px",
};

export function DefaultRadiusControl() {
  const { themeData, updateTheme, isWorking } = useThemeEditorContext();

  const currentValue = String(themeData?.defaultRadius ?? "sm") as MantineRadius;

  const [popoverOpened, setPopoverOpened] = useState(false);
  
  // Track original value for restore on cancel
  const originalValueRef = useRef<MantineRadius | null>(null);
  const hasAppliedRef = useRef(false);

  const handleApply = () => {
    hasAppliedRef.current = true;
    setPopoverOpened(false);
  };

  const handleValueChange = (value: MantineRadius) => {
    try {
      updateTheme({ defaultRadius: value });
    } catch (error) {
      notifications.show({
        title: "Failed to update default radius",
        message: error instanceof Error ? error.message : "Unknown error",
        color: "red",
      });
    }
  };

  const handleOpenChange = (opened: boolean) => {
    if (opened) {
      originalValueRef.current = currentValue;
      hasAppliedRef.current = false;
    } else {
      if (!hasAppliedRef.current && originalValueRef.current !== null) {
        try {
          updateTheme({ defaultRadius: originalValueRef.current });
        } catch (error) {
          // Ignore errors on restore
        }
      }
    }
    setPopoverOpened(opened);
  };

  return (
    <Group justify="space-between">
      <InputLabelInfoGroup
        label="Default Radius"
        info={
          <Text size="sm">
            The default border radius used when no specific radius is specified.
          </Text>
        }
      />

      <Popover withArrow opened={popoverOpened} onChange={handleOpenChange}>
        <Popover.Target>
          <Button
            variant="default"
            size="xs"
            style={{ cursor: isWorking ? "wait" : "pointer" }}
            onClick={() => setPopoverOpened((o) => !o)}
          >
            <Group gap="xs">
              <Box
                style={{
                  width: "1rem",
                  height: "1rem",
                  backgroundColor: "var(--mantine-color-dimmed)",
                  borderRadius: radiusPreviewMap[currentValue] ?? "4px",
                }}
              />
              <Text size="xs">{currentValue}</Text>
            </Group>
          </Button>
        </Popover.Target>

        <Popover.Dropdown>
          <Stack gap="sm">
            <SegmentedControl
              size="xs"
              value={String(currentValue)}
              onChange={(v) => handleValueChange(v as MantineRadius)}
              data={RADIUS_OPTIONS as string[]}
              disabled={isWorking}
            />
            <Group gap="xs" justify="center">
              {RADIUS_OPTIONS.map((r) => (
                <Box
                  key={r}
                  style={{
                    width: "1.5rem",
                    height: "1.5rem",
                    backgroundColor: currentValue === r 
                      ? "var(--mantine-primary-color-filled)" 
                      : "var(--mantine-color-dimmed)",
                    borderRadius: radiusPreviewMap[r],
                    transition: "all 150ms ease",
                  }}
                />
              ))}
            </Group>
            <Button
              size="xs"
              onClick={handleApply}
              disabled={isWorking}
            >
              Apply
            </Button>
          </Stack>
        </Popover.Dropdown>
      </Popover>
    </Group>
  );
}
