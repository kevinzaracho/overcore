/**
 * Select Prop Control
 *
 * A dropdown select for props with predefined options.
 * Uses a Button with Popover pattern for compact display.
 */

import {
  Box,
  Button,
  Group,
  Popover,
  SegmentedControl,
  Stack,
  Text,
} from "@mantine/core";
import { useState, useRef } from "react";

export interface SelectPropControlProps {
  label?: string;
  value: string | undefined;
  onChange: (value: string | undefined) => void;
  description?: string;
  options: { value: string; label: string }[];
  placeholder?: string;
  clearable?: boolean;
}

export function SelectPropControl({
  label,
  value,
  onChange,
  description,
  options,
  clearable = true,
}: SelectPropControlProps) {
  const [popoverOpened, setPopoverOpened] = useState(false);
  
  // Track original value for restore on cancel
  const originalValueRef = useRef<string | undefined>(undefined);
  const hasAppliedRef = useRef(false);

  const handleOpenChange = (opened: boolean) => {
    if (opened) {
      // Save original value when opening
      originalValueRef.current = value;
      hasAppliedRef.current = false;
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
  
  const handleValueChange = (val: string) => {
    onChange(val || undefined);  // Apply immediately for preview
  };

  // Find the label for the current value
  const currentLabel = value
    ? options.find((o) => o.value === value)?.label ?? value
    : "–";

  const popoverContent = (
    <Popover withArrow opened={popoverOpened} onChange={handleOpenChange} position="left">
      <Popover.Target>
        <Button
          size="xs"
          variant="default"
          onClick={() => setPopoverOpened((o) => !o)}
        >
          {currentLabel}
        </Button>
      </Popover.Target>

      <Popover.Dropdown>
        <Stack gap="sm">
          <SegmentedControl
            size="xs"
            value={value ?? ""}
            onChange={handleValueChange}
            data={options}
            fullWidth
          />
          <Group justify="space-between">
            {clearable && (
              <Button variant="subtle" color="red" size="xs" onClick={handleClear}>
                Clear
              </Button>
            )}
            <Button
              size="xs"
              onClick={handleApply}
              ml={clearable ? undefined : "auto"}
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
