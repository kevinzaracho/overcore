/**
 * Number Select Prop Control
 * 
 * A dropdown select for props that expect numeric values.
 * Used for Title order (1-6), etc.
 */

import {
  Box,
  Group,
  Select,
  Text,
} from "@mantine/core";

interface NumberSelectPropControlProps {
  label: string;
  value: number | undefined;
  onChange: (value: number | undefined) => void;
  description?: string;
  options: { value: number; label: string }[];
  placeholder?: string;
  clearable?: boolean;
}

export function NumberSelectPropControl({
  label,
  value,
  onChange,
  description,
  options,
  placeholder = "Select...",
  clearable = true,
}: NumberSelectPropControlProps) {
  // Convert number options to string for Select component
  const selectData = options.map(opt => ({
    value: String(opt.value),
    label: opt.label,
  }));

  const handleChange = (v: string | null) => {
    if (v === null || v === "") {
      onChange(undefined);
    } else {
      onChange(Number(v));
    }
  };

  return (
    <Group justify="space-between" wrap="nowrap" gap="md">
      <Box style={{ minWidth: 0, flex: 1 }}>
        <Text size="sm">{label}</Text>
        {description && (
          <Text size="xs" c="dimmed" lineClamp={1}>
            {description}
          </Text>
        )}
      </Box>

      <Select
        size="xs"
        value={value !== undefined ? String(value) : null}
        onChange={handleChange}
        data={selectData}
        placeholder={placeholder}
        clearable={clearable}
        w={120}
        comboboxProps={{ withinPortal: true }}
      />
    </Group>
  );
}
