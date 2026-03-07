/**
 * DisplayFlexControls - Display type + flex direction/align/justify/wrap/gap
 *
 * When display is "flex", shows icon-button groups for direction, alignment,
 * justify content, wrap mode, and a gap input.
 */

import { Box, Group, Select, Stack, Text, Tooltip } from "@mantine/core";
import {
  IconArrowDown,
  IconArrowLeft,
  IconArrowRight,
  IconArrowUp,
  IconLayoutAlignBottom,
  IconLayoutAlignCenter,
  IconLayoutAlignLeft,
  IconLayoutAlignMiddle,
  IconLayoutAlignRight,
  IconLayoutAlignTop,
  IconLayoutDistributeHorizontal,
  IconLayoutDistributeVertical,
} from "@tabler/icons-react";
import { useCallback } from "react";
import { UnitInput } from "./UnitInput";
import classes from "./DesignerStyleProps.module.css";

interface DisplayFlexControlsProps {
  props: Record<string, unknown>;
  onChange: (propName: string, value: unknown) => void;
  defaults?: Partial<Record<string, string>>;
}

const DISPLAY_OPTIONS = [
  { value: "block", label: "Block" },
  { value: "flex", label: "Flex" },
  { value: "grid", label: "Grid" },
  { value: "inline", label: "Inline" },
  { value: "inline-flex", label: "Inline Flex" },
  { value: "inline-block", label: "Inline Block" },
  { value: "none", label: "None" },
];

interface IconButtonOption {
  value: string;
  icon: React.ReactNode;
  label: string;
}

function IconButtonGroup({
  options,
  value,
  onChange,
}: {
  options: IconButtonOption[];
  value: string | undefined;
  onChange: (val: string | undefined) => void;
}) {
  return (
    <div className={classes.iconButtonGroup}>
      {options.map((opt) => (
        <Tooltip key={opt.value} label={opt.label} openDelay={400}>
          <button
            type="button"
            className={`${classes.iconButton} ${value === opt.value ? classes.iconButtonActive : ""}`}
            onClick={() => onChange(value === opt.value ? undefined : opt.value)}
            aria-label={opt.label}
          >
            {opt.icon}
          </button>
        </Tooltip>
      ))}
    </div>
  );
}

const ICON_SIZE = 14;

const DIRECTION_OPTIONS: IconButtonOption[] = [
  { value: "row", icon: <IconArrowRight size={ICON_SIZE} />, label: "Row (→)" },
  { value: "column", icon: <IconArrowDown size={ICON_SIZE} />, label: "Column (↓)" },
  { value: "row-reverse", icon: <IconArrowLeft size={ICON_SIZE} />, label: "Row Reverse (←)" },
  { value: "column-reverse", icon: <IconArrowUp size={ICON_SIZE} />, label: "Column Reverse (↑)" },
];

const ALIGN_OPTIONS: IconButtonOption[] = [
  { value: "flex-start", icon: <IconLayoutAlignTop size={ICON_SIZE} />, label: "Align Start" },
  { value: "center", icon: <IconLayoutAlignMiddle size={ICON_SIZE} />, label: "Align Center" },
  { value: "flex-end", icon: <IconLayoutAlignBottom size={ICON_SIZE} />, label: "Align End" },
  { value: "stretch", icon: <IconLayoutDistributeVertical size={ICON_SIZE} />, label: "Stretch" },
];

const JUSTIFY_OPTIONS: IconButtonOption[] = [
  { value: "flex-start", icon: <IconLayoutAlignLeft size={ICON_SIZE} />, label: "Justify Start" },
  { value: "center", icon: <IconLayoutAlignCenter size={ICON_SIZE} />, label: "Justify Center" },
  { value: "flex-end", icon: <IconLayoutAlignRight size={ICON_SIZE} />, label: "Justify End" },
  { value: "space-between", icon: <IconLayoutDistributeHorizontal size={ICON_SIZE} />, label: "Space Between" },
];

const WRAP_OPTIONS: IconButtonOption[] = [
  { value: "nowrap", icon: <Text size="9px" fw={600}>No</Text>, label: "No Wrap" },
  { value: "wrap", icon: <Text size="9px" fw={600}>W</Text>, label: "Wrap" },
  { value: "wrap-reverse", icon: <Text size="9px" fw={600}>WR</Text>, label: "Wrap Reverse" },
];

export function DisplayFlexControls({ props, onChange, defaults }: DisplayFlexControlsProps) {
  const displayValue = props.display !== undefined ? String(props.display) : undefined;
  const isFlex = displayValue === "flex" || displayValue === "inline-flex";

  // Parse the flex shorthand if present
  const flexValue = props.flex !== undefined ? String(props.flex) : undefined;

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

  // For flex, we use the `flex` shorthand prop which Mantine supports
  // Direction/align/justify etc are set via component props (direction, align, justify)
  // But since these are Box style props, we work with the display + flex prop

  return (
    <Stack gap="xs">
      {/* Display type */}
      <Group gap={8} wrap="nowrap" align="center" mih={28}>
        <Text size="xs" style={{ minWidth: 44 }} flex="0 0 auto">
          Display
        </Text>
        <Box flex={1} miw={0}>
          <Select
            size="xs"
            value={displayValue ?? null}
            onChange={handleChange("display")}
            data={DISPLAY_OPTIONS}
            placeholder={defaults?.display ?? "block"}
            clearable
            allowDeselect
            comboboxProps={{ withinPortal: false }}
          />
        </Box>
      </Group>

      {/* Flex shorthand */}
      {/* Flex shorthand */}
      <Group gap={8} wrap="nowrap" align="center" mih={28}>
        <Text size="xs" style={{ minWidth: 44 }} flex="0 0 auto">
          Flex
        </Text>
        <Box flex={1} miw={0}>
          <UnitInput
            value={flexValue}
            onChange={(v) => onChange("flex", v)}
            units={[]}
            placeholder="e.g. 1, auto, none"
          />
        </Box>
      </Group>

      {/* Show flex sub-controls only when display is flex */}
      {isFlex && (
        <>
          {/* Direction */}
          <Group gap={8} wrap="nowrap" align="center" mih={28}>
            <Text size="xs" style={{ minWidth: 44 }} flex="0 0 auto">
              Dir
            </Text>
            <Box flex={1} miw={0}>
              <IconButtonGroup
                options={DIRECTION_OPTIONS}
                value={getValue("flexDirection") ?? getValue("direction")}
                onChange={(v) => onChange("direction", v)}
              />
            </Box>
          </Group>

          {/* Align Items */}
          <Group gap={8} wrap="nowrap" align="center" mih={28}>
            <Text size="xs" style={{ minWidth: 44 }} flex="0 0 auto">
              Align
            </Text>
            <Box flex={1} miw={0}>
              <IconButtonGroup
                options={ALIGN_OPTIONS}
                value={getValue("align")}
                onChange={(v) => onChange("align", v)}
              />
            </Box>
          </Group>

          {/* Justify Content */}
          <Group gap={8} wrap="nowrap" align="center" mih={28}>
            <Text size="xs" style={{ minWidth: 44 }} flex="0 0 auto">
              Justify
            </Text>
            <Box flex={1} miw={0}>
              <IconButtonGroup
                options={JUSTIFY_OPTIONS}
                value={getValue("justify")}
                onChange={(v) => onChange("justify", v)}
              />
            </Box>
          </Group>

          {/* Wrap */}
          <Group gap={8} wrap="nowrap" align="center" mih={28}>
            <Text size="xs" style={{ minWidth: 44 }} flex="0 0 auto">
              Wrap
            </Text>
            <Box flex={1} miw={0}>
              <IconButtonGroup
                options={WRAP_OPTIONS}
                value={getValue("wrap")}
                onChange={(v) => onChange("wrap", v)}
              />
            </Box>
          </Group>

          {/* Gap */}
          <Group gap={8} wrap="nowrap" align="center" mih={28}>
            <Text size="xs" style={{ minWidth: 44 }} flex="0 0 auto">
              Gap
            </Text>
            <Box flex={1} miw={0}>
              <UnitInput
                value={getValue("gap")}
                onChange={(v) => onChange("gap", v)}
                units={["px", "rem", "%", "em"]}
                placeholder="–"
              />
            </Box>
          </Group>
        </>
      )}
    </Stack>
  );
}
