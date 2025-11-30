import { Button, DEFAULT_THEME, Divider, Group, Popover, Skeleton, Stack, Text } from "@mantine/core";
import { notifications } from "@mantine/notifications";
import { IconRefresh } from "@tabler/icons-react";
import { useMemo, useState } from "react";
import { useThemeEditorContext } from "../../useThemeEditorContext";
import { InputLabelInfoGroup } from "../../components/InputLabelInfoGroup";
import { FontSearch } from "../../../../fonts/font-search";
import { useFontsourceById } from "../../../../fonts/use-fontsource-by-id";

export function FontFamilyMonospaceControl() {
  const { themeData, updateTheme, isWorking } = useThemeEditorContext();
  const [popoverOpened, setPopoverOpened] = useState(false);
  const [localFont, setLocalFont] = useState<string | null>(null);

  const customFont = useMemo(() => {
    if (!themeData) return undefined;

    return themeData.fontFamilyMonospace !== DEFAULT_THEME.fontFamilyMonospace
      ? themeData.fontFamilyMonospace
      : undefined;
  }, [themeData]);

  const queryFont = useFontsourceById(customFont);

  const currentFont = themeData?.fontFamilyMonospace ?? DEFAULT_THEME.fontFamilyMonospace;

  const handleApply = async () => {
    if (localFont === null) return;
    try {
      updateTheme({ fontFamilyMonospace: localFont });
    } catch (error) {
      notifications.show({
        title: "Failed to update monospace font family",
        message: error instanceof Error ? error.message : "Unknown error",
        color: "red",
      });
    }
  };

  const handleResetToDefault = async () => {
    try {
      updateTheme({ fontFamilyMonospace: DEFAULT_THEME.fontFamilyMonospace });
      setLocalFont(DEFAULT_THEME.fontFamilyMonospace);
    } catch (error) {
      notifications.show({
        title: "Failed to reset monospace font family",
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
        label="Monospace"
        info={
          <Text size="sm">
            The monospace font family used for code blocks and technical content.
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
                disabled={isWorking || themeData?.fontFamilyMonospace === DEFAULT_THEME.fontFamilyMonospace}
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
