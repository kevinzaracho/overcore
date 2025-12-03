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

const BREAKPOINT_KEYS = ["xs", "sm", "md", "lg", "xl"] as const;
type BreakpointKey = (typeof BREAKPOINT_KEYS)[number];

function parseBreakpointValue(value: string | number): number {
  if (typeof value === "number") return value;
  const match = value.match(/([0-9.]+)em/i);
  if (match) return parseFloat(match[1]);
  return 0;
}

function BreakpointPopover({ breakpointKey }: { breakpointKey: BreakpointKey }) {
  const { themeData, updateTheme, isWorking } = useThemeEditorContext();

  const breakpoints = themeData?.breakpoints ?? DEFAULT_THEME.breakpoints;
  const breakpointValue = breakpoints[breakpointKey];
  const currentValue = parseBreakpointValue(breakpointValue);

  const [popoverOpened, setPopoverOpened] = useState(false);
  const [localValue, setLocalValue] = useState<number | null>(null);

  const handleOpenChange = (opened: boolean) => {
    setPopoverOpened(opened);
    if (opened) {
      setLocalValue(currentValue);
    } else {
      setLocalValue(null);
    }
  };

  const displayValue = localValue ?? currentValue;

  const handleApply = async () => {
    if (localValue === null) return;
    try {
      const newBreakpoints = { ...breakpoints };
      newBreakpoints[breakpointKey] = `${localValue}em`;

      updateTheme({ breakpoints: newBreakpoints });
    } catch (error) {
      notifications.show({
        title: "Failed to update breakpoint",
        message: error instanceof Error ? error.message : "Unknown error",
        color: "red",
      });
    }
  };

  const hasChanges = localValue !== null && localValue !== currentValue;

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
            {breakpointKey}
          </Text>
        </ActionIcon>
      </Popover.Target>

      <Popover.Dropdown>
        {breakpointValue ? (
          <Stack gap="sm">
            <NumberInput
              label={`${breakpointKey} breakpoint (em)`}
              value={displayValue}
              min={0}
              max={200}
              step={1}
              onChange={(v) => setLocalValue(typeof v === "string" ? parseFloat(v) || 0 : v)}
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
          <Text c="red">Error: breakpoints.{breakpointKey} not defined</Text>
        )}
      </Popover.Dropdown>
    </Popover>
  );
}

export function BreakpointsControl() {
  const { themeData } = useThemeEditorContext();

  return (
    <Group justify="space-between">
      <InputLabelInfoGroup
        label="Breakpoints"
        info={
          <Text size="sm">
            Breakpoint values used for responsive design. Values are in em units.
          </Text>
        }
      />

      {!themeData?.breakpoints ? (
        <Text c="red" size="sm">
          Error loading breakpoints
        </Text>
      ) : (
        <ActionIcon.Group>
          {BREAKPOINT_KEYS.map((key) => (
            <BreakpointPopover key={key} breakpointKey={key} />
          ))}
        </ActionIcon.Group>
      )}
    </Group>
  );
}
