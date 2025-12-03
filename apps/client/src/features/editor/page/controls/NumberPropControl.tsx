/**
 * Number Prop Control
 * 
 * A number input for numeric props like order, lineClamp, etc.
 */

import {
  Box,
  Group,
  NumberInput,
  Text,
} from "@mantine/core";

export interface NumberPropControlProps {
  label?: string;
  value: number | undefined;
  onChange: (value: number | undefined) => void;
  description?: string;
  min?: number;
  max?: number;
  step?: number;
  placeholder?: string;
}

export function NumberPropControl({
  label,
  value,
  onChange,
  description,
  min,
  max,
  step = 1,
  placeholder,
}: NumberPropControlProps) {
  // If no label, render just the input
  if (!label && !description) {
    return (
      <NumberInput
        size="xs"
        value={value ?? ""}
        onChange={(v) => onChange(v === "" ? undefined : (v as number))}
        min={min}
        max={max}
        step={step}
        placeholder={placeholder}
        w="100%"
        allowDecimal={false}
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

      <NumberInput
        size="xs"
        value={value ?? ""}
        onChange={(v) => onChange(v === "" ? undefined : (v as number))}
        min={min}
        max={max}
        step={step}
        placeholder={placeholder}
        w={80}
        allowDecimal={false}
      />
    </Group>
  );
}
