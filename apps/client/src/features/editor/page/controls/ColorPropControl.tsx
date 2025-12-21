/**
 * Color Prop Control
 * 
 * A color picker for component props, similar to PrimaryColorControl in theme editor.
 * Shows a grid of theme colors to select from, shade selector for the selected color,
 * and a text input for custom color values.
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
  Stack,
  Text,
  TextInput,
  useMantineTheme,
} from "@mantine/core";
import { useState, useMemo, useRef } from "react";

export interface ColorPropControlProps {
  label?: string;
  value: string | undefined;
  onChange: (value: string | undefined) => void;
  description?: string;
}

// All 10 shade indices (0-9)
const SHADE_INDICES = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

export function ColorPropControl({
  label,
  value,
  onChange,
  description,
}: ColorPropControlProps) {
  const theme = useMantineTheme();
  const [popoverOpened, setPopoverOpened] = useState(false);
  const [customColorInput, setCustomColorInput] = useState("");
  
  // Track original value for restore on cancel
  const originalValueRef = useRef<string | undefined>(undefined);
  const hasAppliedRef = useRef(false);

  const colors = theme.colors ?? DEFAULT_THEME.colors;
  const primaryShade = typeof theme.primaryShade === "number" ? theme.primaryShade : 6;

  // Parse the selected color to extract base color and shade
  const parsedColor = useMemo(() => {
    const colorValue = value;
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
    return { baseColor: null, shade: null, isThemeColor: false, customValue: colorValue };
  }, [value, colors, primaryShade]);

  const handleApply = () => {
    hasAppliedRef.current = true;
    setPopoverOpened(false);
  };

  const handleClear = () => {
    hasAppliedRef.current = true;
    onChange(undefined);
    setCustomColorInput("");
    setPopoverOpened(false);
  };

  const handleOpenChange = (opened: boolean) => {
    if (opened) {
      // Save original value when opening
      originalValueRef.current = value;
      hasAppliedRef.current = false;
      setCustomColorInput(value ?? "");
    } else {
      // Restore if not applied
      if (!hasAppliedRef.current) {
        onChange(originalValueRef.current);
      }
      setCustomColorInput("");
    }
    setPopoverOpened(opened);
  };

  const handleColorSelect = (colorKey: string) => {
    // When selecting a base color, use the current shade if one was selected, otherwise use primary shade
    const currentShade = parsedColor?.shade;
    let newColor: string;
    if (currentShade !== null && currentShade !== undefined && currentShade !== primaryShade) {
      newColor = `${colorKey}.${currentShade}`;
    } else {
      newColor = colorKey;
    }
    setCustomColorInput(newColor);
    onChange(newColor);  // Apply immediately for preview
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
    setCustomColorInput(newColor);
    onChange(newColor);  // Apply immediately for preview
  };

  const handleCustomColorChange = (customValue: string) => {
    setCustomColorInput(customValue);
    onChange(customValue || undefined);  // Apply immediately for preview
  };

  const selectedColor = value;
  
  // Calculate display color for the button
  const displayColor = useMemo(() => {
    if (!selectedColor) return undefined;
    
    if (parsedColor?.isThemeColor && parsedColor.baseColor) {
      const shade = parsedColor.shade ?? primaryShade;
      return colors[parsedColor.baseColor]?.[shade];
    }
    
    // Return the custom color value directly
    return selectedColor;
  }, [selectedColor, parsedColor, colors, primaryShade]);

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

      <Popover withArrow opened={popoverOpened} onChange={handleOpenChange}>
        <Popover.Target>
          <Button
            variant="default"
            size="xs"
            aria-label={`Select ${(label ?? 'color').toLowerCase()}`}
            onClick={() => setPopoverOpened((o) => !o)}
            leftSection={
              displayColor ? (
                <ColorSwatch color={displayColor} size="1rem" />
              ) : null
            }
          >
            {value || "–"}
          </Button>
        </Popover.Target>

        <Popover.Dropdown>
          <Stack gap="sm">
            {/* Theme colors grid */}
            <Box>
              <Text size="xs" c="dimmed" mb="xs">Theme Colors</Text>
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
                        outlineOffset: isSelected ? "2px" : undefined,
                        borderRadius: "var(--mantine-radius-sm)",
                      }}
                    >
                      <ColorSwatch size="1.25rem" color={colorValue} />
                    </ActionIcon>
                  );
                })}
              </Box>
            </Box>

            {/* Shade selector - only show when a theme color is selected */}
            {parsedColor?.isThemeColor && parsedColor.baseColor && (
              <Box>
                <Text size="xs" c="dimmed" mb="xs">Shade</Text>
                <Box
                  display="grid"
                  style={{
                    gridTemplateColumns: "repeat(10, 1fr)",
                    gap: "0.25rem",
                  }}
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
                        onClick={() => handleShadeSelect(shade)}
                        style={{
                          outline: isSelected
                            ? `2px solid ${shadeColor}`
                            : undefined,
                          outlineOffset: isSelected ? "1px" : undefined,
                          borderRadius: "var(--mantine-radius-xs)",
                        }}
                      >
                        <ColorSwatch size="1rem" color={shadeColor} />
                      </ActionIcon>
                    );
                  })}
                </Box>
              </Box>
            )}

            <Divider />

            {/* Custom color input */}
            <Box>
              <Text size="xs" c="dimmed" mb="xs">Custom Color</Text>
              <TextInput
                size="xs"
                placeholder="e.g. #ff0000, rgb(255,0,0), var(--mantine-color-red-4)"
                value={customColorInput}
                onChange={(e) => handleCustomColorChange(e.currentTarget.value)}
              />
            </Box>

            <Group gap="xs">
              <Button
                size="xs"
                variant="subtle"
                onClick={handleClear}
                disabled={!value}
              >
                Clear
              </Button>
              <Button
                size="xs"
                onClick={handleApply}
                style={{ marginLeft: "auto" }}
              >
                Apply
              </Button>
            </Group>
          </Stack>
        </Popover.Dropdown>
      </Popover>
    </Group>
  );
}
