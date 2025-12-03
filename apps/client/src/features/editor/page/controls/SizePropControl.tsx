/**
 * Size Prop Control
 * 
 * A control for size/radius/spacing props (xs, sm, md, lg, xl).
 * Shows a segmented control or button group for selection.
 */

import {
  Box,
  Group,
  SegmentedControl,
  Text,
} from "@mantine/core";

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
  const data = allowClear 
    ? [{ value: "", label: "–" }, ...options.map(o => ({ value: o, label: o }))]
    : options.map(o => ({ value: o, label: o }));

  // If no label, render just the control
  if (!label && !description) {
    return (
      <SegmentedControl
        size="xs"
        value={value ?? ""}
        onChange={(v) => onChange(v || undefined)}
        data={data}
      />
    );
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

      <SegmentedControl
        size="xs"
        value={value ?? ""}
        onChange={(v) => onChange(v || undefined)}
        data={data}
      />
    </Group>
  );
}
