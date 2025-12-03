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
import { useMemo, useState } from "react";
import { useThemeEditorContext } from "../../hooks/useThemeEditorContext";
import { InputLabelInfoGroup } from "../../components/InputLabelInfoGroup";

export function PrimaryColorControl() {
  const { themeData, updateTheme, isWorking } = useThemeEditorContext();
  const scheme = useComputedColorScheme();
  const [popoverOpened, setPopoverOpened] = useState(false);
  const [localColor, setLocalColor] = useState<string | null>(null);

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

  const handleApply = async () => {
    if (!localColor) return;
    try {
      updateTheme({ primaryColor: localColor });
    } catch (error) {
      notifications.show({
        title: "Failed to update primary color",
        message: error instanceof Error ? error.message : "Unknown error",
        color: "red",
      });
    }
  };

  const handleOpenChange = (opened: boolean) => {
    setPopoverOpened(opened);
    if (opened) {
      setLocalColor(primaryColor);
    } else {
      setLocalColor(null);
    }
  };

  if (typeof primaryShade !== "number") {
    return null;
  }

  const selectedColor = localColor ?? primaryColor;

  return (
    <Group justify="space-between">
      <InputLabelInfoGroup
        label="Primary Color"
        info={
          <Text size="sm">
            The primary color used for buttons, links, and other interactive elements.
          </Text>
        }
      />

      <Popover withArrow opened={popoverOpened} onChange={handleOpenChange}>
        <Popover.Target>
          <ActionIcon
            variant="transparent"
            size="lg"
            disabled={isWorking}
            aria-label="Select primary color"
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
                const isSelected = colorKey === selectedColor;

                return (
                  <ActionIcon
                    key={colorKey}
                    variant="transparent"
                    size="lg"
                    onClick={() => setLocalColor(colorKey)}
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
              disabled={isWorking || !localColor || localColor === primaryColor}
            >
              Apply
            </Button>
          </Stack>
        </Popover.Dropdown>
      </Popover>
    </Group>
  );
}
