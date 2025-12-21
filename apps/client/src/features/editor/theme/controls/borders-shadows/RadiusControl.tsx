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
  
  // Track original value for restore on cancel
  const originalValueRef = useRef<string | null>(null);
  const hasAppliedRef = useRef(false);

  const radius = themeData?.radius ?? DEFAULT_THEME.radius;
  const radiusValue = radius[radiusKey];
  const currentValue = radiusValue ? extractNumberFromCalc(radiusValue) : 0;

  const handleApply = () => {
    hasAppliedRef.current = true;
    setPopoverOpened(false);
  };

  const handleValueChange = (val: number) => {
    try {
      const newRadius = { ...radius };
      newRadius[radiusKey] = generateCalcString(val);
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
    if (opened) {
      originalValueRef.current = radiusValue as string;
      hasAppliedRef.current = false;
    } else {
      if (!hasAppliedRef.current && originalValueRef.current !== null) {
        try {
          const newRadius = { ...radius };
          newRadius[radiusKey] = originalValueRef.current;
          updateTheme({ radius: newRadius });
        } catch (error) {
          // Ignore errors on restore
        }
      }
    }
    setPopoverOpened(opened);
  };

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
              description={generateCalcString(currentValue)}
              value={currentValue}
              min={0}
              max={5}
              step={0.05}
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
