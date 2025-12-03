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

const RADIUS_KEYS = ["xs", "sm", "md", "lg", "xl"] as const;
type RadiusKey = (typeof RADIUS_KEYS)[number];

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

function RadiusPopover({ radiusKey }: { radiusKey: RadiusKey }) {
  const { themeData, updateTheme, isWorking } = useThemeEditorContext();
  const [popoverOpened, setPopoverOpened] = useState(false);
  const [localValue, setLocalValue] = useState<number | null>(null);

  const radius = themeData?.radius ?? DEFAULT_THEME.radius;
  const radiusValue = radius[radiusKey];
  const currentValue = radiusValue ? extractNumberFromCalc(radiusValue) : 0;

  const handleApply = async () => {
    if (localValue === null) return;
    try {
      const newRadius = { ...radius };
      newRadius[radiusKey] = generateCalcString(localValue);
      updateTheme({ radius: newRadius });
    } catch (error) {
      notifications.show({
        title: "Failed to update radius",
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
            {radiusKey}
          </Text>
        </ActionIcon>
      </Popover.Target>

      <Popover.Dropdown>
        {radiusValue ? (
          <Stack gap="sm">
            <NumberInput
              label={`${radiusKey} * global scale`}
              description={generateCalcString(localValue ?? currentValue)}
              value={localValue ?? currentValue}
              min={0}
              max={5}
              step={0.05}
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
          <Text c="red">Error: radius.{radiusKey} not defined</Text>
        )}
      </Popover.Dropdown>
    </Popover>
  );
}

export function RadiusControl() {
  const { themeData } = useThemeEditorContext();

  return (
    <Group justify="space-between">
      <InputLabelInfoGroup
        label="Radius"
        info={
          <Text size="sm">
            Border radius values used for rounded corners throughout the theme.
          </Text>
        }
      />

      {!themeData?.radius ? (
        <Text c="red" size="sm">
          Error loading radius
        </Text>
      ) : (
        <ActionIcon.Group>
          {RADIUS_KEYS.map((key) => (
            <RadiusPopover key={key} radiusKey={key} />
          ))}
        </ActionIcon.Group>
      )}
    </Group>
  );
}
