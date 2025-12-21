/**
 * Number Prop Control
 * 
 * A number input for numeric props like order, lineClamp, etc.
 * Uses a Button with Popover pattern for compact display.
 */

import {
  Box,
  Button,
  Group,
  NumberInput,
  Popover,
  Stack,
  Text,
} from "@mantine/core";
import { useState, useRef } from "react";

export interface NumberPropControlProps {
  label?: string;
  value: number | undefined;
  onChange: (value: number | undefined) => void;
  description?: string;
  min?: number;
  max?: number;
  step?: number;
  placeholder?: string;
}

export function NumberPropControl({
  label,
  value,
  onChange,
  description,
  min,
  max,
  step = 1,
}: NumberPropControlProps) {
  const [popoverOpened, setPopoverOpened] = useState(false);
  const [localValue, setLocalValue] = useState<number | string>("");
  
  // Track original value for restore on cancel
  const originalValueRef = useRef<number | undefined>(undefined);
  const hasAppliedRef = useRef(false);

  const handleOpenChange = (opened: boolean) => {
    if (opened) {
      // Save original value when opening
      originalValueRef.current = value;
      hasAppliedRef.current = false;
      setLocalValue(value ?? "");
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
    setLocalValue("");
    setPopoverOpened(false);
  };
  
  const handleValueChange = (val: number | string) => {
    setLocalValue(val);
    onChange(val === "" ? undefined : (val as number));  // Apply immediately for preview
  };

  const displayValue = value !== undefined ? String(value) : "–";

  const popoverContent = (
    <Popover withArrow opened={popoverOpened} onChange={handleOpenChange}>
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
          <NumberInput
            size="xs"
            value={localValue}
            onChange={handleValueChange}
            min={min}
            max={max}
            step={step}
            allowDecimal={false}
            autoFocus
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
