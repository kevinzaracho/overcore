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
import { useState, useMemo, useRef, useCallback, useEffect } from "react";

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
  
  // For multiline: local state for fast typing, with debounced store updates
  const [multilineLocalValue, setMultilineLocalValue] = useState<string>(value ?? "");
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastCommittedValueRef = useRef<string>(value ?? "");
  const prevNodeIdRef = useRef<string | undefined>(nodeId);
  
  // Sync local state when value changes from external source (store update, node change)
  // This handles: undo/redo, loading different node, external modifications
  useEffect(() => {
    const nodeChanged = nodeId !== prevNodeIdRef.current;
    prevNodeIdRef.current = nodeId;
    
    if (nodeChanged) {
      // Node changed - immediately sync and clear any pending debounce
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
        debounceTimerRef.current = null;
      }
      setMultilineLocalValue(value ?? "");
      lastCommittedValueRef.current = value ?? "";
    } else {
      // Same node - only sync if value changed from outside (undo/redo)
      // Don't sync if the change was caused by our own commit
      const storeValue = value ?? "";
      if (storeValue !== lastCommittedValueRef.current) {
        setMultilineLocalValue(storeValue);
        lastCommittedValueRef.current = storeValue;
      }
    }
  }, [value, nodeId]);
  
  // Debounced commit to store
  const commitToStore = useCallback((newValue: string) => {
    const valueToCommit = newValue || undefined;
    onChange(valueToCommit);
    lastCommittedValueRef.current = newValue;
  }, [onChange]);
  
  // Handle multiline input change with debounce
  const handleMultilineChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newValue = e.currentTarget.value;
    setMultilineLocalValue(newValue);
    
    // Clear existing debounce timer
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
    
    // Set new debounce timer (300ms)
    debounceTimerRef.current = setTimeout(() => {
      commitToStore(newValue);
      debounceTimerRef.current = null;
    }, 300);
  }, [commitToStore]);
  
  // Handle blur - commit immediately if there are pending changes
  const handleMultilineBlur = useCallback(() => {
    // Clear any pending debounce and commit immediately
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
    
    // Only commit if value actually changed
    if (multilineLocalValue !== lastCommittedValueRef.current) {
      commitToStore(multilineLocalValue);
    }
  }, [multilineLocalValue, commitToStore]);
  
  // Cleanup debounce timer on unmount - commit any pending changes
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
        // Note: We can't commit here because onChange might be stale
        // The store protection in setCurrentPage handles this case
      }
    };
  }, []);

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
          value={multilineLocalValue}
          onChange={handleMultilineChange}
          onBlur={handleMultilineBlur}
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
