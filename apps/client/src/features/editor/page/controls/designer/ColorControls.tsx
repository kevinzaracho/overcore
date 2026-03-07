/**
 * ColorControls - Color pickers with light-dark() support
 *
 * Supports unified color or separate light/dark mode via
 * light-dark(color1, color2) syntax.
 */

import {
  ActionIcon,
  Box,
  Button,
  ColorSwatch,
  DEFAULT_THEME,
  Divider,
  Group,
  Popover,
  SegmentedControl,
  Slider,
  Stack,
  Text,
  TextInput,
  UnstyledButton,
  useMantineTheme,
} from "@mantine/core";
import { IconMoon, IconSun } from "@tabler/icons-react";
import { useState, useMemo, useCallback } from "react";

interface ColorControlsProps {
  props: Record<string, unknown>;
  onChange: (propName: string, value: unknown) => void;
}

const SHADE_INDICES = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

/** Parse light-dark(val1, val2) */
function parseLightDark(value: string | undefined): { isLightDark: boolean; light: string; dark: string } {
  if (!value) return { isLightDark: false, light: "", dark: "" };
  const match = value.match(/^light-dark\(\s*(.+?)\s*,\s*(.+?)\s*\)$/);
  if (match) {
    return { isLightDark: true, light: match[1], dark: match[2] };
  }
  return { isLightDark: false, light: value, dark: value };
}

/** Convert a theme color reference to a CSS var */
function colorToVar(color: string): string {
  if (color.startsWith("var(")) return color;
  const dotMatch = color.match(/^([a-zA-Z]+)\.(\d)$/);
  if (dotMatch) {
    return `var(--mantine-color-${dotMatch[1]}-${dotMatch[2]})`;
  }
  return color;
}

/** Build light-dark() value */
function buildLightDark(light: string, dark: string): string {
  return `light-dark(${colorToVar(light)}, ${colorToVar(dark)})`;
}

/** Color grid shared between light and dark pickers */
function ColorGrid({
  colors,
  primaryShade,
  selectedColor,
  selectedShade,
  onColorSelect,
  onShadeSelect,
}: {
  colors: Record<string, readonly string[]>;
  primaryShade: number;
  selectedColor: string | null;
  selectedShade: number | null;
  onColorSelect: (colorKey: string) => void;
  onShadeSelect: (shade: number) => void;
}) {
  return (
    <Stack gap="xs">
      <Box display="grid" style={{ gridTemplateColumns: "repeat(5, 1fr)", gap: "0.5rem" }}>
        {Object.keys(colors).map((colorKey) => {
          const colorValue = colors[colorKey]?.[primaryShade];
          if (!colorValue) return null;
          const isSelected = selectedColor === colorKey;
          return (
            <ActionIcon
              key={colorKey}
              variant="transparent"
              size="lg"
              onClick={() => onColorSelect(colorKey)}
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
      {selectedColor && colors[selectedColor] && (
        <Box display="grid" style={{ gridTemplateColumns: "repeat(10, 1fr)", gap: "0.25rem" }}>
          {SHADE_INDICES.map((shade) => {
            const shadeColor = colors[selectedColor]?.[shade];
            if (!shadeColor) return null;
            const isSelected = selectedShade === shade;
            return (
              <ActionIcon
                key={shade}
                variant="transparent"
                size="sm"
                onClick={() => onShadeSelect(shade)}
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
    </Stack>
  );
}

function parseColorRef(color: string, colors: Record<string, readonly string[]>, primaryShade: number) {
  if (!color) return { baseColor: null, shade: null };
  const varMatch = color.match(/var\(--mantine-color-([a-zA-Z]+)-(\d)\)/);
  if (varMatch) {
    const [, base, shadeStr] = varMatch;
    return { baseColor: base, shade: parseInt(shadeStr, 10) };
  }
  const dotMatch = color.match(/^([a-zA-Z]+)\.(\d)$/);
  if (dotMatch) {
    const [, base, shadeStr] = dotMatch;
    if (colors[base]) return { baseColor: base, shade: parseInt(shadeStr, 10) };
  }
  if (colors[color]) return { baseColor: color, shade: primaryShade };
  return { baseColor: null, shade: null };
}

function InlineColorPicker({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string | undefined;
  onChange: (value: string | undefined) => void;
}) {
  const theme = useMantineTheme();
  const [opened, setOpened] = useState(false);
  const colors = theme.colors ?? DEFAULT_THEME.colors;
  const primaryShade = typeof theme.primaryShade === "number" ? theme.primaryShade : 6;

  const lightDark = useMemo(() => parseLightDark(value), [value]);

  const [isLinked, setIsLinked] = useState(!lightDark.isLightDark);
  const [lightColor, setLightColor] = useState(lightDark.light);
  const [darkColor, setDarkColor] = useState(lightDark.dark);
  const [customInput, setCustomInput] = useState(value ?? "");

  const lightParsed = useMemo(() => parseColorRef(lightColor, colors, primaryShade), [lightColor, colors, primaryShade]);
  const darkParsed = useMemo(() => parseColorRef(darkColor, colors, primaryShade), [darkColor, colors, primaryShade]);

  const getDisplayColor = useCallback((color: string) => {
    const parsed = parseColorRef(color, colors, primaryShade);
    if (parsed.baseColor && parsed.shade !== null) {
      return colors[parsed.baseColor]?.[parsed.shade];
    }
    return color || undefined;
  }, [colors, primaryShade]);

  const displayColor = useMemo(() => {
    if (lightDark.isLightDark) return getDisplayColor(lightDark.light);
    return getDisplayColor(value ?? "");
  }, [lightDark, value, getDisplayColor]);

  const handleOpen = (o: boolean) => {
    setOpened(o);
    if (o) {
      const ld = parseLightDark(value);
      setIsLinked(!ld.isLightDark);
      setLightColor(ld.light);
      setDarkColor(ld.dark);
      setCustomInput(value ?? "");
    }
  };

  const commitColor = useCallback((light: string, dark: string, linked: boolean) => {
    if (!light && !dark) {
      onChange(undefined);
      return;
    }
    if (linked) {
      onChange(light || undefined);
    } else {
      onChange(buildLightDark(light, dark));
    }
  }, [onChange]);

  const handleLightColorSelect = (colorKey: string) => {
    const newColor = colorKey;
    setLightColor(newColor);
    if (isLinked) {
      setDarkColor(newColor);
      setCustomInput(newColor);
      commitColor(newColor, newColor, true);
    } else {
      setCustomInput(buildLightDark(newColor, darkColor));
      commitColor(newColor, darkColor, false);
    }
  };

  const handleLightShadeSelect = (shade: number) => {
    if (!lightParsed.baseColor) return;
    const newColor = shade === primaryShade ? lightParsed.baseColor : `${lightParsed.baseColor}.${shade}`;
    setLightColor(newColor);
    if (isLinked) {
      setDarkColor(newColor);
      setCustomInput(newColor);
      commitColor(newColor, newColor, true);
    } else {
      setCustomInput(buildLightDark(newColor, darkColor));
      commitColor(newColor, darkColor, false);
    }
  };

  const handleDarkColorSelect = (colorKey: string) => {
    setDarkColor(colorKey);
    setCustomInput(buildLightDark(lightColor, colorKey));
    commitColor(lightColor, colorKey, false);
  };

  const handleDarkShadeSelect = (shade: number) => {
    if (!darkParsed.baseColor) return;
    const newColor = shade === primaryShade ? darkParsed.baseColor : `${darkParsed.baseColor}.${shade}`;
    setDarkColor(newColor);
    setCustomInput(buildLightDark(lightColor, newColor));
    commitColor(lightColor, newColor, false);
  };

  const handleModeChange = (val: string) => {
    const linked = val === "linked";
    setIsLinked(linked);
    if (linked) {
      setDarkColor(lightColor);
      setCustomInput(lightColor);
      commitColor(lightColor, lightColor, true);
    } else {
      setCustomInput(buildLightDark(lightColor, darkColor));
      commitColor(lightColor, darkColor, false);
    }
  };

  const handleClear = () => {
    onChange(undefined);
    setLightColor("");
    setDarkColor("");
    setCustomInput("");
    setOpened(false);
  };

  return (
    <Group gap={8} wrap="nowrap" align="center" mih={28}>
      <Text size="xs" style={{ minWidth: 44 }} flex="0 0 auto">
        {label}
      </Text>
      <Box flex={1} miw={0}>
        <Popover
          opened={opened}
          onChange={handleOpen}
          position="left"
          withArrow
          keepMounted={false}
        >
          <Popover.Target>
            <UnstyledButton
              onClick={() => handleOpen(!opened)}
              w="100%"
              h={28}
              px={8}
              bd="1px solid var(--mantine-color-default-border)"
              bg="var(--mantine-color-body)"
              style={{ borderRadius: "var(--mantine-radius-sm)", display: "flex", alignItems: "center", gap: 6 }}
            >
              {displayColor ? (
                <ColorSwatch size="1rem" color={displayColor} />
              ) : (
                <Box
                  w="1rem"
                  h="1rem"
                  style={{
                    borderRadius: "var(--mantine-radius-xs)",
                    border: "1px dashed var(--mantine-color-dimmed)",
                    flexShrink: 0,
                  }}
                />
              )}
              <Text size="xs" truncate flex={1} c={!value ? "dimmed" : undefined}>
                {value || "None"}
              </Text>
            </UnstyledButton>
          </Popover.Target>

          <Popover.Dropdown>
            <Stack gap="sm" style={{ minWidth: 220 }}>
              {/* Mode toggle */}
              <SegmentedControl
                size="xs"
                fullWidth
                value={isLinked ? "linked" : "separate"}
                onChange={handleModeChange}
                data={[
                  { value: "linked", label: "Unified" },
                  { value: "separate", label: "Light & Dark" },
                ]}
              />

              {/* Light color grid */}
              <Stack gap="xs">
                {!isLinked && (
                  <Group gap="xs">
                    <IconSun size="0.875rem" />
                    <Text size="xs" fw={500}>Light</Text>
                  </Group>
                )}
                <ColorGrid
                  colors={colors}
                  primaryShade={primaryShade}
                  selectedColor={lightParsed.baseColor}
                  selectedShade={lightParsed.shade}
                  onColorSelect={handleLightColorSelect}
                  onShadeSelect={handleLightShadeSelect}
                />
              </Stack>

              {/* Dark color grid (only when separate) */}
              {!isLinked && (
                <>
                  <Divider />
                  <Stack gap="xs">
                    <Group gap="xs">
                      <IconMoon size="0.875rem" />
                      <Text size="xs" fw={500}>Dark</Text>
                    </Group>
                    <ColorGrid
                      colors={colors}
                      primaryShade={primaryShade}
                      selectedColor={darkParsed.baseColor}
                      selectedShade={darkParsed.shade}
                      onColorSelect={handleDarkColorSelect}
                      onShadeSelect={handleDarkShadeSelect}
                    />
                  </Stack>
                </>
              )}

              <Divider />

              {/* Custom input */}
              <TextInput
                size="xs"
                placeholder="#hex, rgb(), var(), light-dark()"
                value={customInput}
                onChange={(e) => {
                  const v = e.currentTarget.value;
                  setCustomInput(v);
                  onChange(v || undefined);
                }}
              />

              <Group gap="xs">
                <Button size="xs" variant="subtle" onClick={handleClear} disabled={!value}>
                  Clear
                </Button>
              </Group>
            </Stack>
          </Popover.Dropdown>
        </Popover>
      </Box>
    </Group>
  );
}

export function ColorControls({ props, onChange }: ColorControlsProps) {
  const bgValue = props.bg !== undefined ? String(props.bg) : undefined;
  const cValue = props.c !== undefined ? String(props.c) : undefined;
  const opacityValue = props.opacity !== undefined ? Number(props.opacity) : undefined;

  const handleOpacityChange = useCallback(
    (val: number) => {
      onChange("opacity", val >= 1 ? undefined : val);
    },
    [onChange]
  );

  return (
    <Stack gap={4}>
      <InlineColorPicker
        label="Fill"
        value={bgValue}
        onChange={(v) => onChange("bg", v)}
      />
      <InlineColorPicker
        label="Text"
        value={cValue}
        onChange={(v) => onChange("c", v)}
      />

      <Group gap={8} wrap="nowrap" align="center" mih={28}>
        <Text size="xs" style={{ minWidth: 44 }} flex="0 0 auto">
          Opacity
        </Text>
        <Box flex={1} miw={0}>
          <Group gap="xs" wrap="nowrap">
            <Slider
              value={opacityValue ?? 1}
              onChange={handleOpacityChange}
              min={0}
              max={1}
              step={0.05}
              size="xs"
              style={{ flex: 1 }}
              label={(v) => v.toFixed(2)}
            />
            <Text size="xs" w={28} ta="right">
              {(opacityValue ?? 1).toFixed(1)}
            </Text>
          </Group>
        </Box>
      </Group>
    </Stack>
  );
}
