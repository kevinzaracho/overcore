/**
 * Spacing Prop Control
 *
 * A control for spacing props (p, m, gap, etc.) using theme spacing values.
 * Supports: xs, sm, md, lg, xl, negative values (-xs, -md, etc.), auto, 0, and custom values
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

export interface SpacingPropControlProps {
  label?: string;
  value: string | number | undefined;
  onChange: (value: string | undefined) => void;
  description?: string;
}

// Theme spacing values
const THEME_SPACING = ["xs", "sm", "md", "lg", "xl"] as const;

export function SpacingPropControl({
  label,
  value,
  onChange,
  description,
}: SpacingPropControlProps) {
  const [popoverOpened, setPopoverOpened] = useState(false);
  const [customInput, setCustomInput] = useState<string>("");
  
  // Track original value for restore on cancel
  const originalValueRef = useRef<string | undefined>(undefined);
  const hasAppliedRef = useRef(false);

  const handleOpenChange = (opened: boolean) => {
    if (opened) {
      // Save original value when opening
      originalValueRef.current = value !== undefined ? String(value) : undefined;
      hasAppliedRef.current = false;
      setCustomInput(value !== undefined ? String(value) : "");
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

  const handlePresetClick = (preset: string) => {
    setCustomInput(preset);
    onChange(preset);  // Apply immediately for preview
  };

  const handleCustomChange = (val: string) => {
    setCustomInput(val);
    onChange(val || undefined);  // Apply immediately for preview
  };

  const displayValue = value !== undefined ? String(value) : "–";

  // Check which value is selected
  const isSelected = (val: string) => value !== undefined && String(value) === val;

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

      <Popover
        withArrow
        opened={popoverOpened}
        onChange={handleOpenChange}
        position="left"
      >
        <Popover.Target>
          <Button
            variant="default"
            size="xs"
            onClick={() => setPopoverOpened((o) => !o)}
          >
            <Text size="xs">{displayValue}</Text>
          </Button>
        </Popover.Target>

        <Popover.Dropdown>
          <Stack gap="sm">
            {/* Theme spacing values */}
            <Box>
              <Text size="xs" c="dimmed" mb="xs">
                Theme Spacing
              </Text>
              <Group gap="xs" grow>
                {THEME_SPACING.map((size) => (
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

            {/* Negative values */}
            <Box>
              <Text size="xs" c="dimmed" mb="xs">
                Negative
              </Text>
              <Group gap="xs">
                {THEME_SPACING.map((size) => (
                  <Button
                    key={`-${size}`}
                    size="xs"
                    variant={isSelected(`-${size}`) ? "filled" : "default"}
                    onClick={() => handlePresetClick(`-${size}`)}
                  >
                    -{size}
                  </Button>
                ))}
              </Group>
            </Box>

            {/* Special values */}
            <Box>
              <Text size="xs" c="dimmed" mb="xs">
                Special
              </Text>
              <Group gap="xs">
                <Button
                  size="xs"
                  variant={isSelected("0") ? "filled" : "default"}
                  onClick={() => handlePresetClick("0")}
                >
                  0
                </Button>
                <Button
                  size="xs"
                  variant={isSelected("auto") ? "filled" : "default"}
                  onClick={() => handlePresetClick("auto")}
                >
                  auto
                </Button>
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
              <Button
                variant="subtle"
                color="red"
                size="xs"
                onClick={handleClear}
              >
                Clear
              </Button>
              <Button size="xs" onClick={handleApply}>
                Apply
              </Button>
            </Group>
          </Stack>
        </Popover.Dropdown>
      </Popover>
    </Group>
  );
}
