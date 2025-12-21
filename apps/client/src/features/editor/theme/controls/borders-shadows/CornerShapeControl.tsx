import {
  Box,
  Button,
  Group,
  Popover,
  Stack,
  Text,
  Slider,
  Switch,
} from "@mantine/core";
import { notifications } from "@mantine/notifications";
import { useTranslation } from "react-i18next";

import { useState, useMemo } from "react";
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

// Preview styles for each shape
const getPreviewStyle = (shape: string): React.CSSProperties => {
  return {
    width: "2rem",
    height: "2rem",
    backgroundColor: "var(--mantine-primary-color-filled)",
    borderRadius: "8px",
    cornerShape: shape,
  } as React.CSSProperties;
};

export function CornerShapeControl() {
  const { t } = useTranslation("editor");
  const { themeData, updateTheme, isWorking } = useThemeEditorContext();

  // Get current value from theme's custom field
  const currentValue = (themeData as Record<string, unknown>)?.cornerShape as string | undefined ?? "round";

  const [popoverOpened, setPopoverOpened] = useState(false);
  const [localState, setLocalState] = useState<CornerShapeState>({
    preset: "round",
    customValue: 1,
  });

  // Parse current value to determine state
  const parsedCurrent = useMemo(() => {
    if (!currentValue || currentValue === "round") {
      return { preset: "round" as const, customValue: 1 };
    }
    
    // Check if it's a known preset
    const preset = CORNER_SHAPE_PRESETS.find(p => p.value === currentValue);
    if (preset) {
      return { preset: preset.value, customValue: presetToSuperellipse[preset.value] };
    }
    
    // Check if it's a superellipse value
    const superMatch = currentValue.match(/^superellipse\(([-\d.]+)\)$/);
    if (superMatch) {
      const value = parseFloat(superMatch[1]);
      return { preset: "custom" as const, customValue: value };
    }
    
    return { preset: "round" as const, customValue: 1 };
  }, [currentValue]);

  const handleOpenChange = (opened: boolean) => {
    setPopoverOpened(opened);
    if (opened) {
      setLocalState(parsedCurrent);
    }
  };

  const handlePresetChange = (value: string) => {
    if (value === "custom") {
      setLocalState({ preset: "custom", customValue: localState.customValue });
    } else {
      const preset = value as CornerShapePreset;
      setLocalState({ 
        preset, 
        customValue: presetToSuperellipse[preset] ?? 1 
      });
    }
  };

  const handleSliderChange = (value: number) => {
    setLocalState({ preset: "custom", customValue: value });
  };

  const getOutputValue = (): string => {
    if (localState.preset === "custom") {
      return `superellipse(${localState.customValue})`;
    }
    return localState.preset;
  };

  const handleApply = async () => {
    try {
      const value = getOutputValue();
      // Update theme with custom cornerShape property
      updateTheme((prev) => ({
        ...prev,
        cornerShape: value,
      } as typeof prev));
      setPopoverOpened(false);
    } catch (error) {
      notifications.show({
        title: t("themeUpdateFailed"),
        message: error instanceof Error ? error.message : t("unknownError"),
        color: "red",
      });
    }
  };

  const hasChanges = getOutputValue() !== currentValue;

  const displayLabel = useMemo(() => {
    if (parsedCurrent.preset === "custom") {
      return `superellipse(${parsedCurrent.customValue})`;
    }
    return parsedCurrent.preset.charAt(0).toUpperCase() + parsedCurrent.preset.slice(1);
  }, [parsedCurrent]);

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

      <Popover withArrow opened={popoverOpened} onChange={handleOpenChange} width={320}>
        <Popover.Target>
          <Button
            variant="default"
            size="xs"
            style={{ cursor: isWorking ? "wait" : "pointer" }}
            onClick={() => setPopoverOpened((o) => !o)}
          >
            <Group gap="xs">
              <Box style={getPreviewStyle(currentValue)} />
              <Text size="xs">{displayLabel}</Text>
            </Group>
          </Button>
        </Popover.Target>

        <Popover.Dropdown>
          <Stack gap="md">
            <Text size="sm" fw={500}>{t("selectCornerShape")}</Text>
            
            {/* Preset buttons */}
            <Stack gap="xs">
              {CORNER_SHAPE_PRESETS.map((preset) => (
                <Button
                  key={preset.value}
                  variant={localState.preset === preset.value ? "filled" : "light"}
                  size="xs"
                  onClick={() => handlePresetChange(preset.value)}
                  disabled={isWorking}
                  leftSection={
                    <Box style={getPreviewStyle(preset.value)} w="1.2rem" h="1.2rem" />
                  }
                  justify="flex-start"
                  fullWidth
                >
                  <Stack gap={0} align="flex-start">
                    <Text size="xs" fw={500}>{preset.labelKey}</Text>
                    <Text size="xs" c="dimmed">{t(preset.descKey)}</Text>
                  </Stack>
                </Button>
              ))}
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
                  <Box 
                    mx="auto"
                    style={getPreviewStyle(`superellipse(${localState.customValue})`)} 
                    w="3rem" 
                    h="3rem" 
                  />
                </Stack>
              )}
            </Box>

            <Button
              size="xs"
              onClick={handleApply}
              disabled={isWorking || !hasChanges}
            >
              {t("saveChanges")}
            </Button>
          </Stack>
        </Popover.Dropdown>
      </Popover>
    </Group>
  );
}
