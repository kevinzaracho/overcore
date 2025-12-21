import { Button, Group, Popover, Progress, Slider, Stack, Text } from "@mantine/core";
import { notifications } from "@mantine/notifications";
import { useState, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useThemeEditorContext } from "../../hooks/useThemeEditorContext";
import { InputLabelInfoGroup } from "../../components/InputLabelInfoGroup";

export function LuminanceThresholdControl() {
  const { t } = useTranslation("editor");
  const { themeData, updateTheme, isWorking } = useThemeEditorContext();
  const [popoverOpened, setPopoverOpened] = useState(false);
  
  // Track original value for restore on cancel
  const originalValueRef = useRef<number | null>(null);
  const hasAppliedRef = useRef(false);

  const currentValue = themeData?.luminanceThreshold ?? 0.3;

  const handleApply = () => {
    hasAppliedRef.current = true;
    setPopoverOpened(false);
  };

  const handleValueChange = (value: number) => {
    try {
      updateTheme({ luminanceThreshold: value });
    } catch (error) {
      notifications.show({
        title: t("failedToUpdateLuminanceThreshold"),
        message: error instanceof Error ? error.message : t("unknownError"),
        color: "red",
      });
    }
  };

  const handleOpenChange = (opened: boolean) => {
    if (opened) {
      originalValueRef.current = currentValue;
      hasAppliedRef.current = false;
    } else {
      if (!hasAppliedRef.current && originalValueRef.current !== null) {
        try {
          updateTheme({ luminanceThreshold: originalValueRef.current });
        } catch (error) {
          // Ignore errors on restore
        }
      }
    }
    setPopoverOpened(opened);
  };

  return (
    <Group justify="space-between">
      <InputLabelInfoGroup
        label={t("luminanceThreshold")}
        info={
          <Text size="sm">
            {t("luminanceThresholdInfo")}
          </Text>
        }
      />

      <Popover withArrow width={280} opened={popoverOpened} onChange={handleOpenChange}>
        <Popover.Target>
          <Button
            size="xs"
            variant="default"
            onClick={() => setPopoverOpened((o) => !o)}
            disabled={isWorking}
          >
            <Progress
              value={currentValue * 100}
              size="md"
              w={16 * 3}
            />
          </Button>
        </Popover.Target>

        <Popover.Dropdown>
          <Stack gap="md">
            <Text size="sm" fw={500}>
              {t("luminanceThreshold")}: {currentValue.toFixed(1)}
            </Text>
            <Slider
              mb="lg"
              min={0}
              max={1}
              step={0.1}
              value={currentValue}
              onChange={handleValueChange}
              disabled={isWorking}
              marks={[
                { value: 0, label: "0" },
                { value: 0.3, label: "0.3" },
                { value: 0.5, label: "0.5" },
                { value: 0.7, label: "0.7" },
                { value: 1, label: "1" },
              ]}
            />
            <Button
              size="xs"
              onClick={handleApply}
              disabled={isWorking}
            >
              {t("apply")}
            </Button>
          </Stack>
        </Popover.Dropdown>
      </Popover>
    </Group>
  );
}
