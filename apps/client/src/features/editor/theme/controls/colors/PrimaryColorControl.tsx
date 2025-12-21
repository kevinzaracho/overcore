import {
  ActionIcon,
  Box,
  Button,
  ColorSwatch,
  DEFAULT_THEME,
  Group,
  MantineColorShade,
  Popover,
  Stack,
  Text,
  useComputedColorScheme,
} from "@mantine/core";
import { notifications } from "@mantine/notifications";
import { useMemo, useState, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useThemeEditorContext } from "../../hooks/useThemeEditorContext";
import { InputLabelInfoGroup } from "../../components/InputLabelInfoGroup";

export function PrimaryColorControl() {
  const { t } = useTranslation("editor");
  const { themeData, updateTheme, isWorking } = useThemeEditorContext();
  const scheme = useComputedColorScheme();
  const [popoverOpened, setPopoverOpened] = useState(false);
  
  // Track original value for restore on cancel
  const originalColorRef = useRef<string | null>(null);
  const hasAppliedRef = useRef(false);

  const primaryShade = useMemo(() => {
    if (!themeData) return 5;

    return typeof themeData.primaryShade === "object"
      ? themeData.primaryShade[scheme]
      : (themeData.primaryShade as MantineColorShade) ?? 5;
  }, [scheme, themeData]);

  const colors = useMemo(() => {
    return (themeData?.colors ?? DEFAULT_THEME.colors) as Record<string, string[]>;
  }, [themeData]);

  const primaryColor = themeData?.primaryColor ?? DEFAULT_THEME.primaryColor;

  const handleApply = () => {
    hasAppliedRef.current = true;
    setPopoverOpened(false);
  };
  
  const handleColorSelect = (colorKey: string) => {
    try {
      updateTheme({ primaryColor: colorKey });  // Apply immediately for preview
    } catch (error) {
      notifications.show({
        title: t("failedToUpdatePrimaryColor"),
        message: error instanceof Error ? error.message : t("unknownError"),
        color: "red",
      });
    }
  };

  const handleOpenChange = (opened: boolean) => {
    if (opened) {
      // Save original value when opening
      originalColorRef.current = primaryColor;
      hasAppliedRef.current = false;
    } else {
      // Restore if not applied
      if (!hasAppliedRef.current && originalColorRef.current) {
        try {
          updateTheme({ primaryColor: originalColorRef.current });
        } catch (error) {
          // Ignore errors on restore
        }
      }
    }
    setPopoverOpened(opened);
  };

  if (typeof primaryShade !== "number") {
    return null;
  }

  return (
    <Group justify="space-between">
      <InputLabelInfoGroup
        label={t("primaryColor")}
        info={
          <Text size="sm">
            {t("primaryColorInfo")}
          </Text>
        }
      />

      <Popover withArrow opened={popoverOpened} onChange={handleOpenChange}>
        <Popover.Target>
          <ActionIcon
            variant="transparent"
            size="lg"
            disabled={isWorking}
            aria-label={t("selectPrimaryColor")}
            onClick={() => setPopoverOpened((o) => !o)}
          >
            <ColorSwatch
              color={colors[primaryColor]?.[primaryShade] ?? "#228be6"}
              size="1.5rem"
            />
          </ActionIcon>
        </Popover.Target>

        <Popover.Dropdown>
          <Stack>
            <Box
              display="grid"
              style={{
                gridTemplateColumns: "repeat(4, 1fr)",
                gap: "0.5rem",
              }}
            >
              {Object.keys(colors).map((colorKey) => {
                const colorValue = colors[colorKey]?.[primaryShade];
                if (!colorValue) return null;
                const isSelected = colorKey === primaryColor;

                return (
                  <ActionIcon
                    key={colorKey}
                    variant="transparent"
                    size="lg"
                    onClick={() => handleColorSelect(colorKey)}
                    disabled={isWorking}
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
