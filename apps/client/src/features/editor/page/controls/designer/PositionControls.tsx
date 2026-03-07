/**
 * PositionControls - Position type selector + cross layout for offsets
 *
 * Shows position type dropdown and, when applicable, a visual cross layout
 * for top/right/bottom/left/inset values.
 */

import { Box, Group, Select, Stack, Text } from "@mantine/core";
import { useCallback } from "react";
import { UnitInput } from "./UnitInput";

interface PositionControlsProps {
  props: Record<string, unknown>;
  onChange: (propName: string, value: unknown) => void;
  defaults?: Partial<Record<string, string>>;
}

const POSITION_OPTIONS = [
  { value: "static", label: "Static" },
  { value: "relative", label: "Relative" },
  { value: "absolute", label: "Absolute" },
  { value: "fixed", label: "Fixed" },
  { value: "sticky", label: "Sticky" },
];

const POSITION_UNITS = ["px", "rem", "%", "em", "vh", "vw"];

export function PositionControls({ props, onChange, defaults }: PositionControlsProps) {
  const posValue = props.pos !== undefined ? String(props.pos) : undefined;
  const showOffsets = posValue && posValue !== "static";

  const getValue = (name: string) => {
    const v = props[name];
    return v !== undefined ? String(v) : undefined;
  };

  const handleChange = useCallback(
    (propName: string) => (val: string | null | undefined) => {
      onChange(propName, val || undefined);
    },
    [onChange]
  );

  return (
    <Stack gap="xs">
      {/* Position type */}
      <Group gap={8} wrap="nowrap" align="center" mih={28}>
        <Text size="xs" style={{ minWidth: 44 }} flex="0 0 auto">
          Position
        </Text>
        <Box flex={1} miw={0}>
          <Select
            size="xs"
            value={posValue ?? null}
            onChange={handleChange("pos")}
            data={POSITION_OPTIONS}
            placeholder={defaults?.pos ?? "static"}
            clearable
            allowDeselect
            comboboxProps={{ withinPortal: false }}
          />
        </Box>
      </Group>

      {/* Offset inputs in cross layout */}
      {showOffsets && (
        <Box
          display="grid"
          style={{
            gridTemplateColumns: "1fr auto 1fr",
            gridTemplateRows: "auto auto auto",
            gap: 4,
            alignItems: "center",
            justifyItems: "center",
            padding: 4,
          }}
        >
          <Box style={{ gridColumn: 2, gridRow: 1 }}>
            <UnitInput
              value={getValue("top")}
              onChange={(v) => onChange("top", v)}
              units={POSITION_UNITS}
              placeholder="–"
              allowNegative
              style={{ width: 80 }}
            />
          </Box>
          <Box style={{ gridColumn: 1, gridRow: 2 }}>
            <UnitInput
              value={getValue("left")}
              onChange={(v) => onChange("left", v)}
              units={POSITION_UNITS}
              placeholder="–"
              allowNegative
              style={{ width: 80 }}
            />
          </Box>
          <Box
            w={20}
            h={20}
            bd="1px solid var(--mantine-color-default-border)"
            style={{ borderRadius: "var(--mantine-radius-xs)", gridColumn: 2, gridRow: 2 }}
            bg="var(--mantine-color-default-hover)"
          />
          <Box style={{ gridColumn: 3, gridRow: 2 }}>
            <UnitInput
              value={getValue("right")}
              onChange={(v) => onChange("right", v)}
              units={POSITION_UNITS}
              placeholder="–"
              allowNegative
              style={{ width: 80 }}
            />
          </Box>
          <Box style={{ gridColumn: 2, gridRow: 3 }}>
            <UnitInput
              value={getValue("bottom")}
              onChange={(v) => onChange("bottom", v)}
              units={POSITION_UNITS}
              placeholder="–"
              allowNegative
              style={{ width: 80 }}
            />
          </Box>
        </Box>
      )}

      {/* Inset */}
      {showOffsets && (
        <Group gap="sm">
          <Text size="xs" style={{ minWidth: 44 }} flex="0 0 auto">
            Inset
          </Text>
          <Box flex={1} miw={0}>
            <UnitInput
              value={getValue("inset")}
              onChange={(v) => onChange("inset", v)}
              units={POSITION_UNITS}
              placeholder="–"
              allowNegative
            />
          </Box>
        </Group>
      )}
    </Stack>
  );
}
