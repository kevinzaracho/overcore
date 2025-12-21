import {
  ActionIcon,
  Button,
  DEFAULT_THEME,
  Group,
  NumberInput,
  Popover,
  Stack,
  Text,
} from "@mantine/core";
import { notifications } from "@mantine/notifications";
import { useState, useRef } from "react";
import { useThemeEditorContext } from "../../hooks/useThemeEditorContext";
import { InputLabelInfoGroup } from "../../components/InputLabelInfoGroup";

const LINE_HEIGHT_KEYS = ["xs", "sm", "md", "lg", "xl"] as const;
type LineHeightKey = (typeof LINE_HEIGHT_KEYS)[number];

function LineHeightPopover({ heightKey }: { heightKey: LineHeightKey }) {
  const { themeData, updateTheme, isWorking } = useThemeEditorContext();
  const [popoverOpened, setPopoverOpened] = useState(false);
  
  // Track original value for restore on cancel
  const originalValueRef = useRef<string | null>(null);
  const hasAppliedRef = useRef(false);

  const lineHeights = themeData?.lineHeights ?? DEFAULT_THEME.lineHeights;
  const heightValue = lineHeights[heightKey];
  const currentValue = heightValue ? parseFloat(String(heightValue)) : 1.5;

  const handleApply = () => {
    hasAppliedRef.current = true;
    setPopoverOpened(false);
  };

  const handleValueChange = (val: number) => {
    try {
      const newLineHeights = { ...lineHeights };
      newLineHeights[heightKey] = String(val);
      updateTheme({ lineHeights: newLineHeights });
    } catch (error) {
      notifications.show({
        title: "Failed to update line height",
        message: error instanceof Error ? error.message : "Unknown error",
        color: "red",
      });
    }
  };

  const handleOpenChange = (opened: boolean) => {
    if (opened) {
      originalValueRef.current = String(heightValue);
      hasAppliedRef.current = false;
    } else {
      if (!hasAppliedRef.current && originalValueRef.current !== null) {
        try {
          const newLineHeights = { ...lineHeights };
          newLineHeights[heightKey] = originalValueRef.current;
          updateTheme({ lineHeights: newLineHeights });
        } catch (error) {
          // Ignore errors on restore
        }
      }
    }
    setPopoverOpened(opened);
  };

  return (
    <Popover withArrow width={200} opened={popoverOpened} onChange={handleOpenChange}>
      <Popover.Target>
        <ActionIcon
          size="md"
          variant="default"
          disabled={isWorking}
          onClick={() => setPopoverOpened((o) => !o)}
        >
          <Text size="xs" fw={600}>
            {heightKey}
          </Text>
        </ActionIcon>
      </Popover.Target>

      <Popover.Dropdown>
        {heightValue ? (
          <Stack gap="sm">
            <NumberInput
              label={`Line height ${heightKey}`}
              value={currentValue}
              min={1}
              max={3}
              step={0.1}
              onChange={(val) => handleValueChange(typeof val === "number" ? val : currentValue)}
              disabled={isWorking}
            />
            <Button
              size="xs"
              onClick={handleApply}
              disabled={isWorking}
            >
              Apply
            </Button>
          </Stack>
        ) : (
          <Text c="red">Error: lineHeights.{heightKey} not defined</Text>
        )}
      </Popover.Dropdown>
    </Popover>
  );
}

export function LineHeightsControl() {
  const { themeData } = useThemeEditorContext();

  return (
    <Group justify="space-between">
      <InputLabelInfoGroup
        label="Line Heights"
        info={
          <Text size="sm">
            Line height values used for text throughout the theme.
          </Text>
        }
      />

      {!themeData?.lineHeights ? (
        <Text c="red" size="sm">
          Error loading line heights
        </Text>
      ) : (
        <ActionIcon.Group>
          {LINE_HEIGHT_KEYS.map((key) => (
            <LineHeightPopover key={key} heightKey={key} />
          ))}
        </ActionIcon.Group>
      )}
    </Group>
  );
}
