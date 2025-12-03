/**
 * Select Prop Control
 * 
 * A dropdown select for props with predefined options.
 * Used for variant, position, orientation, etc.
 */

import {
  Box,
  Group,
  Select,
  Text,
} from "@mantine/core";

export interface SelectPropControlProps {
  label?: string;
  value: string | undefined;
  onChange: (value: string | undefined) => void;
  description?: string;
  options: { value: string; label: string }[];
  placeholder?: string;
  clearable?: boolean;
}

export function SelectPropControl({
  label,
  value,
  onChange,
  description,
  options,
  placeholder = "Select...",
  clearable = true,
}: SelectPropControlProps) {
  // If no label, render just the select
  if (!label && !description) {
    return (
      <Select
        size="xs"
        value={value ?? null}
        onChange={(v) => onChange(v ?? undefined)}
        data={options}
        placeholder={placeholder}
        clearable={clearable}
        w="100%"
        comboboxProps={{ withinPortal: true }}
      />
    );
  }

  return (
    <Group justify="space-between" wrap="nowrap" gap="md">
      <Box style={{ minWidth: 0, flex: 1 }}>
        {label && <Text size="sm">{label}</Text>}
        {description && (
          <Text size="xs" c="dimmed" lineClamp={1}>
            {description}
          </Text>
        )}
      </Box>

      <Select
        size="xs"
        value={value ?? null}
        onChange={(v) => onChange(v ?? undefined)}
        data={options}
        placeholder={placeholder}
        clearable={clearable}
        w={120}
        comboboxProps={{ withinPortal: true }}
      />
    </Group>
  );
}
