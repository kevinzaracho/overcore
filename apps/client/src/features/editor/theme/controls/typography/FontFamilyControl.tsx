import { Button, DEFAULT_THEME, Divider, Group, Popover, Skeleton, Stack, Text } from "@mantine/core";
import { notifications } from "@mantine/notifications";
import { IconRefresh } from "@tabler/icons-react";
import { useMemo, useState } from "react";
import { useThemeEditorContext } from "../../useThemeEditorContext";
import { InputLabelInfoGroup } from "../../components/InputLabelInfoGroup";
import { FontSearch } from "../../../../fonts/font-search";
import { useFontsourceById } from "../../../../fonts/use-fontsource-by-id";

export function FontFamilyControl() {
  const { themeData, updateTheme, isWorking } = useThemeEditorContext();
  const [popoverOpened, setPopoverOpened] = useState(false);
  const [localFont, setLocalFont] = useState<string | null>(null);

  const customFont = useMemo(() => {
    if (!themeData) return undefined;

    return themeData.fontFamily !== DEFAULT_THEME.fontFamily
      ? themeData.fontFamily
      : undefined;
  }, [themeData]);

  const queryFont = useFontsourceById(customFont);

  const handleApply = async () => {
    if (localFont === null) return;
    try {
      updateTheme({ fontFamily: localFont });
    } catch (error) {
      notifications.show({
        title: "Failed to update font family",
        message: error instanceof Error ? error.message : "Unknown error",
        color: "red",
      });
    }
  };

  const handleResetToDefault = async () => {
    try {
      updateTheme({ fontFamily: DEFAULT_THEME.fontFamily });
      setLocalFont(DEFAULT_THEME.fontFamily);
    } catch (error) {
      notifications.show({
        title: "Failed to reset font family",
        message: error instanceof Error ? error.message : "Unknown error",
        color: "red",
      });
    }
  };

  const handleOpenChange = (opened: boolean) => {
    setPopoverOpened(opened);
    if (opened) {
      setLocalFont(themeData?.fontFamily ?? DEFAULT_THEME.fontFamily);
    } else {
      setLocalFont(null);
    }
  };

  const hasChanges = localFont !== null && localFont !== themeData?.fontFamily;

  return (
    <Group justify="space-between">
      <InputLabelInfoGroup
        label="Font Family"
        info={
          <Text size="sm">
            The default font family used for body text throughout the application.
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
              value={localFont ?? themeData?.fontFamily}
              onChange={setLocalFont}
            />
            <Divider />
            <Group gap="xs">
              <Button
                size="xs"
                variant="subtle"
                leftSection={<IconRefresh size="0.875rem" />}
                onClick={handleResetToDefault}
                disabled={isWorking || themeData?.fontFamily === DEFAULT_THEME.fontFamily}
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
