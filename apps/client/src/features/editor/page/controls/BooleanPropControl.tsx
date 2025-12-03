/**
 * Boolean Prop Control
 * 
 * A switch control for boolean props.
 */

import {
  Box,
  Group,
  Switch,
  Text,
} from "@mantine/core";

export interface BooleanPropControlProps {
  label?: string;
  value: boolean | undefined;
  onChange: (value: boolean | undefined) => void;
  description?: string;
}

export function BooleanPropControl({
  label,
  value,
  onChange,
  description,
}: BooleanPropControlProps) {
  // If no label, render just the switch
  if (!label && !description) {
    return (
      <Switch
        size="xs"
        checked={value ?? false}
        onChange={(e) => onChange(e.currentTarget.checked || undefined)}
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

      <Switch
        size="xs"
        checked={value ?? false}
        onChange={(e) => onChange(e.currentTarget.checked || undefined)}
      />
    </Group>
  );
}
