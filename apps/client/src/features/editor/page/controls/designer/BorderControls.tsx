/**
 * BorderControls - Border style, width, radius, and color inline editor
 *
 * Shows a preview box with the current border, plus controls for
 * style, width, color, and border-radius.
 */

import {
  ActionIcon,
  Box,
  Button,
  ColorSwatch,
  DEFAULT_THEME,
  Group,
  NumberInput,
  Popover,
  SegmentedControl,
  Select,
  Stack,
  Text,
  TextInput,
  UnstyledButton,
  useMantineTheme,
} from "@mantine/core";
import { useState, useMemo, useCallback } from "react";
import { UnitInput } from "./UnitInput";

interface BorderControlsProps {
  props: Record<string, unknown>;
  onChange: (propName: string, value: unknown) => void;
}

const BORDER_STYLE_OPTIONS = [
  { value: "none", label: "None" },
  { value: "solid", label: "Solid" },
  { value: "dashed", label: "Dashed" },
  { value: "dotted", label: "Dotted" },
  { value: "double", label: "Double" },
];

const SHADE_INDICES = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

/**
 * Parse the `bd` shorthand: "1px solid red.5" -> { width, style, color }
 */
function parseBorder(bd: string | undefined): {
  width: string;
  style: string;
  color: string;
  unit: string;
} {
  if (!bd) return { width: "1", style: "solid", color: "", unit: "px" };

  const parts = bd.trim().split(/\s+/);
  let width = "1";
  let style = "solid";
  let color = "";
  let unit = "px";

  for (const part of parts) {
    if (["none", "solid", "dashed", "dotted", "double", "groove", "ridge", "inset", "outset"].includes(part)) {
      style = part;
    } else if (/^[\d.]+/.test(part)) {
      const match = part.match(/^([\d.]+)(px|rem|em)?$/);
      if (match) {
        width = match[1];
        unit = match[2] || "px";
      }
    } else {
      color = part;
    }
  }

  return { width, style, color, unit };
}

function buildBorder(width: string, style: string, color: string, unit: string): string | undefined {
  if (style === "none") return undefined;
  const parts: string[] = [];
  if (width) parts.push(`${width}${unit}`);
  parts.push(style);
  if (color) parts.push(color);
  return parts.join(" ") || undefined;
}

export function BorderControls({ props, onChange }: BorderControlsProps) {
  const theme = useMantineTheme();
  const colors = theme.colors ?? DEFAULT_THEME.colors;
  const primaryShade = typeof theme.primaryShade === "number" ? theme.primaryShade : 6;

  const bdValue = props.bd !== undefined ? String(props.bd) : undefined;
  const bdrsValue = props.bdrs !== undefined ? String(props.bdrs) : undefined;

  const parsed = useMemo(() => parseBorder(bdValue), [bdValue]);
  const [localStyle, setLocalStyle] = useState(parsed.style);
  const [localColor, setLocalColor] = useState(parsed.color);
  const [localUnit, setLocalUnit] = useState(parsed.unit);
  const [colorPickerOpen, setColorPickerOpen] = useState(false);

  const [localWidth, setLocalWidth] = useState(parsed.width);
  const parsedColor = useMemo(() => {
    if (!localColor) return null;
    const dotMatch = localColor.match(/^([a-zA-Z]+)\.(\d)$/);
    if (dotMatch) {
      const [, base, shadeStr] = dotMatch;
      const shade = parseInt(shadeStr, 10);
      if (colors[base]) return { baseColor: base, shade, isThemeColor: true };
    }
    if (colors[localColor]) return { baseColor: localColor, shade: primaryShade, isThemeColor: true };
    return null;
  }, [localColor, colors, primaryShade]);

  const displayColor = useMemo(() => {
    if (!localColor) return "var(--mantine-color-dimmed)";
    if (parsedColor?.isThemeColor && parsedColor.baseColor) {
      return colors[parsedColor.baseColor]?.[parsedColor.shade ?? primaryShade] ?? localColor;
    }
    return localColor;
  }, [localColor, parsedColor, colors, primaryShade]);

  const commitBorder = useCallback(
    (w: string, s: string, c: string, u: string) => {
      const val = buildBorder(w, s, c, u);
      onChange("bd", val);
    },
    [onChange]
  );

  const handleStyleChange = (val: string | null) => {
    const s = val || "solid";
    setLocalStyle(s);
    commitBorder(localWidth, s, localColor, localUnit);
  };

  const handleWidthChange = (val: string | number | undefined) => {
    const w = val !== undefined ? String(val) : "1";
    setLocalWidth(w);
    commitBorder(w, localStyle, localColor, localUnit);
  };

  const handleUnitChange = (val: string) => {
    setLocalUnit(val);
    commitBorder(localWidth, localStyle, localColor, val);
  };

  const handleColorSelect = (colorKey: string) => {
    setLocalColor(colorKey);
    commitBorder(localWidth, localStyle, colorKey, localUnit);
  };

  const handleShadeSelect = (shade: number) => {
    if (!parsedColor?.baseColor) return;
    const newColor = shade === primaryShade
      ? parsedColor.baseColor
      : `${parsedColor.baseColor}.${shade}`;
    setLocalColor(newColor);
    commitBorder(localWidth, localStyle, newColor, localUnit);
  };

  // Compute preview border style string
  const previewBorderCss = useMemo(() => {
    if (localStyle === "none") return "1px dashed var(--mantine-color-dimmed)";
    return `${localWidth}${localUnit} ${localStyle} ${displayColor}`;
  }, [localWidth, localUnit, localStyle, displayColor]);

  return (
    <Stack gap="xs">
      {/* Border Preview */}
      <Box
        mih={24}
        p={8}
        style={{ border: previewBorderCss, borderRadius: "var(--mantine-radius-sm)", transition: "all 150ms ease" }}
      />

      {/* Style */}
      <Group gap={8} wrap="nowrap" align="center" mih={28}>
        <Text size="xs" style={{ minWidth: 44 }} flex="0 0 auto">
          Style
        </Text>
        <Box flex={1} miw={0}>
          <Select
            size="xs"
            value={localStyle}
            onChange={handleStyleChange}
            data={BORDER_STYLE_OPTIONS}
            allowDeselect={false}
            comboboxProps={{ withinPortal: false }}
          />
        </Box>
      </Group>

      {/* Width */}
      {localStyle !== "none" && (
        <Group gap={8} wrap="nowrap" align="center" mih={28}>
          <Text size="xs" style={{ minWidth: 44 }} flex="0 0 auto">
            Width
          </Text>
          <Box flex={1} miw={0}>
            <Group gap={0} wrap="nowrap">
              <NumberInput
                size="xs"
                value={parseFloat(localWidth) || 1}
                onChange={handleWidthChange}
                min={0}
                max={100}
                step={localUnit === "rem" ? 0.125 : 1}
                style={{ flex: 1 }}
              />
              <SegmentedControl
                size="xs"
                value={localUnit}
                onChange={handleUnitChange}
                data={[
                  { value: "px", label: "px" },
                  { value: "rem", label: "rem" },
                ]}
                styles={{
                  root: { borderRadius: 0 },
                }}
              />
            </Group>
          </Box>
        </Group>
      )}

      {/* Color */}
      {localStyle !== "none" && (
        <Group gap={8} wrap="nowrap" align="center" mih={28}>
          <Text size="xs" style={{ minWidth: 44 }} flex="0 0 auto">
            Color
          </Text>
          <Box flex={1} miw={0}>
            <Popover
              opened={colorPickerOpen}
              onChange={setColorPickerOpen}
              position="left"
              withArrow
              keepMounted={false}
            >
              <Popover.Target>
                <UnstyledButton
                  onClick={() => setColorPickerOpen(!colorPickerOpen)}
                  w="100%"
                  h={28}
                  px={8}
                  bd="1px solid var(--mantine-color-default-border)"
                  bg="var(--mantine-color-body)"
                  style={{ borderRadius: "var(--mantine-radius-sm)", display: "flex", alignItems: "center", gap: 6 }}
                >
                  <ColorSwatch size="1rem" color={displayColor} />
                  <Text size="xs" truncate flex={1}>{localColor || "Default"}</Text>
                </UnstyledButton>
              </Popover.Target>
              <Popover.Dropdown>
                <Stack gap="sm">
                  <Box
                    display="grid"
                    style={{ gridTemplateColumns: "repeat(5, 1fr)", gap: "0.5rem" }}
                  >
                    {Object.keys(colors).map((colorKey) => {
                      const colorValue = colors[colorKey]?.[primaryShade];
                      if (!colorValue) return null;
                      const isSelected = parsedColor?.baseColor === colorKey;
                      return (
                        <ActionIcon
                          key={colorKey}
                          variant="transparent"
                          size="lg"
                          onClick={() => {
                            handleColorSelect(colorKey);
                            setColorPickerOpen(false);
                          }}
                          style={{
                            outline: isSelected ? `2px solid ${colorValue}` : undefined,
                            outlineOffset: isSelected ? "2px" : undefined,
                            borderRadius: "var(--mantine-radius-sm)",
                          }}
                        >
                          <ColorSwatch size="1.25rem" color={colorValue} />
                        </ActionIcon>
                      );
                    })}
                  </Box>

                  {parsedColor?.isThemeColor && parsedColor.baseColor && (
                    <Box
                      display="grid"
                      style={{ gridTemplateColumns: "repeat(10, 1fr)", gap: "0.25rem" }}
                    >
                      {SHADE_INDICES.map((shade) => {
                        const shadeColor = colors[parsedColor.baseColor!]?.[shade];
                        if (!shadeColor) return null;
                        const isSelected = parsedColor.shade === shade;
                        return (
                          <ActionIcon
                            key={shade}
                            variant="transparent"
                            size="sm"
                            onClick={() => {
                              handleShadeSelect(shade);
                              setColorPickerOpen(false);
                            }}
                            style={{
                              outline: isSelected ? `2px solid ${shadeColor}` : undefined,
                              outlineOffset: isSelected ? "1px" : undefined,
                              borderRadius: "var(--mantine-radius-xs)",
                            }}
                          >
                            <ColorSwatch size="1rem" color={shadeColor} />
                          </ActionIcon>
                        );
                      })}
                    </Box>
                  )}

                  <TextInput
                    size="xs"
                    placeholder="Custom color"
                    value={localColor}
                    onChange={(e) => {
                      const v = e.currentTarget.value;
                      setLocalColor(v);
                      commitBorder(localWidth, localStyle, v, localUnit);
                    }}
                  />

                  <Button size="xs" variant="subtle" onClick={() => {
                    setLocalColor("");
                    commitBorder(localWidth, localStyle, "", localUnit);
                    setColorPickerOpen(false);
                  }}>
                    Clear Color
                  </Button>
                </Stack>
              </Popover.Dropdown>
            </Popover>
          </Box>
        </Group>
      )}

      {/* Border Radius */}
      <Group gap={8} wrap="nowrap" align="center" mih={28}>
        <Text size="xs" style={{ minWidth: 44 }} flex="0 0 auto">
          Radius
        </Text>
        <Box flex={1} miw={0}>
          <UnitInput
            value={bdrsValue}
            onChange={(v) => onChange("bdrs", v)}
            units={["px", "rem", "%"]}
            placeholder="–"
          />
        </Box>
      </Group>
    </Stack>
  );
}
