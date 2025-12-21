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
  Stack,
  Text,
} from "@mantine/core";
import { notifications } from "@mantine/notifications";
import {
  IconMoon,
  IconSunHigh,
} from "@tabler/icons-react";
import { useMemo, useState, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useThemeEditorContext } from "../../hooks/useThemeEditorContext";
import { InputLabelInfoGroup } from "../../components/InputLabelInfoGroup";

type MantineColorShade = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

const shades: MantineColorShade[] = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

interface LocalShadeState {
  light: MantineColorShade;
  dark: MantineColorShade;
  isLinked: boolean;
}

export function PrimaryShadeControl() {
  const { t } = useTranslation("editor");
  const { themeData, updateTheme, isWorking } = useThemeEditorContext();

  const colors = (themeData?.colors ?? DEFAULT_THEME.colors) as Record<string, string[]>;
  const primaryColor = themeData?.primaryColor ?? DEFAULT_THEME.primaryColor;

  const [popoverOpened, setPopoverOpened] = useState(false);
  
  // Track original value for restore on cancel
  const originalShadeRef = useRef<number | { light: number; dark: number } | null>(null);
  const hasAppliedRef = useRef(false);

  const isLinked = useMemo(() => {
    return typeof themeData?.primaryShade === "number";
  }, [themeData]);

  const lightShade = useMemo((): MantineColorShade => {
    if (!themeData?.primaryShade) return 6;
    return typeof themeData.primaryShade === "object"
      ? (themeData.primaryShade.light as MantineColorShade)
      : (themeData.primaryShade as MantineColorShade);
  }, [themeData]);

  const darkShade = useMemo((): MantineColorShade => {
    if (!themeData?.primaryShade) return 8;
    return typeof themeData.primaryShade === "object"
      ? (themeData.primaryShade.dark as MantineColorShade)
      : (themeData.primaryShade as MantineColorShade);
  }, [themeData]);

  const handleApply = () => {
    hasAppliedRef.current = true;
    setPopoverOpened(false);
  };

  const handleShadeChange = (shade: MantineColorShade, mode: 'light' | 'dark' | 'both') => {
    try {
      if (mode === 'both' || isLinked) {
        updateTheme({ primaryShade: shade });
      } else if (mode === 'light') {
        updateTheme({
          primaryShade: {
            light: shade,
            dark: darkShade,
          },
        });
      } else {
        updateTheme({
          primaryShade: {
            light: lightShade,
            dark: shade,
          },
        });
      }
    } catch (error) {
      notifications.show({
        title: t("failedToUpdatePrimaryShade"),
        message: error instanceof Error ? error.message : t("unknownError"),
        color: "red",
      });
    }
  };

  const handleLinkedChange = (linked: boolean) => {
    try {
      if (linked) {
        updateTheme({ primaryShade: lightShade });
      } else {
        updateTheme({
          primaryShade: {
            light: lightShade,
            dark: darkShade,
          },
        });
      }
    } catch (error) {
      notifications.show({
        title: t("failedToUpdatePrimaryShade"),
        message: error instanceof Error ? error.message : t("unknownError"),
        color: "red",
      });
    }
  };

  const handleOpenChange = (opened: boolean) => {
    if (opened) {
      // Save original value
      if (isLinked) {
        originalShadeRef.current = lightShade;
      } else {
        originalShadeRef.current = { light: lightShade, dark: darkShade };
      }
      hasAppliedRef.current = false;
    } else {
      // Restore if not applied
      if (!hasAppliedRef.current && originalShadeRef.current !== null) {
        try {
          updateTheme({ primaryShade: originalShadeRef.current as any });
        } catch (error) {
          // Ignore errors on restore
        }
      }
    }
    setPopoverOpened(opened);
  };

  // Display label for the button
  const displayLabel = isLinked 
    ? `${lightShade}` 
    : `${lightShade} / ${darkShade}`;

  return (
    <Group justify="space-between">
      <InputLabelInfoGroup
        label={t("primaryShade")}
        info={
          <Text size="sm">
            {t("primaryShadeInfoFull")}
          </Text>
        }
      />

      <Popover 
        withArrow 
        width={280} 
        opened={popoverOpened} 
        onChange={handleOpenChange}
      >
        <Popover.Target>
          <Button
            variant="default"
            size="xs"
            style={{ cursor: isWorking ? "wait" : "pointer" }}
            onClick={() => setPopoverOpened(true)}
          >
            <Group gap="xs">
              <ColorSwatch size="1rem" color={colors[primaryColor]?.[lightShade] ?? "#228be6"} />
              <Text size="xs">{displayLabel}</Text>
              {!isLinked && (
                <ColorSwatch size="1rem" color={colors[primaryColor]?.[darkShade] ?? "#228be6"} />
              )}
            </Group>
          </Button>
        </Popover.Target>

        <Popover.Dropdown>
          <Stack gap="md">
            {/* Linked/Separate toggle */}
            <SegmentedControl
              size="xs"
              fullWidth
              value={isLinked ? "linked" : "separate"}
              onChange={(v) => {
                handleLinkedChange(v === "linked");
              }}
              data={[
                { value: "linked", label: t("unified") },
                { value: "separate", label: t("lightDark") },
              ]}
              disabled={isWorking}
            />

            <Divider />

            {/* Light shade picker */}
            <Stack gap="xs">
              <Group gap="xs">
                <IconSunHigh size="1rem" />
                <Text size="sm" fw={500}>
                  {isLinked ? t("shade") : t("lightMode")}
                </Text>
              </Group>
              <Box
                display="grid"
                style={{ gridTemplateColumns: "repeat(5, 1fr)", gap: "0.5rem" }}
              >
                {shades.map((shade) => {
                  const shadeColor = colors[primaryColor]?.[shade] ?? "#228be6";
                  const isSelected = lightShade === shade;

                  return (
                    <ActionIcon
                      key={shade}
                      variant="transparent"
                      size="lg"
                      onClick={() => {
                        handleShadeChange(shade, isLinked ? 'both' : 'light');
                      }}
                      disabled={isWorking}
                      style={{
                        outline: isSelected ? `2px solid ${shadeColor}` : undefined,
                        outlineOffset: isSelected ? "2px" : undefined,
                        borderRadius: "var(--mantine-radius-sm)",
                      }}
                    >
                      <ColorSwatch size="1.25rem" color={shadeColor} />
                    </ActionIcon>
                  );
                })}
              </Box>
            </Stack>

            {/* Dark shade picker (only when unlinked) */}
            {!isLinked && (
              <>
                <Divider />
                <Stack gap="xs">
                  <Group gap="xs">
                    <IconMoon size="1rem" />
                    <Text size="sm" fw={500}>{t("darkMode")}</Text>
                  </Group>
                  <Box
                    display="grid"
                    style={{ gridTemplateColumns: "repeat(5, 1fr)", gap: "0.5rem" }}
                  >
                    {shades.map((shade) => {
                      const shadeColor = colors[primaryColor]?.[shade] ?? "#228be6";
                      const isSelected = darkShade === shade;

                      return (
                        <ActionIcon
                          key={shade}
                          variant="transparent"
                          size="lg"
                          onClick={() => {
                            handleShadeChange(shade, 'dark');
                          }}
                          disabled={isWorking}
                          style={{
                            outline: isSelected ? `2px solid ${shadeColor}` : undefined,
                            outlineOffset: isSelected ? "2px" : undefined,
                            borderRadius: "var(--mantine-radius-sm)",
                          }}
                        >
                          <ColorSwatch size="1.25rem" color={shadeColor} />
                        </ActionIcon>
                      );
                    })}
                  </Box>
                </Stack>
              </>
            )}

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
