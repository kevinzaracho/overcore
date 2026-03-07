/**
 * SpacingControls - Margin & Padding with link/unlink modes
 *
 * Three modes per group, cycled via a link button:
 *   1. Linked:     single input (m / p) — all sides
 *   2. Axis:       two inputs (mx+my / px+py) — horizontal + vertical
 *   3. Individual: four inputs (mt+mr+mb+ml / pt+pr+pb+pl)
 */

import { Box, Center, Group, SegmentedControl, Stack, Text, Tooltip } from "@mantine/core";
import {
  IconBorderBottom,
  IconBorderLeft,
  IconBorderRight,
  IconBorderTop,
  IconBorderOuter,
  IconArrowsMove,
  IconBorderSides,
  IconArrowsHorizontal,
  IconArrowsVertical,
  IconBoxMargin,
  IconBoxPadding,
} from "@tabler/icons-react";
import { useState, useCallback } from "react";
import type { ReactNode } from "react";
import { UnitInput } from "./UnitInput";

interface SpacingControlsProps {
  props: Record<string, unknown>;
  onChange: (propName: string, value: unknown) => void;
  componentType?: string;
}

const SPACING_UNITS = ["token", "px", "rem", "%", "em", "vh", "vw"];
const ICON_SIZE = "1.25rem";

type SpacingMode = "linked" | "axis" | "individual";

const SEGMENT_ICON_SIZE = 14;

const MODE_DATA = [
  {
    value: "linked" as const,
    label: (
      <Center style={{ gap: 0 }}>
        <Tooltip label="All sides" openDelay={400}>
          <IconBorderOuter size={SEGMENT_ICON_SIZE} />
        </Tooltip>
      </Center>
    ),
  },
  {
    value: "axis" as const,
    label: (
      <Center style={{ gap: 0 }}>
        <Tooltip label="Axis (H + V)" openDelay={400}>
          <IconArrowsMove size={SEGMENT_ICON_SIZE} />
        </Tooltip>
      </Center>
    ),
  },
  {
    value: "individual" as const,
    label: (
      <Center style={{ gap: 0 }}>
        <Tooltip label="Individual sides" openDelay={400}>
          <IconBorderSides size={SEGMENT_ICON_SIZE} />
        </Tooltip>
      </Center>
    ),
  },
];

/** Detect initial mode based on which props are set */
function detectMode(
  props: Record<string, unknown>,
  allProp: string,
  xProp: string,
  yProp: string,
  tProp: string,
  rProp: string,
  bProp: string,
  lProp: string,
): SpacingMode {
  const hasAll = props[allProp] !== undefined;
  const hasAxis = props[xProp] !== undefined || props[yProp] !== undefined;
  const hasIndividual = props[tProp] !== undefined || props[rProp] !== undefined ||
    props[bProp] !== undefined || props[lProp] !== undefined;

  if (hasIndividual) return "individual";
  if (hasAxis) return "axis";
  if (hasAll) return "linked";
  return "linked";
}

function SpacingRow({
  icon,
  tooltip,
  value,
  onChange,
  placeholder,
}: {
  icon: ReactNode;
  tooltip: string;
  value: string | undefined;
  onChange: (val: string | undefined) => void;
  placeholder?: string;
}) {
  return (
    <Group gap={8} wrap="nowrap" align="center" mih={28}>
      <Tooltip label={tooltip} openDelay={400}>
        <Text size="xs" style={{ minWidth: 20, display: "flex", alignItems: "center" }} flex="0 0 auto">
          {icon}
        </Text>
      </Tooltip>
      <Box flex={1} miw={0}>
        <UnitInput
          value={value}
          onChange={onChange}
          units={SPACING_UNITS}
          placeholder={placeholder ?? "–"}
        />
      </Box>
    </Group>
  );
}

function SpacingGroup({
  groupLabel,
  linkedIcon,
  props,
  onChange,
  allProp,
  xProp,
  yProp,
  tProp,
  rProp,
  bProp,
  lProp,
}: {
  groupLabel: string;
  linkedIcon: ReactNode;
  props: Record<string, unknown>;
  onChange: (propName: string, value: unknown) => void;
  allProp: string;
  xProp: string;
  yProp: string;
  tProp: string;
  rProp: string;
  bProp: string;
  lProp: string;
}) {
  const [mode, setMode] = useState<SpacingMode>(() =>
    detectMode(props, allProp, xProp, yProp, tProp, rProp, bProp, lProp)
  );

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
      <Group gap={4} justify="space-between" align="center">
        <Text size="xs" fw={500}>{groupLabel}</Text>
        <SegmentedControl
          size="xs"
          value={mode}
          onChange={(v) => setMode(v as SpacingMode)}
          data={MODE_DATA}
          styles={{ root: { '--sc-padding': '2px' } }}
        />
      </Group>

      {mode === "linked" && (
        <SpacingRow
          icon={linkedIcon}
          tooltip={`${groupLabel.toLowerCase()} (all sides)`}
          value={getValue(allProp)}
          onChange={handleChange(allProp)}
        />
      )}

      {mode === "axis" && (
        <Group grow gap="sm">
          <SpacingRow
            icon={<IconArrowsHorizontal size={ICON_SIZE} />}
            tooltip={`${groupLabel.toLowerCase()}-x (left + right)`}
            value={getValue(xProp)}
            onChange={handleChange(xProp)}
          />
          <SpacingRow
            icon={<IconArrowsVertical size={ICON_SIZE} />}
            tooltip={`${groupLabel.toLowerCase()}-y (top + bottom)`}
            value={getValue(yProp)}
            onChange={handleChange(yProp)}
          />
        </Group>
      )}

      {mode === "individual" && (
        <>
          <Group grow gap="sm">
            <SpacingRow icon={<IconBorderTop size={ICON_SIZE} />} tooltip={`${groupLabel.toLowerCase()}-top`} value={getValue(tProp)} onChange={handleChange(tProp)} />
            <SpacingRow icon={<IconBorderBottom size={ICON_SIZE} />} tooltip={`${groupLabel.toLowerCase()}-bottom`} value={getValue(bProp)} onChange={handleChange(bProp)} />
          </Group>
          <Group grow gap="sm">
            <SpacingRow icon={<IconBorderLeft size={ICON_SIZE} />} tooltip={`${groupLabel.toLowerCase()}-left`} value={getValue(lProp)} onChange={handleChange(lProp)} />
            <SpacingRow icon={<IconBorderRight size={ICON_SIZE} />} tooltip={`${groupLabel.toLowerCase()}-right`} value={getValue(rProp)} onChange={handleChange(rProp)} />
          </Group>
        </>
      )}
    </Stack>
  );
}

export function SpacingControls({ props, onChange }: SpacingControlsProps) {
  return (
    <Stack gap="xs">
      <SpacingGroup
        groupLabel="Margin"
        linkedIcon={<IconBoxMargin size={ICON_SIZE} />}
        props={props}
        onChange={onChange}
        allProp="m"
        xProp="mx"
        yProp="my"
        tProp="mt"
        rProp="mr"
        bProp="mb"
        lProp="ml"
      />
      <SpacingGroup
        groupLabel="Padding"
        linkedIcon={<IconBoxPadding size={ICON_SIZE} />}
        props={props}
        onChange={onChange}
        allProp="p"
        xProp="px"
        yProp="py"
        tProp="pt"
        rProp="pr"
        bProp="pb"
        lProp="pl"
      />
    </Stack>
  );
}
