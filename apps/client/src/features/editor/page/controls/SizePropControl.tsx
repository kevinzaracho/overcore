/**
 * Size Prop Control
 * 
 * A control for size/radius/spacing props (xs, sm, md, lg, xl).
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
import { useState } from "react";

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

  const displayValue = value ?? "–";

  const data = allowClear 
    ? [{ value: "", label: "–" }, ...options.map(o => ({ value: o, label: o }))]
    : options.map(o => ({ value: o, label: o }));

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
          <SegmentedControl
            size="xs"
            value={localValue}
            onChange={setLocalValue}
            data={data}
          />
          <Button
            size="xs"
            onClick={handleApply}
            disabled={localValue === (value ?? "")}
            fullWidth
          >
            Apply
          </Button>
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
