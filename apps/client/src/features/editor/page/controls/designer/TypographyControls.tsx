/**
 * TypographyControls - Font family, size, weight, alignment, style, decoration, transform
 *
 * Layout inspired by Figma's text panel:
 *   Font     [ Inter              ▼ ]
 *   Size  [16][px▼]   Weight [500 ▼]
 *   Line H [1.5]      Spacing [0]
 *   Align  [◀] [⬌] [▶] [⇔]
 *   Style  [I] [U] [S] [Aa]
 */

import { Box, Group, Select, Stack, Text, Tooltip } from "@mantine/core";
import {
  IconAlignCenter,
  IconAlignJustified,
  IconAlignLeft,
  IconAlignRight,
  IconBold,
  IconItalic,
  IconLetterCase,
  IconLetterCaseLower,
  IconLetterCaseUpper,
  IconStrikethrough,
  IconUnderline,
} from "@tabler/icons-react";
import { useCallback } from "react";
import { UnitInput } from "./UnitInput";
import classes from "./DesignerStyleProps.module.css";

interface TypographyControlsProps {
  props: Record<string, unknown>;
  onChange: (propName: string, value: unknown) => void;
  defaults?: Partial<Record<string, string>>;
}

const FONT_SIZE_UNITS = ["px", "rem", "em"];

const FONT_WEIGHT_OPTIONS = [
  { value: "100", label: "100 Thin" },
  { value: "200", label: "200 Extra Light" },
  { value: "300", label: "300 Light" },
  { value: "400", label: "400 Normal" },
  { value: "500", label: "500 Medium" },
  { value: "600", label: "600 Semi Bold" },
  { value: "700", label: "700 Bold" },
  { value: "800", label: "800 Extra Bold" },
  { value: "900", label: "900 Black" },
];

const FONT_FAMILY_OPTIONS = [
  { value: "system-ui, sans-serif", label: "System UI" },
  { value: "Inter, sans-serif", label: "Inter" },
  { value: "Arial, sans-serif", label: "Arial" },
  { value: "Helvetica, sans-serif", label: "Helvetica" },
  { value: "Georgia, serif", label: "Georgia" },
  { value: "Times New Roman, serif", label: "Times" },
  { value: "monospace", label: "Monospace" },
  { value: "Courier New, monospace", label: "Courier" },
];

const ICON_SIZE = 14;

interface IconToggleOption {
  value: string;
  icon: React.ReactNode;
  label: string;
}

const ALIGN_OPTIONS: IconToggleOption[] = [
  { value: "left", icon: <IconAlignLeft size={ICON_SIZE} />, label: "Left" },
  { value: "center", icon: <IconAlignCenter size={ICON_SIZE} />, label: "Center" },
  { value: "right", icon: <IconAlignRight size={ICON_SIZE} />, label: "Right" },
  { value: "justify", icon: <IconAlignJustified size={ICON_SIZE} />, label: "Justify" },
];

const TRANSFORM_OPTIONS: IconToggleOption[] = [
  { value: "uppercase", icon: <IconLetterCaseUpper size={ICON_SIZE} />, label: "Uppercase" },
  { value: "lowercase", icon: <IconLetterCaseLower size={ICON_SIZE} />, label: "Lowercase" },
  { value: "capitalize", icon: <IconLetterCase size={ICON_SIZE} />, label: "Capitalize" },
];

function IconToggleGroup({
  options,
  value,
  onChange,
}: {
  options: IconToggleOption[];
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

function StyleToggleButton({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <Tooltip label={label} openDelay={400}>
      <button
        type="button"
        className={`${classes.iconButton} ${active ? classes.iconButtonActive : ""}`}
        onClick={onClick}
        aria-label={label}
        style={{ width: 28, flexShrink: 0 }}
      >
        {icon}
      </button>
    </Tooltip>
  );
}

export function TypographyControls({ props, onChange, defaults }: TypographyControlsProps) {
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

  const isItalic = getValue("fs") === "italic";
  const decoration = getValue("td");
  const isUnderline = decoration === "underline";
  const isLineThrough = decoration === "line-through";

  return (
    <Stack gap={4}>
      {/* Font Family */}
      <Group gap={8} wrap="nowrap" align="center" mih={28}>
        <Text size="xs" style={{ minWidth: 44 }} flex="0 0 auto">
          Font
        </Text>
        <Box flex={1} miw={0}>
          <Select
            size="xs"
            value={getValue("ff") ?? null}
            onChange={handleChange("ff")}
            data={FONT_FAMILY_OPTIONS}
            placeholder={defaults?.ff ?? "Default"}
            clearable
            searchable
            allowDeselect
            comboboxProps={{ withinPortal: false }}
          />
        </Box>
      </Group>

      {/* Font Size + Weight */}
      <Group grow gap="sm">
        <Group gap={8} wrap="nowrap" align="center" mih={28}>
          <Text size="xs" style={{ minWidth: 28 }} flex="0 0 auto">
            Size
          </Text>
          <Box flex={1} miw={0}>
            <UnitInput
              value={getValue("fz")}
              onChange={(v) => onChange("fz", v)}
              units={FONT_SIZE_UNITS}
              placeholder="–"
            />
          </Box>
        </Group>
        <Group gap={8} wrap="nowrap" align="center" mih={28}>
          <Text size="xs" style={{ minWidth: 20 }} flex="0 0 auto">
            Wt
          </Text>
          <Box flex={1} miw={0}>
            <Select
              size="xs"
              value={getValue("fw") ?? null}
              onChange={handleChange("fw")}
              data={FONT_WEIGHT_OPTIONS}
              placeholder="–"
              clearable
              allowDeselect
              comboboxProps={{ withinPortal: false, width: 160 }}
            />
          </Box>
        </Group>
      </Group>

      {/* Line Height + Letter Spacing */}
      <Group grow gap="sm">
        <Group gap={8} wrap="nowrap" align="center" mih={28}>
          <Text size="xs" style={{ minWidth: 20 }} flex="0 0 auto">
            LH
          </Text>
          <Box flex={1} miw={0}>
            <UnitInput
              value={getValue("lh")}
              onChange={(v) => onChange("lh", v)}
              units={["px", "rem", "em", "%"]}
              placeholder="–"
            />
          </Box>
        </Group>
        <Group gap={8} wrap="nowrap" align="center" mih={28}>
          <Text size="xs" style={{ minWidth: 20 }} flex="0 0 auto">
            LS
          </Text>
          <Box flex={1} miw={0}>
            <UnitInput
              value={getValue("lts")}
              onChange={(v) => onChange("lts", v)}
              units={["px", "rem", "em"]}
              placeholder="–"
            />
          </Box>
        </Group>
      </Group>

      {/* Text Align */}
      <Group gap={8} wrap="nowrap" align="center" mih={28}>
        <Text size="xs" style={{ minWidth: 44 }} flex="0 0 auto">
          Align
        </Text>
        <Box flex={1} miw={0}>
          <IconToggleGroup
            options={ALIGN_OPTIONS}
            value={getValue("ta")}
            onChange={(v) => onChange("ta", v)}
          />
        </Box>
      </Group>

      {/* Font Style + Text Decoration + Text Transform */}
      <Group gap="xs" wrap="nowrap">
        <Text size="xs" style={{ minWidth: 44 }} flex="0 0 auto">
          Style
        </Text>
        <div style={{ display: "flex", gap: 0 }} className={classes.iconButtonGroup}>
          <StyleToggleButton
            active={isItalic}
            onClick={() => onChange("fs", isItalic ? undefined : "italic")}
            icon={<IconItalic size={ICON_SIZE} />}
            label="Italic"
          />
          <StyleToggleButton
            active={getValue("fw") === "700" || getValue("fw") === "bold"}
            onClick={() => onChange("fw", getValue("fw") === "700" ? undefined : "700")}
            icon={<IconBold size={ICON_SIZE} />}
            label="Bold"
          />
          <StyleToggleButton
            active={isUnderline}
            onClick={() => onChange("td", isUnderline ? undefined : "underline")}
            icon={<IconUnderline size={ICON_SIZE} />}
            label="Underline"
          />
          <StyleToggleButton
            active={isLineThrough}
            onClick={() => onChange("td", isLineThrough ? undefined : "line-through")}
            icon={<IconStrikethrough size={ICON_SIZE} />}
            label="Strikethrough"
          />
        </div>

        {/* Text Transform */}
        <IconToggleGroup
          options={TRANSFORM_OPTIONS}
          value={getValue("tt")}
          onChange={(v) => onChange("tt", v)}
        />
      </Group>
    </Stack>
  );
}
