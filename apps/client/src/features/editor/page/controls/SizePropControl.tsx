/**
 * Size Prop Control
 *
 * A control for size/radius props (xs, sm, md, lg, xl).
 * Includes preset theme values and custom input.
 * Uses a Button with Popover pattern for compact display.
 */

import {
  Box,
  Button,
  Group,
  Popover,
  Stack,
  Text,
  TextInput,
} from "@mantine/core";
import { useState, useRef } from "react";

export interface SizePropControlProps {
  label?: string;
  value: string | undefined;
  onChange: (value: string | undefined) => void;
  description?: string;
  options?: string[];
  allowClear?: boolean;
}

const DEFAULT_SIZE_OPTIONS = ["xs", "sm", "md", "lg", "xl"];

export function SizePropControl({
  label,
  value,
  onChange,
  description,
  options = DEFAULT_SIZE_OPTIONS,
  allowClear = true,
}: SizePropControlProps) {
  const [popoverOpened, setPopoverOpened] = useState(false);
  const [customInput, setCustomInput] = useState<string>("");
  
  // Track original value for restore on cancel
  const originalValueRef = useRef<string | undefined>(undefined);
  const hasAppliedRef = useRef(false);

  const handleOpenChange = (opened: boolean) => {
    if (opened) {
      // Save original value when opening
      originalValueRef.current = value;
      hasAppliedRef.current = false;
      setCustomInput(value ?? "");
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
    setCustomInput("");
    setPopoverOpened(false);
  };

  const handlePresetClick = (preset: string) => {
    setCustomInput(preset);
    onChange(preset);  // Apply immediately for preview
  };

  const handleCustomChange = (val: string) => {
    setCustomInput(val);
    onChange(val || undefined);  // Apply immediately for preview
  };

  const isSelected = (val: string) => value === val;

  const displayValue = value ?? "–";

  const popoverContent = (
    <Popover withArrow opened={popoverOpened} onChange={handleOpenChange} position="left">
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
        <Stack gap="sm" w={260}>
          {/* Theme sizes */}
          <Box>
            <Text size="xs" c="dimmed" mb="xs">
              Theme Sizes
            </Text>
            <Group gap="xs" grow>
              {options.map((size) => (
                <Button
                  key={size}
                  size="xs"
                  variant={isSelected(size) ? "filled" : "default"}
                  onClick={() => handlePresetClick(size)}
                >
                  {size}
                </Button>
              ))}
            </Group>
          </Box>

          {/* Custom input */}
          <Box>
            <Text size="xs" c="dimmed" mb="xs">
              Custom Value
            </Text>
            <TextInput
              size="xs"
              placeholder="e.g. 10px, 2rem, 50%"
              value={customInput}
              onChange={(e) => handleCustomChange(e.currentTarget.value)}
            />
          </Box>

          {/* Action buttons */}
          <Group justify="space-between">
            {allowClear && (
              <Button variant="subtle" color="red" size="xs" onClick={handleClear}>
                Clear
              </Button>
            )}
            <Button
              size="xs"
              onClick={handleApply}
              ml={allowClear ? undefined : "auto"}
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
