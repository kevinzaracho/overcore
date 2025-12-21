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

const SPACING_KEYS = ["xs", "sm", "md", "lg", "xl"] as const;
type SpacingKey = (typeof SPACING_KEYS)[number];

function extractNumberFromCalc(input: string | number): number {
  if (typeof input === "number") return input;
  const match = input.match(/calc\(\s*([0-9.]+)rem/i);
  if (!match) {
    // Try to parse as plain number with rem
    const plainMatch = input.match(/([0-9.]+)rem/i);
    if (plainMatch) return parseFloat(plainMatch[1]);
    return 0;
  }
  return parseFloat(match[1]);
}

function generateCalcString(value: number): string {
  return `calc(${value}rem * var(--mantine-scale))`;
}

function SpacingPopover({ spacingKey }: { spacingKey: SpacingKey }) {
  const { themeData, updateTheme, isWorking } = useThemeEditorContext();
  const [popoverOpened, setPopoverOpened] = useState(false);
  const [localValue, setLocalValue] = useState<number | null>(null);

  const spacing = themeData?.spacing ?? DEFAULT_THEME.spacing;
  const spacingValue = spacing[spacingKey];
  const currentValue = spacingValue ? extractNumberFromCalc(spacingValue) : 0;

  const handleApply = async () => {
    if (localValue === null) return;
    try {
      const newSpacing = { ...spacing };
      newSpacing[spacingKey] = generateCalcString(localValue);
      updateTheme({ spacing: newSpacing });
    } catch (error) {
      notifications.show({
        title: "Failed to update spacing",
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
            {spacingKey}
          </Text>
        </ActionIcon>
      </Popover.Target>

      <Popover.Dropdown>
        {spacingValue ? (
          <Stack gap="sm">
            <NumberInput
              label={`${spacingKey} * global scale`}
              description={generateCalcString(localValue ?? currentValue)}
              value={localValue ?? currentValue}
              min={0}
              max={5}
              step={0.125}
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
          <Text c="red">Error: spacing.{spacingKey} not defined</Text>
        )}
      </Popover.Dropdown>
    </Popover>
  );
}

export function SpacingControl() {
  const { themeData } = useThemeEditorContext();

  return (
    <Group justify="space-between">
      <InputLabelInfoGroup
        label="Spacing"
        info={
          <Text size="sm">
            Spacing values used for margins, paddings, and gaps throughout the theme.
          </Text>
        }
      />

      {!themeData?.spacing ? (
        <Text c="red" size="sm">
          Error loading spacing
        </Text>
      ) : (
        <ActionIcon.Group>
          {SPACING_KEYS.map((key) => (
            <SpacingPopover key={key} spacingKey={key} />
          ))}
        </ActionIcon.Group>
      )}
    </Group>
  );
}
