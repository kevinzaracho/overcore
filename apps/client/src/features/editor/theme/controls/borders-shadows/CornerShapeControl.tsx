import {
  Box,
  Button,
  Group,
  Paper,
  Popover,
  Stack,
  Text,
  Slider,
  Switch,
} from "@mantine/core";
import { notifications } from "@mantine/notifications";
import { useTranslation } from "react-i18next";

import { useState, useMemo, useEffect, useRef } from "react";
import { useThemeEditorContext } from "../../hooks/useThemeEditorContext";
import { InputLabelInfoGroup } from "../../components/InputLabelInfoGroup";

// Corner shape keyword values
const CORNER_SHAPE_PRESETS = [
  { value: "round", labelKey: "Round", descKey: "cornerShapeRound" },
  { value: "squircle", labelKey: "Squircle", descKey: "cornerShapeSquircle" },
  { value: "bevel", labelKey: "Bevel", descKey: "cornerShapeBevel" },
  { value: "scoop", labelKey: "Scoop", descKey: "cornerShapeScoop" },
  { value: "notch", labelKey: "Notch", descKey: "cornerShapeNotch" },
] as const;

type CornerShapePreset = typeof CORNER_SHAPE_PRESETS[number]["value"];

interface CornerShapeState {
  preset: CornerShapePreset | "custom";
  customValue: number; // superellipse parameter
}

// Map preset to superellipse value for reference
const presetToSuperellipse: Record<CornerShapePreset, number> = {
  round: 1,
  squircle: 2,
  bevel: 0,
  scoop: -1,
  notch: -Infinity,
};

// Parse a corner shape value string into state
function parseCornerShapeValue(value: string | undefined): CornerShapeState {
  if (!value || value === "round") {
    return { preset: "round", customValue: 1 };
  }
  
  // Check if it's a known preset
  const preset = CORNER_SHAPE_PRESETS.find(p => p.value === value);
  if (preset) {
    return { preset: preset.value, customValue: presetToSuperellipse[preset.value] };
  }
  
  // Check if it's a superellipse value
  const superMatch = value.match(/^superellipse\(([-\d.]+)\)$/);
  if (superMatch) {
    const numValue = parseFloat(superMatch[1]);
    return { preset: "custom", customValue: numValue };
  }
  
  return { preset: "round", customValue: 1 };
}

export function CornerShapeControl() {
  const { t } = useTranslation("editor");
  const { themeData, updateTheme, isWorking } = useThemeEditorContext();

  // Get current value from theme's custom field
  const currentValue = (themeData as Record<string, unknown>)?.cornerShape as string | undefined ?? "round";

  const [popoverOpened, setPopoverOpened] = useState(false);
  
  // Track original value for restore on cancel
  const originalValueRef = useRef<string | null>(null);
  const hasAppliedRef = useRef(false);
  
  // Initialize local state from current value
  const [localState, setLocalState] = useState<CornerShapeState>(() => 
    parseCornerShapeValue(currentValue)
  );

  // Sync local state when currentValue changes (e.g., after page load)
  useEffect(() => {
    if (!popoverOpened) {
      setLocalState(parseCornerShapeValue(currentValue));
    }
  }, [currentValue, popoverOpened]);

  const handleApply = () => {
    hasAppliedRef.current = true;
    setPopoverOpened(false);
  };

  const handleOpenChange = (opened: boolean) => {
    if (opened) {
      // Save original value when opening
      originalValueRef.current = currentValue;
      hasAppliedRef.current = false;
      // Sync state when opening
      setLocalState(parseCornerShapeValue(currentValue));
    } else {
      // Restore if not applied
      if (!hasAppliedRef.current && originalValueRef.current !== null) {
        try {
          updateTheme((prev) => ({
            ...prev,
            cornerShape: originalValueRef.current,
          } as typeof prev));
        } catch (error) {
          // Ignore errors on restore
        }
      }
    }
    setPopoverOpened(opened);
  };

  const handlePresetChange = (value: string) => {
    let newState: CornerShapeState;
    if (value === "custom") {
      newState = { preset: "custom", customValue: localState.customValue };
    } else {
      const preset = value as CornerShapePreset;
      newState = { 
        preset, 
        customValue: presetToSuperellipse[preset] ?? 1 
      };
    }
    setLocalState(newState);
    
    // Apply immediately for preview
    try {
      const outputValue = newState.preset === "custom" 
        ? `superellipse(${newState.customValue})` 
        : newState.preset;
      updateTheme((prev) => ({
        ...prev,
        cornerShape: outputValue,
      } as typeof prev));
    } catch (error) {
      notifications.show({
        title: t("themeUpdateFailed"),
        message: error instanceof Error ? error.message : t("unknownError"),
        color: "red",
      });
    }
  };

  const handleSliderChange = (value: number) => {
    setLocalState({ preset: "custom", customValue: value });
    
    // Apply immediately for preview
    try {
      updateTheme((prev) => ({
        ...prev,
        cornerShape: `superellipse(${value})`,
      } as typeof prev));
    } catch (error) {
      notifications.show({
        title: t("themeUpdateFailed"),
        message: error instanceof Error ? error.message : t("unknownError"),
        color: "red",
      });
    }
  };

  const displayLabel = useMemo(() => {
    const parsed = parseCornerShapeValue(currentValue);
    if (parsed.preset === "custom") {
      return `superellipse(${parsed.customValue})`;
    }
    return parsed.preset.charAt(0).toUpperCase() + parsed.preset.slice(1);
  }, [currentValue]);

  return (
    <Group justify="space-between">
      <InputLabelInfoGroup
        label={t("cornerShape")}
        info={
          <Stack gap="xs">
            <Text size="sm">
              {t("cornerShapeInfo")}
            </Text>
            <Text size="sm" c="dimmed">
              <strong>{t("options")}:</strong>
            </Text>
            <Text size="xs" c="dimmed">
              • <strong>Round</strong>: {t("cornerShapeRound")}
            </Text>
            <Text size="xs" c="dimmed">
              • <strong>Squircle</strong>: {t("cornerShapeSquircle")}
            </Text>
            <Text size="xs" c="dimmed">
              • <strong>Bevel</strong>: {t("cornerShapeBevel")}
            </Text>
            <Text size="xs" c="dimmed">
              • <strong>Scoop</strong>: {t("cornerShapeScoop")}
            </Text>
            <Text size="xs" c="dimmed">
              • <strong>Notch</strong>: {t("cornerShapeNotch")}
            </Text>
            <Text size="xs" c="yellow.6" mt="xs">
              ⚠️ {t("cornerShapeExperimental")}
            </Text>
          </Stack>
        }
      />

      <Popover withArrow opened={popoverOpened} onChange={handleOpenChange} width={280}>
        <Popover.Target>
          <Button
            variant="default"
            size="xs"
            style={{ cursor: isWorking ? "wait" : "pointer" }}
            onClick={() => setPopoverOpened((o) => !o)}
          >
            <Text size="xs">{displayLabel}</Text>
          </Button>
        </Popover.Target>

        <Popover.Dropdown>
          <Stack gap="sm">
            {/* Preset options as Paper cards */}
            <Stack gap="xs">
              {CORNER_SHAPE_PRESETS.map((preset) => {
                const isSelected = localState.preset === preset.value;
                return (
                  <Paper
                    key={preset.value}
                    p="xs"
                    radius="sm"
                    withBorder
                    onClick={() => !isWorking && handlePresetChange(preset.value)}
                    style={{
                      cursor: isWorking ? "wait" : "pointer",
                      borderColor: isSelected ? "var(--mantine-primary-color-filled)" : undefined,
                      transition: "border-color 150ms ease",
                    }}
                  >
                    <Text size="xs" fw={500}>{preset.labelKey}</Text>
                    <Text size="xs" c="dimmed">{t(preset.descKey)}</Text>
                  </Paper>
                );
              })}
            </Stack>

            {/* Custom superellipse slider */}
            <Box>
              <Group justify="space-between" mb="xs">
                <Text size="xs" fw={500}>{t("customSuperellipse")}</Text>
                <Switch
                  size="xs"
                  checked={localState.preset === "custom"}
                  onChange={(e) => {
                    if (e.currentTarget.checked) {
                      setLocalState({ preset: "custom", customValue: localState.customValue });
                    } else {
                      setLocalState({ preset: "round", customValue: 1 });
                    }
                  }}
                />
              </Group>
              
              {localState.preset === "custom" && (
                <Stack gap="xs">
                  <Slider
                    value={localState.customValue}
                    onChange={handleSliderChange}
                    min={-5}
                    max={5}
                    step={0.1}
                    marks={[
                      { value: -5, label: "-5" },
                      { value: 0, label: "0" },
                      { value: 5, label: "5" },
                    ]}
                    disabled={isWorking}
                  />
                  <Group justify="center">
                    <Text size="xs" c="dimmed">
                      superellipse({localState.customValue.toFixed(1)})
                    </Text>
                  </Group>
                </Stack>
              )}
            </Box>

            <Button
              size="xs"
              onClick={handleApply}
              disabled={isWorking}
            >
              {t("saveChanges")}
            </Button>
          </Stack>
        </Popover.Dropdown>
      </Popover>
    </Group>
  );
}
