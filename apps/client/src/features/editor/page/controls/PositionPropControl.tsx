/**
 * Position Prop Control
 *
 * A control for CSS position offset props (top, left, right, bottom, inset).
 * Supports:
 * - Common values (0, auto)
 * - Theme spacing values (xs, sm, md, lg, xl)
 * - Percentage values (25%, 50%, 100%)
 * - Negative values (-xs, -sm, -md, -lg, -xl)
 * - Custom values (10px, 2rem, 50vh, etc.)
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

export interface PositionPropControlProps {
  label?: string;
  value: string | undefined;
  onChange: (value: string | undefined) => void;
  description?: string;
}

// Common position values
const COMMON_VALUES = ["0", "auto"] as const;

// Theme spacing values (positive)
const THEME_SPACING = ["xs", "sm", "md", "lg", "xl"] as const;

// Negative theme spacing values
const NEGATIVE_SPACING = ["-xs", "-sm", "-md", "-lg", "-xl"] as const;

// Common percentage values
const PERCENTAGES = ["25%", "50%", "100%"] as const;

export function PositionPropControl({
  label,
  value,
  onChange,
  description,
}: PositionPropControlProps) {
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
    setCustomInput("");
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

  const isSelected = (val: string) => value === val;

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

      <Popover withArrow opened={popoverOpened} onChange={handleOpenChange} position="left">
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
            {/* Common values */}
            <Box>
              <Text size="xs" c="dimmed" mb="xs">
                Common
              </Text>
              <Group gap="xs">
                {COMMON_VALUES.map((val) => (
                  <Button
                    key={val}
                    size="xs"
                    variant={isSelected(val) ? "filled" : "default"}
                    onClick={() => handlePresetClick(val)}
                  >
                    {val}
                  </Button>
                ))}
              </Group>
            </Box>

            {/* Theme spacing values */}
            <Box>
              <Text size="xs" c="dimmed" mb="xs">
                Theme Spacing
              </Text>
              <Group gap="xs">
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

            {/* Negative spacing */}
            <Box>
              <Text size="xs" c="dimmed" mb="xs">
                Negative
              </Text>
              <Group gap="xs">
                {NEGATIVE_SPACING.map((size) => (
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

            {/* Percentages */}
            <Box>
              <Text size="xs" c="dimmed" mb="xs">
                Percentages
              </Text>
              <Group gap="xs">
                {PERCENTAGES.map((pct) => (
                  <Button
                    key={pct}
                    size="xs"
                    variant={isSelected(pct) ? "filled" : "default"}
                    onClick={() => handlePresetClick(pct)}
                  >
                    {pct}
                  </Button>
                ))}
              </Group>
            </Box>

            {/* Custom input */}
            <Box>
              <Text size="xs" c="dimmed" mb="xs">
                Custom
              </Text>
              <TextInput
                size="xs"
                placeholder="e.g., 10px, 2rem, 50%"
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
