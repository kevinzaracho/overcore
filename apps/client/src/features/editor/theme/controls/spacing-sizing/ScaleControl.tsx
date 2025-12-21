import {
  Button,
  Group,
  Popover,
  Progress,
  Slider,
  Stack,
  Text,
} from "@mantine/core";
import { notifications } from "@mantine/notifications";
import { useState, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useThemeEditorContext } from "../../hooks/useThemeEditorContext";
import { InputLabelInfoGroup } from "../../components/InputLabelInfoGroup";

export function ScaleControl() {
  const { t } = useTranslation("editor");
  const { themeData, updateTheme, isWorking } = useThemeEditorContext();
  const [popoverOpened, setPopoverOpened] = useState(false);
  
  // Track original value for restore on cancel
  const originalValueRef = useRef<number | null>(null);
  const hasAppliedRef = useRef(false);

  const currentValue = themeData?.scale ?? 1;

  const handleApply = () => {
    hasAppliedRef.current = true;
    setPopoverOpened(false);
  };

  const handleValueChange = (value: number) => {
    try {
      updateTheme({ scale: value });
    } catch (error) {
      notifications.show({
        title: t("failedToUpdateScale"),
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
          updateTheme({ scale: originalValueRef.current });
        } catch (error) {
          // Ignore errors on restore
        }
      }
    }
    setPopoverOpened(opened);
  };

  // Convert 0.7-1.3 range to 0-100 for progress
  const progressValue = ((currentValue - 0.7) / 0.6) * 100;

  return (
    <Group justify="space-between">
      <InputLabelInfoGroup
        label={t("scale")}
        info={
          <Text size="sm">
            {t("scaleInfo")}
          </Text>
        }
      />

      <Popover
        withArrow
        width={300}
        opened={popoverOpened}
        onChange={handleOpenChange}
      >
        <Popover.Target>
          <Button
            size="xs"
            variant="default"
            onClick={() => setPopoverOpened((o) => !o)}
            disabled={isWorking}
          >
            <Progress value={progressValue} size="sm" w={60} />
          </Button>
        </Popover.Target>

        <Popover.Dropdown>
          <Stack gap="md">
            <Text size="sm" fw={500}>
              {t("scale")}: {currentValue.toFixed(1)}x
            </Text>
            <Slider
              mb="lg"
              min={0.7}
              max={1.3}
              step={0.1}
              value={currentValue}
              onChange={handleValueChange}
              disabled={isWorking}
              marks={[
                { value: 0.7, label: "0.7" },
                { value: 0.8, label: "0.8" },
                { value: 0.9, label: "0.9" },
                { value: 1, label: "1" },
                { value: 1.1, label: "1.1" },
                { value: 1.2, label: "1.2" },
                { value: 1.3, label: "1.3" },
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
