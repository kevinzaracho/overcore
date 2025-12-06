/**
 * Opacity Prop Control
 * 
 * A specialized control for opacity values (0-1).
 * Shows a Slider and NumberInput in a Popover.
 */

import {
  Box,
  Button,
  Group,
  NumberInput,
  Popover,
  Slider,
  Stack,
  Text,
} from "@mantine/core";
import { useState } from "react";

export interface OpacityPropControlProps {
  label?: string;
  value: number | undefined;
  onChange: (value: number | undefined) => void;
  description?: string;
}

export function OpacityPropControl({
  label,
  value,
  onChange,
  description,
}: OpacityPropControlProps) {
  const [popoverOpened, setPopoverOpened] = useState(false);
  const [localValue, setLocalValue] = useState<number>(1);

  const handleOpenChange = (opened: boolean) => {
    setPopoverOpened(opened);
    if (opened) {
      setLocalValue(value ?? 1);
    }
  };

  const handleApply = () => {
    // If value is 1 (default), set to undefined to clean up
    onChange(localValue === 1 ? undefined : localValue);
    setPopoverOpened(false);
  };

  const handleClear = () => {
    onChange(undefined);
    setPopoverOpened(false);
  };

  // Clamp value between 0 and 1
  const handleLocalValueChange = (v: number | string) => {
    if (typeof v === "string") {
      const parsed = parseFloat(v.replace(",", "."));
      if (!isNaN(parsed)) {
        setLocalValue(Math.max(0, Math.min(1, parsed)));
      }
    } else {
      setLocalValue(Math.max(0, Math.min(1, v)));
    }
  };

  const displayValue = value !== undefined ? value.toFixed(1) : "1";

  const popoverContent = (
    <Popover withArrow opened={popoverOpened} onChange={handleOpenChange} width={220}>
      <Popover.Target>
        <Button
          size="xs"
          variant="default"
          onClick={() => setPopoverOpened((o) => !o)}
        >
          {displayValue}
        </Button>
      </Popover.Target>

      <Popover.Dropdown>
        <Stack gap="sm">
          <Slider
            value={localValue ?? 1}
            onChange={handleLocalValueChange}
            min={0}
            max={1}
            step={0.1}
            marks={[
              { value: 0, label: "0" },
              { value: 0.5, label: "0.5" },
              { value: 1, label: "1" },
            ]}
            mb="lg"
          />
          <NumberInput
            size="xs"
            value={localValue}
            onChange={handleLocalValueChange}
            min={0}
            max={1}
            step={0.1}
            decimalScale={2}
            allowDecimal
            decimalSeparator="."
          />
          <Group gap="xs">
            <Button
              size="xs"
              variant="subtle"
              onClick={handleClear}
              disabled={value === undefined}
              style={{ flex: 1 }}
            >
              Clear
            </Button>
            <Button
              size="xs"
              onClick={handleApply}
              disabled={localValue === (value ?? 1)}
              style={{ flex: 1 }}
            >
              Apply
            </Button>
          </Group>
        </Stack>
      </Popover.Dropdown>
    </Popover>
  );

  // If no label, render just the popover button
  if (!label && !description) {
    return popoverContent;
  }

  return (
    <Group justify="space-between" wrap="nowrap">
      <Box style={{ minWidth: 0 }}>
        {label && <Text size="sm">{label}</Text>}
        {description && (
          <Text size="xs" c="dimmed" lineClamp={1}>
            {description}
          </Text>
        )}
      </Box>
      {popoverContent}
    </Group>
  );
}
