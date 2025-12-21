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
import { useState, useRef } from "react";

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
  
  // Track original value for restore on cancel
  const originalValueRef = useRef<number | undefined>(undefined);
  const hasAppliedRef = useRef(false);

  const handleOpenChange = (opened: boolean) => {
    if (opened) {
      // Save original value when opening
      originalValueRef.current = value;
      hasAppliedRef.current = false;
      setLocalValue(value ?? 1);
    } else {
      // Restore if not applied
      if (!hasAppliedRef.current) {
        onChange(originalValueRef.current);
      }
    }
    setPopoverOpened(opened);
  };

  const handleApply = () => {
    hasAppliedRef.current = true;
    setPopoverOpened(false);
  };

  const handleClear = () => {
    hasAppliedRef.current = true;
    onChange(undefined);
    setPopoverOpened(false);
  };

  // Clamp value between 0 and 1, and apply immediately for preview
  const handleLocalValueChange = (v: number | string) => {
    let newValue: number;
    if (typeof v === "string") {
      const parsed = parseFloat(v.replace(",", "."));
      if (!isNaN(parsed)) {
        newValue = Math.max(0, Math.min(1, parsed));
      } else {
        return;
      }
    } else {
      newValue = Math.max(0, Math.min(1, v));
    }
    setLocalValue(newValue);
    onChange(newValue === 1 ? undefined : newValue);  // Apply immediately for preview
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
          <Group grow>
            <Button
              size="xs"
              onClick={handleApply}
            >
              Apply
            </Button>
            <Button
              size="xs"
              variant="default"
              onClick={handleClear}
              disabled={value === undefined}
            >
              Clear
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
