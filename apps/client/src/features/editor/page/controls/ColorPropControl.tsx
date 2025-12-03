/**
 * Color Prop Control
 * 
 * A color picker for component props, similar to PrimaryColorControl in theme editor.
 * Shows a grid of theme colors to select from.
 */

import {
  ActionIcon,
  Box,
  Button,
  ColorSwatch,
  DEFAULT_THEME,
  Group,
  Popover,
  Stack,
  Text,
  useMantineTheme,
} from "@mantine/core";
import { useState } from "react";

export interface ColorPropControlProps {
  label?: string;
  value: string | undefined;
  onChange: (value: string | undefined) => void;
  description?: string;
}

export function ColorPropControl({
  label,
  value,
  onChange,
  description,
}: ColorPropControlProps) {
  const theme = useMantineTheme();
  const [popoverOpened, setPopoverOpened] = useState(false);
  const [localColor, setLocalColor] = useState<string | null>(null);

  const colors = theme.colors ?? DEFAULT_THEME.colors;
  const primaryShade = typeof theme.primaryShade === "number" ? theme.primaryShade : 6;

  const handleApply = () => {
    onChange(localColor ?? undefined);
    setPopoverOpened(false);
  };

  const handleClear = () => {
    onChange(undefined);
    setPopoverOpened(false);
  };

  const handleOpenChange = (opened: boolean) => {
    setPopoverOpened(opened);
    if (opened) {
      setLocalColor(value ?? null);
    } else {
      setLocalColor(null);
    }
  };

  const selectedColor = localColor ?? value;
  const displayColor = selectedColor 
    ? (colors[selectedColor]?.[primaryShade] ?? selectedColor)
    : undefined;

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
                const isSelected = colorKey === selectedColor;

                return (
                  <ActionIcon
                    key={colorKey}
                    variant="transparent"
                    size="lg"
                    onClick={() => setLocalColor(colorKey)}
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
                disabled={localColor === value}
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
