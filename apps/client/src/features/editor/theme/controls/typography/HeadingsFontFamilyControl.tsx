import { Button, DEFAULT_THEME, Divider, Group, Popover, Skeleton, Stack, Text } from "@mantine/core";
import { notifications } from "@mantine/notifications";
import { IconRefresh } from "@tabler/icons-react";
import { useMemo, useState } from "react";
import { useThemeEditorContext } from "../../useThemeEditorContext";
import { InputLabelInfoGroup } from "../../components/InputLabelInfoGroup";
import { FontSearch } from "../../../../fonts/font-search";
import { useFontsourceById } from "../../../../fonts/use-fontsource-by-id";

export function HeadingsFontFamilyControl() {
  const { themeData, updateTheme, isWorking } = useThemeEditorContext();
  const [popoverOpened, setPopoverOpened] = useState(false);
  const [localFont, setLocalFont] = useState<string | null>(null);

  const customFont = useMemo(() => {
    if (!themeData?.headings?.fontFamily) return undefined;

    return themeData.headings.fontFamily !== DEFAULT_THEME.headings.fontFamily
      ? themeData.headings.fontFamily
      : undefined;
  }, [themeData]);

  const queryFont = useFontsourceById(customFont);

  const currentFont = themeData?.headings?.fontFamily ?? DEFAULT_THEME.headings.fontFamily ?? "";

  const handleApply = async () => {
    if (localFont === null) return;
    try {
      updateTheme({
        headings: {
          ...themeData?.headings,
          fontFamily: localFont || undefined,
        },
      });
    } catch (error) {
      notifications.show({
        title: "Failed to update headings font family",
        message: error instanceof Error ? error.message : "Unknown error",
        color: "red",
      });
    }
  };

  const handleResetToDefault = async () => {
    try {
      updateTheme({
        headings: {
          ...themeData?.headings,
          fontFamily: DEFAULT_THEME.headings.fontFamily ?? undefined,
        },
      });
      setLocalFont(DEFAULT_THEME.headings.fontFamily ?? "");
    } catch (error) {
      notifications.show({
        title: "Failed to reset headings font family",
        message: error instanceof Error ? error.message : "Unknown error",
        color: "red",
      });
    }
  };

  const handleOpenChange = (opened: boolean) => {
    setPopoverOpened(opened);
    if (opened) {
      setLocalFont(currentFont);
    } else {
      setLocalFont(null);
    }
  };

  const hasChanges = localFont !== null && localFont !== currentFont;

  return (
    <Group justify="space-between">
      <InputLabelInfoGroup
        label="Headings Font Family"
        info={
          <Text size="sm">
            The font family used for headings (h1-h6). If not set, uses the default font family.
          </Text>
        }
      />

      <Popover withArrow opened={popoverOpened} onChange={handleOpenChange}>
        <Popover.Target>
          <Button
            size="xs"
            variant="default"
            disabled={isWorking}
            onClick={() => setPopoverOpened((o) => !o)}
          >
            {!customFont ? "System" : null}

            {customFont ? (
              <>
                {queryFont.isPending ? <Skeleton>Custom...</Skeleton> : null}
                {queryFont.data ? queryFont.data.family : null}
              </>
            ) : null}
          </Button>
        </Popover.Target>

        <Popover.Dropdown>
          <Stack gap="sm">
            <FontSearch
              value={localFont ?? currentFont}
              onChange={setLocalFont}
            />
            <Divider />
            <Group gap="xs">
              <Button
                size="xs"
                variant="subtle"
                leftSection={<IconRefresh size="0.875rem" />}
                onClick={handleResetToDefault}
                disabled={isWorking || themeData?.headings?.fontFamily === DEFAULT_THEME.headings.fontFamily}
              >
                Reset to Default
              </Button>
              <Button
                size="xs"
                onClick={handleApply}
                disabled={isWorking || !hasChanges}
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
