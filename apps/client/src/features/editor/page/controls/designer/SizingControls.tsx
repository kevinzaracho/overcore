/**
 * SizingControls - Width & Height with min/max, using UnitInput
 *
 * Layout:
 *   W [ value ][unit]    H [ value ][unit]
 *   Min W [ ... ]        Min H [ ... ]
 *   Max W [ ... ]        Max H [ ... ]
 */

import { Box, Group, Stack, Text } from "@mantine/core";
import { useCallback } from "react";
import { UnitInput } from "./UnitInput";

interface SizingControlsProps {
  props: Record<string, unknown>;
  onChange: (propName: string, value: unknown) => void;
  defaults?: Partial<Record<string, string>>;
}

const SIZING_UNITS = ["px", "rem", "%", "vh", "vw", "em"];

function SizingRow({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string | undefined;
  onChange: (val: string | undefined) => void;
  placeholder?: string;
}) {
  return (
    <Group gap={8} wrap="nowrap" align="center" mih={28}>
      <Text size="xs" style={{ minWidth: 44 }} flex="0 0 auto">
        {label}
      </Text>
      <Box flex={1} miw={0}>
        <UnitInput
          value={value}
          onChange={onChange}
          units={SIZING_UNITS}
          placeholder={placeholder ?? "auto"}
        />
      </Box>
    </Group>
  );
}

export function SizingControls({ props, onChange, defaults }: SizingControlsProps) {
  const getValue = (name: string) => {
    const v = props[name];
    return v !== undefined ? String(v) : undefined;
  };

  const handleChange = useCallback(
    (propName: string) => (val: string | undefined) => {
      onChange(propName, val);
    },
    [onChange]
  );

  return (
    <Stack gap={4}>
      {/* Main: Width and Height */}
      <Group grow gap="sm">
        <SizingRow label="W" value={getValue("w")} onChange={handleChange("w")} placeholder={defaults?.w ?? "auto"} />
        <SizingRow label="H" value={getValue("h")} onChange={handleChange("h")} placeholder={defaults?.h ?? "auto"} />
      </Group>
      {/* Min */}
      <Group grow gap="sm">
        <SizingRow label="Min W" value={getValue("miw")} onChange={handleChange("miw")} placeholder={defaults?.miw ?? "auto"} />
        <SizingRow label="Min H" value={getValue("mih")} onChange={handleChange("mih")} placeholder={defaults?.mih ?? "auto"} />
      </Group>
      {/* Max */}
      <Group grow gap="sm">
        <SizingRow label="Max W" value={getValue("maw")} onChange={handleChange("maw")} placeholder={defaults?.maw ?? "auto"} />
        <SizingRow label="Max H" value={getValue("mah")} onChange={handleChange("mah")} placeholder={defaults?.mah ?? "auto"} />
      </Group>
    </Stack>
  );
}
