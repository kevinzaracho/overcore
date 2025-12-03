/**
 * Spacing Prop Control
 * 
 * A control for spacing props (p, m, gap, etc.) using theme spacing values.
 */

import {
  ActionIcon,
  Box,
  Button,
  Group,
  Popover,
  SegmentedControl,
  Stack,
  Text,
} from "@mantine/core";
import { useState } from "react";

export interface SpacingPropControlProps {
  label?: string;
  value: string | number | undefined;
  onChange: (value: string | undefined) => void;
  description?: string;
}

const SPACING_OPTIONS = ["0", "xs", "sm", "md", "lg", "xl"];

export function SpacingPropControl({
  label,
  value,
  onChange,
  description,
}: SpacingPropControlProps) {
  const [popoverOpened, setPopoverOpened] = useState(false);
  const [localValue, setLocalValue] = useState<string>("");

  const handleOpenChange = (opened: boolean) => {
    setPopoverOpened(opened);
    if (opened) {
      setLocalValue(String(value ?? ""));
    }
  };

  const handleApply = () => {
    onChange(localValue || undefined);
    setPopoverOpened(false);
  };

  const displayValue = value !== undefined ? String(value) : "–";

  return (
    <Group justify="space-between" wrap="nowrap" gap="md">
      {(label || description) && (
        <Box style={{ minWidth: 0, flex: 1 }}>
          {label && <Text size="sm">{label}</Text>}
          {description && (
            <Text size="xs" c="dimmed" lineClamp={1}>
              {description}
            </Text>
          )}
        </Box>
      )}

      <Popover withArrow opened={popoverOpened} onChange={handleOpenChange}>
        <Popover.Target>
          <ActionIcon
            variant="default"
            size="md"
            onClick={() => setPopoverOpened((o) => !o)}
          >
            <Text size="xs" fw={500}>
              {displayValue}
            </Text>
          </ActionIcon>
        </Popover.Target>

        <Popover.Dropdown>
          <Stack gap="sm">
            <SegmentedControl
              size="xs"
              value={localValue}
              onChange={setLocalValue}
              data={[
                { value: "", label: "–" },
                ...SPACING_OPTIONS.map(o => ({ value: o, label: o }))
              ]}
            />

            <Button
              size="xs"
              onClick={handleApply}
              disabled={localValue === String(value ?? "")}
              fullWidth
            >
              Apply
            </Button>
          </Stack>
        </Popover.Dropdown>
      </Popover>
    </Group>
  );
}
