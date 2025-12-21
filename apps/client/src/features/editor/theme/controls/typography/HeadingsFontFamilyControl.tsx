import { Button, DEFAULT_THEME, Divider, Group, Popover, Skeleton, Stack, Text } from "@mantine/core";
import { notifications } from "@mantine/notifications";
import { IconRefresh } from "@tabler/icons-react";
import { useMemo, useState, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useThemeEditorContext } from "../../hooks/useThemeEditorContext";
import { InputLabelInfoGroup } from "../../components/InputLabelInfoGroup";
import { FontSearch } from "@hooks/fonts/font-search";
import { useFontsourceById } from "@hooks/fonts/use-fontsource-by-id";

export function HeadingsFontFamilyControl() {
  const { t } = useTranslation("editor");
  const { themeData, updateTheme, isWorking } = useThemeEditorContext();
  const [popoverOpened, setPopoverOpened] = useState(false);
  
  // Track original value for restore on cancel
  const originalFontRef = useRef<string | null>(null);
  const hasAppliedRef = useRef(false);

  const customFont = useMemo(() => {
    if (!themeData?.headings?.fontFamily) return undefined;

    return themeData.headings.fontFamily !== DEFAULT_THEME.headings.fontFamily
      ? themeData.headings.fontFamily
      : undefined;
  }, [themeData]);

  const queryFont = useFontsourceById(customFont);

  const currentFont = themeData?.headings?.fontFamily ?? DEFAULT_THEME.headings.fontFamily ?? "";

  const handleApply = () => {
    hasAppliedRef.current = true;
    setPopoverOpened(false);
  };

  const handleFontSelect = (fontId: string) => {
    try {
      updateTheme({
        headings: {
          ...themeData?.headings,
          fontFamily: fontId || undefined,
        },
      });  // Apply immediately for preview
    } catch (error) {
      notifications.show({
        title: t("failedToUpdateHeadingsFontFamily"),
        message: error instanceof Error ? error.message : t("unknownError"),
        color: "red",
      });
    }
  };

  const handleResetToDefault = () => {
    try {
      updateTheme({
        headings: {
          ...themeData?.headings,
          fontFamily: DEFAULT_THEME.headings.fontFamily ?? undefined,
        },
      });
    } catch (error) {
      notifications.show({
        title: t("failedToResetHeadingsFontFamily"),
        message: error instanceof Error ? error.message : t("unknownError"),
        color: "red",
      });
    }
  };

  const handleOpenChange = (opened: boolean) => {
    if (opened) {
      originalFontRef.current = currentFont;
      hasAppliedRef.current = false;
    } else {
      if (!hasAppliedRef.current && originalFontRef.current !== null) {
        try {
          updateTheme({
            headings: {
              ...themeData?.headings,
              fontFamily: originalFontRef.current || undefined,
            },
          });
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
        label={t("headingsFontFamily")}
        info={
          <Text size="sm">
            {t("headingsFontFamilyInfoFull")}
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
            {!customFont ? t("system") : null}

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
              value={themeData?.headings?.fontFamily}
              onChange={handleFontSelect}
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
                {t("resetToDefault")}
              </Button>
              <Button
                size="xs"
                onClick={handleApply}
                disabled={isWorking}
                style={{ marginLeft: "auto" }}
              >
                {t("apply")}
              </Button>
            </Group>
          </Stack>
        </Popover.Dropdown>
      </Popover>
    </Group>
  );
}
