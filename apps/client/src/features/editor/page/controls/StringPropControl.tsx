/**
 * String Prop Control
 *
 * A text input for string props like children, label, etc.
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
  Textarea,
} from "@mantine/core";
import { useState, useRef } from "react";

export interface StringPropControlProps {
  label?: string;
  value: string | undefined;
  onChange: (value: string | undefined) => void;
  description?: string;
  placeholder?: string;
  multiline?: boolean;
}

export function StringPropControl({
  label,
  value,
  onChange,
  description,
  placeholder,
  multiline = false,
}: StringPropControlProps) {
  const [popoverOpened, setPopoverOpened] = useState(false);
  const [localValue, setLocalValue] = useState<string>("");
  
  // Track original value for restore on cancel
  const originalValueRef = useRef<string | undefined>(undefined);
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
  
  const handleValueChange = (val: string) => {
    setLocalValue(val);
    onChange(val || undefined);  // Apply immediately for preview
  };

  // For multiline (children prop), keep the textarea approach
  if (multiline) {
    return (
      <Box>
        {label && (
          <Text size="sm" mb={4}>
            {label}
          </Text>
        )}
        {description && (
          <Text size="xs" c="dimmed" mb={4}>
            {description}
          </Text>
        )}
        <Textarea
          size="xs"
          value={value ?? ""}
          onChange={(e) => onChange(e.currentTarget.value || undefined)}
          placeholder={placeholder}
          autosize
          minRows={2}
          maxRows={6}
        />
      </Box>
    );
  }

  // Truncate display value if too long
  const displayValue = value
    ? value.length > 15
      ? `${value.slice(0, 15)}…`
      : value
    : "–";

  const popoverContent = (
    <Popover
      withArrow
      opened={popoverOpened}
      onChange={handleOpenChange}
      width={250}
      position="left"
    >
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
          <TextInput
            size="xs"
            value={localValue}
            onChange={(e) => handleValueChange(e.currentTarget.value)}
            placeholder={placeholder}
            autoFocus
          />
          <Group justify="space-between">
            <Button variant="subtle" color="red" size="xs" onClick={handleClear}>
              Clear
            </Button>
            <Button size="xs" onClick={handleApply}>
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
