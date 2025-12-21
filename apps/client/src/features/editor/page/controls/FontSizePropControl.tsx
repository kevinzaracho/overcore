/**
 * Font Size Prop Control
 *
 * A control for font-size prop (fz).
 * Supports:
 * - Theme size values (xs, sm, md, lg, xl)
 * - Custom values (12px, 1.5rem, 2em, etc.)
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

export interface FontSizePropControlProps {
  label?: string;
  value: string | undefined;
  onChange: (value: string | undefined) => void;
  description?: string;
}

// Theme size values
const THEME_SIZES = ["xs", "sm", "md", "lg", "xl"] as const;

// Common font sizes in rem
const COMMON_SIZES = ["0.75rem", "0.875rem", "1rem", "1.25rem", "1.5rem", "2rem"] as const;

export function FontSizePropControl({
  label,
  value,
  onChange,
  description,
}: FontSizePropControlProps) {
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
            {/* Theme sizes */}
            <Box>
              <Text size="xs" c="dimmed" mb="xs">
                Theme Sizes
              </Text>
              <Group gap="xs">
                {THEME_SIZES.map((size) => (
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

            {/* Common sizes */}
            <Box>
              <Text size="xs" c="dimmed" mb="xs">
                Common Sizes
              </Text>
              <Stack gap="xs">
                <Group gap="xs">
                  {COMMON_SIZES.slice(0, 3).map((size) => (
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
                <Group gap="xs">
                  {COMMON_SIZES.slice(3).map((size) => (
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
              </Stack>
            </Box>

            {/* Custom input */}
            <Box>
              <Text size="xs" c="dimmed" mb="xs">
                Custom
              </Text>
              <TextInput
                size="xs"
                placeholder="e.g., 14px, 1.2rem, 1.5em"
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
