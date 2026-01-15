/**
 * String Prop Control
 *
 * A text input for string props like children, label, etc.
 * Uses a Button with Popover pattern for compact display.
 * 
 * PERFORMANCE OPTIMIZED VERSION:
 * - Uses local state for fast typing feedback
 * - Debounces updates to the store (300ms) for canvas re-renders
 * - Commits immediately on blur to prevent data loss
 * - Syncs from store when value changes externally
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
import { useState, useMemo, useCallback, useEffect } from "react";

export interface StringPropControlProps {
  label?: string;
  value: string | undefined;
  onChange: (value: string | undefined) => void;
  description?: string;
  placeholder?: string;
  multiline?: boolean;
  /** Node ID - used to detect node changes */
  nodeId?: string;
}

/**
 * Internal component for debounced multiline textarea.
 * Uses key-based reset for node changes (passed as key from parent).
 * 
 * This is a "semi-controlled" component:
 * - Uses prop value directly as the source of truth
 * - Only overrides with local pending value while user is actively typing
 * - Pending value is cleared when committed or when prop changes (undo/redo)
 */
function DebouncedTextarea({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (value: string | undefined) => void;
  placeholder?: string;
}) {
  // Pending value while user is typing (before debounce commits)
  // null means no pending - show the prop value
  const [pendingValue, setPendingValue] = useState<string | null>(null);
  // Timer ID for debounce cleanup
  const [timerId, setTimerId] = useState<ReturnType<typeof setTimeout> | null>(null);
  
  // When prop value changes externally (undo/redo), clear pending and show new value
  // This works because React batches this with the render that receives new props
  const displayValue = pendingValue !== null && pendingValue !== value ? pendingValue : value;
  
  const commitToStore = useCallback((newValue: string) => {
    const valueToCommit = newValue || undefined;
    onChange(valueToCommit);
    setPendingValue(null);
    setTimerId(null);
  }, [onChange]);
  
  const handleChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newValue = e.currentTarget.value;
    setPendingValue(newValue);
    
    // Clear existing debounce timer and set new one
    setTimerId((prev) => {
      if (prev) clearTimeout(prev);
      return setTimeout(() => {
        commitToStore(newValue);
      }, 300);
    });
  }, [commitToStore]);
  
  const handleBlur = useCallback(() => {
    // Clear any pending debounce
    setTimerId((prev) => {
      if (prev) clearTimeout(prev);
      return null;
    });
    
    // Commit pending value if exists
    if (pendingValue !== null && pendingValue !== value) {
      commitToStore(pendingValue);
    }
  }, [pendingValue, value, commitToStore]);
  
  // Cleanup debounce timer on unmount
  useEffect(() => {
    return () => {
      if (timerId) {
        clearTimeout(timerId);
      }
    };
  }, [timerId]);
  
  return (
    <Textarea
      size="xs"
      value={displayValue}
      onChange={handleChange}
      onBlur={handleBlur}
      placeholder={placeholder}
      autosize
      minRows={2}
      maxRows={6}
    />
  );
}

export function StringPropControl({
  label,
  value,
  onChange,
  description,
  placeholder,
  multiline = false,
  nodeId,
}: StringPropControlProps) {
  const [popoverOpened, setPopoverOpened] = useState(false);
  const [localValue, setLocalValue] = useState<string>("");

  const handleOpenChange = (opened: boolean) => {
    setPopoverOpened(opened);
    if (opened) {
      setLocalValue(value ?? "");
    }
  };

  const handleApply = () => {
    onChange(localValue || undefined);
    setPopoverOpened(false);
  };

  const handleClear = () => {
    setLocalValue("");
    onChange(undefined);
    setPopoverOpened(false);
  };

  const hasChanges = useMemo(() => {
    return localValue !== (value ?? "");
  }, [localValue, value]);

  // For multiline (children prop), use optimized local state with debounce
  // Key by nodeId to reset state when switching nodes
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
        <DebouncedTextarea
          key={nodeId}
          value={value ?? ""}
          onChange={onChange}
          placeholder={placeholder}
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
          onClick={() => handleOpenChange(!popoverOpened)}
        >
          {displayValue}
        </Button>
      </Popover.Target>

      <Popover.Dropdown>
        <Stack gap="sm">
          <TextInput
            size="xs"
            value={localValue}
            onChange={(e) => setLocalValue(e.currentTarget.value)}
            placeholder={placeholder}
            autoFocus
          />
          <Group justify="space-between">
            <Button variant="subtle" color="red" size="xs" onClick={handleClear}>
              Clear
            </Button>
            <Button size="xs" onClick={handleApply} disabled={!hasChanges}>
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
