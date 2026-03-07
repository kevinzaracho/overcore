/**
 * BackgroundControls - Background size, position, repeat, attachment
 *
 * Four simple select dropdowns for CSS background properties.
 */

import { Box, Group, Select, Stack, Text } from "@mantine/core";
import { useCallback } from "react";

interface BackgroundControlsProps {
  props: Record<string, unknown>;
  onChange: (propName: string, value: unknown) => void;
}

const BG_SIZE_OPTIONS = [
  { value: "auto", label: "Auto" },
  { value: "cover", label: "Cover" },
  { value: "contain", label: "Contain" },
];

const BG_POSITION_OPTIONS = [
  { value: "center", label: "Center" },
  { value: "top", label: "Top" },
  { value: "bottom", label: "Bottom" },
  { value: "left", label: "Left" },
  { value: "right", label: "Right" },
  { value: "top left", label: "Top Left" },
  { value: "top right", label: "Top Right" },
  { value: "bottom left", label: "Bottom Left" },
  { value: "bottom right", label: "Bottom Right" },
];

const BG_REPEAT_OPTIONS = [
  { value: "no-repeat", label: "No Repeat" },
  { value: "repeat", label: "Repeat" },
  { value: "repeat-x", label: "Repeat X" },
  { value: "repeat-y", label: "Repeat Y" },
  { value: "space", label: "Space" },
  { value: "round", label: "Round" },
];

const BG_ATTACHMENT_OPTIONS = [
  { value: "scroll", label: "Scroll" },
  { value: "fixed", label: "Fixed" },
  { value: "local", label: "Local" },
];

function BgSelectRow({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string | undefined;
  onChange: (val: string | null) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <Group gap={8} wrap="nowrap" align="center" mih={28}>
      <Text size="xs" style={{ minWidth: 44 }} flex="0 0 auto">
        {label}
      </Text>
      <Box flex={1} miw={0}>
        <Select
          size="xs"
          value={value ?? null}
          onChange={onChange}
          data={options}
          placeholder="–"
          clearable
          allowDeselect
          comboboxProps={{ withinPortal: false }}
        />
      </Box>
    </Group>
  );
}

export function BackgroundControls({ props, onChange }: BackgroundControlsProps) {
  const getValue = (name: string) => {
    const v = props[name];
    return v !== undefined ? String(v) : undefined;
  };

  const handleChange = useCallback(
    (propName: string) => (val: string | null) => {
      onChange(propName, val || undefined);
    },
    [onChange]
  );

  return (
    <Stack gap={4}>
      <BgSelectRow
        label="Size"
        value={getValue("bgsz")}
        onChange={handleChange("bgsz")}
        options={BG_SIZE_OPTIONS}
      />
      <BgSelectRow
        label="Position"
        value={getValue("bgp")}
        onChange={handleChange("bgp")}
        options={BG_POSITION_OPTIONS}
      />
      <BgSelectRow
        label="Repeat"
        value={getValue("bgr")}
        onChange={handleChange("bgr")}
        options={BG_REPEAT_OPTIONS}
      />
      <BgSelectRow
        label="Attach"
        value={getValue("bga")}
        onChange={handleChange("bga")}
        options={BG_ATTACHMENT_OPTIONS}
      />
    </Stack>
  );
}
