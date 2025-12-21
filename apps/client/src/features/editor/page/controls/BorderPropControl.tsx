/**
 * Border Prop Control
 *
 * A border builder for component props. Allows crafting borders with:
 * - Width: Number input with unit selector (px, rem) or preset sizes (thin, medium, thick)
 * - Style: Select dropdown (solid, dashed, dotted, double, groove, ridge, inset, outset, none)
 * - Color: Color picker using Mantine theme colors or custom values
 *
 * Outputs in format: "1px solid var(--mantine-color-red-5)" or "1px solid red.5"
 */

import {
  ActionIcon,
  Box,
  Button,
  ColorInput,
  ColorSwatch,
  DEFAULT_THEME,
  Group,
  NumberInput,
  Popover,
  Select,
  SegmentedControl,
  Stack,
  Text,
  useMantineTheme,
} from "@mantine/core";
import { useState, useMemo, useRef, useCallback } from "react";

export interface BorderPropControlProps {
  label?: string;
  value: string | undefined;
  onChange: (value: string | undefined) => void;
  description?: string;
}

// Border style options
const BORDER_STYLES = [
  { value: "none", label: "None" },
  { value: "solid", label: "Solid" },
  { value: "dashed", label: "Dashed" },
  { value: "dotted", label: "Dotted" },
  { value: "double", label: "Double" },
  { value: "groove", label: "Groove" },
  { value: "ridge", label: "Ridge" },
  { value: "inset", label: "Inset" },
  { value: "outset", label: "Outset" },
] as const;

// Width unit options
const WIDTH_UNITS = [
  { value: "px", label: "px" },
  { value: "rem", label: "rem" },
] as const;

// All 10 shade indices (0-9)
const SHADE_INDICES = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

interface ParsedBorder {
  width: number;
  unit: string;
  style: string;
  color: string | null;
}

function parseBorderValue(value: string | undefined): ParsedBorder {
  if (!value) {
    return { width: 1, unit: "px", style: "solid", color: null };
  }

  // Try to parse border shorthand: "1px solid red" or "0.25rem dashed blue.5"
  // Pattern: number + unit, style, color
  const match = value.match(
    /^([\d.]+)(px|rem|em)?\s+(none|solid|dashed|dotted|double|groove|ridge|inset|outset)\s*(.*)$/i
  );

  if (match) {
    const [, widthStr, unit, style, color] = match;
    return {
      width: parseFloat(widthStr),
      unit: unit || "px",
      style: style.toLowerCase(),
      color: color?.trim() || null,
    };
  }

  // If it doesn't match, return defaults
  return { width: 1, unit: "px", style: "solid", color: null };
}

function buildBorderValue(parsed: ParsedBorder): string {
  const { width, unit, style, color } = parsed;

  if (style === "none") {
    return "none";
  }

  const widthPart = `${width}${unit}`;
  const colorPart = color || "currentColor";

  return `${widthPart} ${style} ${colorPart}`;
}

export function BorderPropControl({
  label,
  value,
  onChange,
  description,
}: BorderPropControlProps) {
  const theme = useMantineTheme();
  const [popoverOpened, setPopoverOpened] = useState(false);

  // Local state for editing
  const [localWidth, setLocalWidth] = useState<number>(1);
  const [localUnit, setLocalUnit] = useState<string>("px");
  const [localStyle, setLocalStyle] = useState<string>("solid");
  const [localColor, setLocalColor] = useState<string | null>(null);
  const [customColorInput, setCustomColorInput] = useState("");
  
  // Track original value for restore on cancel
  const originalValueRef = useRef<string | undefined>(undefined);
  const hasAppliedRef = useRef(false);

  const colors = theme.colors ?? DEFAULT_THEME.colors;
  const primaryShade =
    typeof theme.primaryShade === "number" ? theme.primaryShade : 6;

  // Parse the selected color to extract base color and shade
  const parsedColor = useMemo(() => {
    const colorValue = localColor;
    if (!colorValue) return null;

    // Check if it's a theme color with shade (e.g., "blue.5")
    const dotMatch = colorValue.match(/^([a-zA-Z]+)\.(\d)$/);
    if (dotMatch) {
      const [, baseColor, shadeStr] = dotMatch;
      const shade = parseInt(shadeStr, 10);
      if (colors[baseColor] && shade >= 0 && shade <= 9) {
        return { baseColor, shade, isThemeColor: true };
      }
    }

    // Check if it's just a theme color name (uses primary shade)
    if (colors[colorValue]) {
      return { baseColor: colorValue, shade: primaryShade, isThemeColor: true };
    }

    // It's a custom color (hex, rgb, etc.)
    return {
      baseColor: null,
      shade: null,
      isThemeColor: false,
      customValue: colorValue,
    };
  }, [localColor, colors, primaryShade]);

  const handleOpenChange = (opened: boolean) => {
    if (opened) {
      // Save original value when opening
      originalValueRef.current = value;
      hasAppliedRef.current = false;
      // Parse current value and set local state
      const parsed = parseBorderValue(value);
      setLocalWidth(parsed.width);
      setLocalUnit(parsed.unit);
      setLocalStyle(parsed.style);
      setLocalColor(parsed.color);
      setCustomColorInput(parsed.color || "");
    } else {
      // Restore if not applied
      if (!hasAppliedRef.current) {
        onChange(originalValueRef.current);
      }
    }
    setPopoverOpened(opened);
  };

  // Helper to apply current border immediately
  const applyBorderPreview = useCallback((width: number, unit: string, style: string, color: string | null) => {
    const newValue = buildBorderValue({ width, unit, style, color });
    onChange(newValue);
  }, [onChange]);

  const handleApply = () => {
    hasAppliedRef.current = true;
    setPopoverOpened(false);
  };

  const handleClear = () => {
    hasAppliedRef.current = true;
    onChange(undefined);
    setPopoverOpened(false);
  };

  const handleWidthChange = (val: number) => {
    setLocalWidth(val);
    applyBorderPreview(val, localUnit, localStyle, localColor);
  };

  const handleUnitChange = (val: string) => {
    setLocalUnit(val);
    applyBorderPreview(localWidth, val, localStyle, localColor);
  };

  const handleStyleChange = (val: string) => {
    setLocalStyle(val);
    applyBorderPreview(localWidth, localUnit, val, localColor);
  };

  const handleColorSelect = (colorKey: string) => {
    // When selecting a base color, use the current shade if one was selected, otherwise use primary shade
    const currentShade = parsedColor?.shade;
    let newColor: string;
    if (
      currentShade !== null &&
      currentShade !== undefined &&
      currentShade !== primaryShade
    ) {
      newColor = `${colorKey}.${currentShade}`;
    } else {
      newColor = colorKey;
    }
    setLocalColor(newColor);
    setCustomColorInput(newColor);
    applyBorderPreview(localWidth, localUnit, localStyle, newColor);
  };

  const handleShadeSelect = (shade: number) => {
    if (!parsedColor?.baseColor) return;
    // If shade is the primary shade, just use the color name
    let newColor: string;
    if (shade === primaryShade) {
      newColor = parsedColor.baseColor;
    } else {
      newColor = `${parsedColor.baseColor}.${shade}`;
    }
    setLocalColor(newColor);
    setCustomColorInput(newColor);
    applyBorderPreview(localWidth, localUnit, localStyle, newColor);
  };

  const handleCustomColorChange = (customValue: string) => {
    setCustomColorInput(customValue);
    setLocalColor(customValue || null);
    applyBorderPreview(localWidth, localUnit, localStyle, customValue || null);
  };

  // Calculate display color for the button preview
  const displayColor = useMemo(() => {
    const parsed = parseBorderValue(value);
    if (!parsed.color) return undefined;

    // Check if it's a theme color
    const dotMatch = parsed.color.match(/^([a-zA-Z]+)\.?(\d)?$/);
    if (dotMatch) {
      const [, baseColor, shadeStr] = dotMatch;
      const shade = shadeStr ? parseInt(shadeStr, 10) : primaryShade;
      if (colors[baseColor]) {
        return colors[baseColor]?.[shade];
      }
    }

    return parsed.color;
  }, [value, colors, primaryShade]);

  // Display value for button
  const displayValue = useMemo(() => {
    if (!value) return null;
    const parsed = parseBorderValue(value);
    if (parsed.style === "none") return "none";
    return `${parsed.width}${parsed.unit} ${parsed.style}`;
  }, [value]);

  // Calculate preview color in popover
  const previewColor = useMemo(() => {
    if (!localColor) return undefined;

    if (parsedColor?.isThemeColor && parsedColor.baseColor) {
      const shade = parsedColor.shade ?? primaryShade;
      return colors[parsedColor.baseColor]?.[shade];
    }

    return localColor;
  }, [localColor, parsedColor, colors, primaryShade]);

  return (
    <Group justify="space-between">
      {(label || description) && (
        <Box>
          {label && <Text size="sm">{label}</Text>}
          {description && (
            <Text size="xs" c="dimmed">
              {description}
            </Text>
          )}
        </Box>
      )}

      <Popover withArrow opened={popoverOpened} onChange={handleOpenChange} position="left">
        <Popover.Target>
          <Button
            variant="default"
            size="xs"
            onClick={() => setPopoverOpened((o) => !o)}
            styles={{
              label: { gap: "0.25rem" },
            }}
          >
            {displayValue ? (
              <>
                {displayColor && (
                  <ColorSwatch color={displayColor} size="0.75rem" />
                )}
                <Text size="xs">{displayValue}</Text>
              </>
            ) : (
              <Text size="xs" c="dimmed">
                –
              </Text>
            )}
          </Button>
        </Popover.Target>

        <Popover.Dropdown>
          <Stack gap="sm" w={260}>
            {/* Border Preview - compact */}
            <Box
              p="xs"
              style={{
                border:
                  localStyle === "none"
                    ? "1px dashed var(--mantine-color-dimmed)"
                    : `${localWidth}${localUnit} ${localStyle} ${previewColor || "currentColor"}`,
                borderRadius: "var(--mantine-radius-sm)",
                minHeight: 24,
              }}
            />

            {/* Style selector */}
            <Box>
              <Text size="xs" c="dimmed" mb="xs">
                Style
              </Text>
              <Select
                size="xs"
                value={localStyle}
                onChange={(val) => handleStyleChange(val || "solid")}
                data={BORDER_STYLES.map((s) => ({
                  value: s.value,
                  label: s.label,
                }))}
                comboboxProps={{ withinPortal: false }}
              />
            </Box>

            {/* Width controls - only show if style is not none */}
            {localStyle !== "none" && (
              <>
                <Box>
                  <Text size="xs" c="dimmed" mb="xs">
                    Width
                  </Text>
                  <Group gap="xs">
                    <NumberInput
                      size="xs"
                      value={localWidth}
                      onChange={(val) => handleWidthChange(Number(val) || 1)}
                      min={0}
                      step={localUnit === "rem" ? 0.125 : 1}
                      decimalScale={localUnit === "rem" ? 3 : 0}
                      style={{ flex: 1 }}
                    />
                    <SegmentedControl
                      size="xs"
                      value={localUnit}
                      onChange={handleUnitChange}
                      data={WIDTH_UNITS.map((u) => ({
                        value: u.value,
                        label: u.label,
                      }))}
                    />
                  </Group>
                </Box>

                {/* Color selector */}
                <Box>
                  <Text size="xs" c="dimmed" mb="xs">
                    Color
                  </Text>
                  <Box
                    display="grid"
                    style={{
                      gridTemplateColumns: "repeat(5, 1fr)",
                      gap: "0.5rem",
                    }}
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
                          onClick={() => handleColorSelect(colorKey)}
                          style={{
                            outline: isSelected
                              ? `2px solid ${colorValue}`
                              : undefined,
                            outlineOffset: 2,
                          }}
                        >
                          <ColorSwatch color={colorValue} size="1.5rem" />
                        </ActionIcon>
                      );
                    })}
                  </Box>
                </Box>

                {/* Shade selector - only show when a theme color is selected */}
                {parsedColor?.isThemeColor && parsedColor.baseColor && (
                  <Box>
                    <Text size="xs" c="dimmed" mb="xs">
                      Shade
                    </Text>
                    <Box
                      display="grid"
                      style={{
                        gridTemplateColumns: "repeat(10, 1fr)",
                        gap: "0.25rem",
                      }}
                    >
                      {SHADE_INDICES.map((shade) => {
                        const shadeColor =
                          colors[parsedColor.baseColor!]?.[shade];
                        if (!shadeColor) return null;
                        const isSelected = parsedColor.shade === shade;

                        return (
                          <ActionIcon
                            key={shade}
                            variant="transparent"
                            size="sm"
                            onClick={() => handleShadeSelect(shade)}
                            style={{
                              outline: isSelected
                                ? `2px solid ${shadeColor}`
                                : undefined,
                              outlineOffset: isSelected ? "1px" : undefined,
                              borderRadius: "var(--mantine-radius-xs)",
                            }}
                          >
                            <ColorSwatch color={shadeColor} size="1rem" />
                          </ActionIcon>
                        );
                      })}
                    </Box>
                  </Box>
                )}

                {/* Custom color input */}
                <Box>
                  <Text size="xs" c="dimmed" mb="xs">
                    Custom Color
                  </Text>
                  <ColorInput
                    size="xs"
                    placeholder="Enter color or pick"
                    value={customColorInput}
                    onChange={handleCustomColorChange}
                    popoverProps={{ withinPortal: false }}
                  />
                </Box>
              </>
            )}

            {/* Action buttons */}
            <Group justify="space-between">
              <Button
                variant="subtle"
                color="red"
                size="xs"
                onClick={handleClear}
              >
                Clear
              </Button>
              <Button size="xs" onClick={handleApply}>
                Apply
              </Button>
            </Group>
          </Stack>
        </Popover.Dropdown>
      </Popover>
    </Group>
  );
}
