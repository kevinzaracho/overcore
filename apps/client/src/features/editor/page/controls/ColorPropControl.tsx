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
  ColorInput,
  ColorSwatch,
  DEFAULT_THEME,
  Divider,
  Group,
  Popover,
  Stack,
  Text,
  useMantineTheme,
} from "@mantine/core";
import { useState, useMemo } from "react";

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
  const [localColor, setLocalColor] = useState<string | null>(null);
  const [customColorInput, setCustomColorInput] = useState("");

  const colors = theme.colors ?? DEFAULT_THEME.colors;
  const primaryShade = typeof theme.primaryShade === "number" ? theme.primaryShade : 6;

  // Parse the selected color to extract base color and shade
  const parsedColor = useMemo(() => {
    const colorValue = localColor ?? value;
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
  }, [localColor, value, colors, primaryShade]);

  const handleApply = () => {
    if (localColor !== null) {
      onChange(localColor);
    }
    setPopoverOpened(false);
  };

  const handleClear = () => {
    onChange(undefined);
    setLocalColor(null);
    setCustomColorInput("");
    setPopoverOpened(false);
  };

  const handleOpenChange = (opened: boolean) => {
    setPopoverOpened(opened);
    if (opened) {
      setLocalColor(value ?? null);
      setCustomColorInput(value ?? "");
    } else {
      setLocalColor(null);
      setCustomColorInput("");
    }
  };

  const handleColorSelect = (colorKey: string) => {
    // When selecting a base color, use the current shade if one was selected, otherwise use primary shade
    const currentShade = parsedColor?.shade;
    if (currentShade !== null && currentShade !== undefined && currentShade !== primaryShade) {
      setLocalColor(`${colorKey}.${currentShade}`);
      setCustomColorInput(`${colorKey}.${currentShade}`);
    } else {
      setLocalColor(colorKey);
      setCustomColorInput(colorKey);
    }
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
  };

  const handleCustomColorChange = (customValue: string) => {
    setCustomColorInput(customValue);
    setLocalColor(customValue || null);
  };

  const selectedColor = localColor ?? value;
  
  // Check if there are changes to apply
  const hasChanges = localColor !== null && localColor !== (value ?? null);
  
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
          <ActionIcon
            variant={displayColor ? "transparent" : "default"}
            size="lg"
            aria-label={`Select ${(label ?? 'color').toLowerCase()}`}
            onClick={() => setPopoverOpened((o) => !o)}
          >
            {displayColor ? (
              <ColorSwatch color={displayColor} size="1.5rem" />
            ) : (
              <Text size="xs" c="dimmed">–</Text>
            )}
          </ActionIcon>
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
              <ColorInput
                size="xs"
                placeholder="Enter color (hex, rgb, etc.)"
                value={customColorInput}
                onChange={handleCustomColorChange}
                format="hex"
                swatches={[]}
              />
            </Box>

            <Group gap="xs">
              <Button
                size="xs"
                variant="subtle"
                onClick={handleClear}
                disabled={!value && !localColor}
              >
                Clear
              </Button>
              <Button
                size="xs"
                onClick={handleApply}
                disabled={!hasChanges}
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
