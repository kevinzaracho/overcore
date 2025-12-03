import { Button, Group, NumberInput, Popover, Stack, Text } from "@mantine/core";
import { notifications } from "@mantine/notifications";

import { useState } from "react";
import { useThemeEditorContext } from "../../hooks/useThemeEditorContext";
import { InputLabelInfoGroup } from "../../components/InputLabelInfoGroup";

export function HeadingsFontWeightControl() {
  const { themeData, updateTheme, isWorking } = useThemeEditorContext();
  const [popoverOpened, setPopoverOpened] = useState(false);
  const [localValue, setLocalValue] = useState<number | null>(null);

  const currentValue = themeData?.headings?.fontWeight ?? 700;
  const numericValue = typeof currentValue === "string" ? parseInt(currentValue, 10) : currentValue;

  const handleApply = async () => {
    if (localValue === null) return;
    try {
      updateTheme({
        headings: {
          ...themeData?.headings,
          fontWeight: localValue,
        },
      });
    } catch (error) {
      notifications.show({
        title: "Failed to update headings font weight",
        message: error instanceof Error ? error.message : "Unknown error",
        color: "red",
      });
    }
  };

  const handleOpenChange = (opened: boolean) => {
    setPopoverOpened(opened);
    if (opened) {
      setLocalValue(numericValue);
    } else {
      setLocalValue(null);
    }
  };

  const hasChanges = localValue !== null && localValue !== numericValue;

  return (
    <Group justify="space-between">
      <InputLabelInfoGroup
        label="Headings Weight"
        info={
          <Text size="sm">
            The font weight used for all headings (h1-h6).
          </Text>
        }
      />

      <Popover withArrow width={200} opened={popoverOpened} onChange={handleOpenChange}>
        <Popover.Target>
          <Button
            size="xs"
            variant="default"
            onClick={() => setPopoverOpened((o) => !o)}
            disabled={isWorking}
          >
            {numericValue}
          </Button>
        </Popover.Target>

        <Popover.Dropdown>
          <Stack gap="sm">
            <NumberInput
              label="Font Weight"
              value={localValue ?? numericValue}
              onChange={(val) => setLocalValue(typeof val === "number" ? val : numericValue)}
              min={100}
              max={900}
              step={100}
              disabled={isWorking}
            />
            <Button
              size="xs"
              onClick={handleApply}
              disabled={isWorking || !hasChanges}
            >
              Apply
            </Button>
          </Stack>
        </Popover.Dropdown>
      </Popover>
    </Group>
  );
}
