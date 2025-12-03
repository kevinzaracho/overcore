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
import { useState } from "react";
import { useThemeEditorContext } from "../../hooks/useThemeEditorContext";
import { InputLabelInfoGroup } from "../../components/InputLabelInfoGroup";

const FONT_SIZE_KEYS = ["xs", "sm", "md", "lg", "xl"] as const;
type FontSizeKey = (typeof FONT_SIZE_KEYS)[number];

function extractNumberFromCalc(input: string | number): number {
  if (typeof input === "number") return input;
  const match = input.match(/calc\(\s*([0-9.]+)rem/i);
  if (!match) {
    const plainMatch = input.match(/([0-9.]+)rem/i);
    if (plainMatch) return parseFloat(plainMatch[1]);
    return 0;
  }
  return parseFloat(match[1]);
}

function generateCalcString(value: number): string {
  return `calc(${value}rem * var(--mantine-scale))`;
}

function FontSizePopover({ sizeKey }: { sizeKey: FontSizeKey }) {
  const { themeData, updateTheme, isWorking } = useThemeEditorContext();
  const [popoverOpened, setPopoverOpened] = useState(false);
  const [localValue, setLocalValue] = useState<number | null>(null);

  const fontSizes = themeData?.fontSizes ?? DEFAULT_THEME.fontSizes;
  const sizeValue = fontSizes[sizeKey];
  const currentValue = sizeValue ? extractNumberFromCalc(sizeValue) : 0;

  const handleApply = async () => {
    if (localValue === null) return;
    try {
      const newFontSizes = { ...fontSizes };
      newFontSizes[sizeKey] = generateCalcString(localValue);
      updateTheme({ fontSizes: newFontSizes });
    } catch (error) {
      notifications.show({
        title: "Failed to update font size",
        message: error instanceof Error ? error.message : "Unknown error",
        color: "red",
      });
    }
  };

  const handleOpenChange = (opened: boolean) => {
    setPopoverOpened(opened);
    if (opened) {
      setLocalValue(currentValue);
    } else {
      setLocalValue(null);
    }
  };

  const hasChanges = localValue !== null && localValue !== currentValue;

  return (
    <Popover withArrow width={250} opened={popoverOpened} onChange={handleOpenChange}>
      <Popover.Target>
        <ActionIcon
          size="md"
          variant="default"
          disabled={isWorking}
          onClick={() => setPopoverOpened((o) => !o)}
        >
          <Text size="xs" fw={600}>
            {sizeKey}
          </Text>
        </ActionIcon>
      </Popover.Target>

      <Popover.Dropdown>
        {sizeValue ? (
          <Stack gap="sm">
            <NumberInput
              label={`${sizeKey} * global scale`}
              description={generateCalcString(localValue ?? currentValue)}
              value={localValue ?? currentValue}
              min={0}
              max={5}
              step={0.0625}
              onChange={(val) => setLocalValue(typeof val === "number" ? val : currentValue)}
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
        ) : (
          <Text c="red">Error: fontSizes.{sizeKey} not defined</Text>
        )}
      </Popover.Dropdown>
    </Popover>
  );
}

export function FontSizesControl() {
  const { themeData } = useThemeEditorContext();

  return (
    <Group justify="space-between">
      <InputLabelInfoGroup
        label="Font Sizes"
        info={
          <Text size="sm">
            Font size values used for text throughout the theme.
          </Text>
        }
      />

      {!themeData?.fontSizes ? (
        <Text c="red" size="sm">
          Error loading font sizes
        </Text>
      ) : (
        <ActionIcon.Group>
          {FONT_SIZE_KEYS.map((key) => (
            <FontSizePopover key={key} sizeKey={key} />
          ))}
        </ActionIcon.Group>
      )}
    </Group>
  );
}
