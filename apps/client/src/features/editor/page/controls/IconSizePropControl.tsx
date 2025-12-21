/**
 * Icon Size Prop Control
 * 
 * A selector for icon sizes with preset options and custom input.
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

interface IconSizePropControlProps {
  label: string;
  value: string | undefined;
  onChange: (value: string | undefined) => void;
  description?: string;
  options?: { value: string; label: string }[];
}

const defaultOptions = [
  { value: "0.8rem", label: "0.8rem" },
  { value: "1rem", label: "1rem" },
  { value: "1.25rem", label: "1.25rem" },
  { value: "1.5rem", label: "1.5rem" },
];

export function IconSizePropControl({
  label,
  value,
  onChange,
  description,
  options = defaultOptions,
}: IconSizePropControlProps) {
  const [opened, setOpened] = useState(false);
  const [customValue, setCustomValue] = useState("");
  
  // Track original value for restore on cancel
  const originalValueRef = useRef<string | undefined>(undefined);
  const hasAppliedRef = useRef(false);

  const currentValue = value || "1rem";

  const handleOpenChange = (newOpened: boolean) => {
    if (newOpened) {
      // Save original value when opening
      originalValueRef.current = value;
      hasAppliedRef.current = false;
    } else {
      // Restore if not applied
      if (!hasAppliedRef.current) {
        onChange(originalValueRef.current);
      }
    }
    setOpened(newOpened);
  };

  const handleSelectPreset = (size: string) => {
    onChange(size);  // Apply immediately for preview
  };

  const handleApply = () => {
    hasAppliedRef.current = true;
    setOpened(false);
    setCustomValue("");
  };

  const handleApplyCustom = () => {
    if (customValue.trim()) {
      onChange(customValue.trim());  // Apply immediately for preview
      setCustomValue("");
    }
  };

  const handleClear = () => {
    hasAppliedRef.current = true;
    onChange(undefined);
    setOpened(false);
    setCustomValue("");
  };

  return (
    <Group justify="space-between">
      <Box>
        <Text size="sm">{label}</Text>
        {description && (
          <Text size="xs" c="dimmed">
            {description}
          </Text>
        )}
      </Box>

      <Popover
        opened={opened}
        onChange={handleOpenChange}
        width={220}
        position="bottom-end"
        shadow="md"
      >
        <Popover.Target>
          <Button
            variant="default"
            size="xs"
            onClick={() => setOpened((o) => !o)}
          >
            {currentValue}
          </Button>
        </Popover.Target>

        <Popover.Dropdown>
          <Stack gap="xs">
            <Text size="xs" fw={500} c="dimmed">
              Presets
            </Text>
            <Group gap="xs">
              {options.map((opt) => (
                <Button
                  key={opt.value}
                  variant={currentValue === opt.value ? "filled" : "default"}
                  size="xs"
                  onClick={() => handleSelectPreset(opt.value)}
                >
                  {opt.label}
                </Button>
              ))}
            </Group>

            <Text size="xs" fw={500} c="dimmed" mt="xs">
              Custom
            </Text>
            <Group gap="xs">
              <TextInput
                size="xs"
                placeholder="e.g., 2rem, 24px"
                value={customValue}
                onChange={(e) => setCustomValue(e.currentTarget.value)}
                style={{ flex: 1 }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    handleApplyCustom();
                  }
                }}
              />
              <Button size="xs" onClick={handleApplyCustom}>
                Apply
              </Button>
            </Group>

            <Button
              variant="subtle"
              size="xs"
              color="gray"
              fullWidth
              onClick={handleClear}
              mt="xs"
            >
              Reset to default
            </Button>
            
            <Button size="xs" fullWidth onClick={handleApply}>
              Apply
            </Button>
          </Stack>
        </Popover.Dropdown>
      </Popover>
    </Group>
  );
}
