/**
 * String Prop Control
 * 
 * A text input for string props like children, label, etc.
 */

import {
  Box,
  Text,
  TextInput,
  Textarea,
} from "@mantine/core";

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
  if (multiline) {
    return (
      <Box>
        {label && <Text size="sm" mb={4}>{label}</Text>}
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

  return (
    <Box>
      {label && <Text size="sm" mb={4}>{label}</Text>}
      {description && (
        <Text size="xs" c="dimmed" mb={4}>
          {description}
        </Text>
      )}
      <TextInput
        size="xs"
        value={value ?? ""}
        onChange={(e) => onChange(e.currentTarget.value || undefined)}
        placeholder={placeholder}
      />
    </Box>
  );
}
