import { ActionIcon, Button, ColorSwatch, Group, Popover, Stack, Text } from "@mantine/core";
import { notifications } from "@mantine/notifications";
import { DEFAULT_THEME } from "@mantine/core";
import { useTranslation } from "react-i18next";
import { useState, useRef } from "react";
import { useThemeEditorContext } from "../../hooks/useThemeEditorContext";
import { InputLabelInfoGroup } from "../../components/InputLabelInfoGroup";
import { DropdownInputColor } from "../../components/DropdownInputColor";

/**
 * Compresses a HEX/HEXA color to its shortest form.
 */
function compressHex(input: string): string {
  const hex = input.trim().toLowerCase();
  if (!hex.startsWith("#")) return input;
  const raw = hex.slice(1);
  if (![3, 4, 6, 8].includes(raw.length)) return hex;

  const toPairs = (str: string) =>
    str.length % 2 === 0 ? str.match(/../g)! : str.split("");

  const pairs = toPairs(raw);

  switch (raw.length) {
    case 3:
      return hex;
    case 4: {
      const [r, g, b, a] = pairs;
      if (a === "f") return `#${r}${g}${b}`;
      return hex;
    }
    case 6: {
      const short = pairs.every((p) => p[0] === p[1]);
      return short ? `#${pairs.map((p) => p[0]).join("")}` : hex;
    }
    case 8: {
      const [r, g, b, a] = pairs;
      if (a === "ff") return compressHex(`#${r}${g}${b}`);
      const short = pairs.every((p) => p[0] === p[1]);
      return short ? `#${pairs.map((p) => p[0]).join("")}` : hex;
    }
    default:
      return hex;
  }
}

export function WhiteControl() {
  const { t } = useTranslation("editor");
  const { themeData, updateTheme, isWorking } = useThemeEditorContext();

  const currentValue = themeData?.white ?? DEFAULT_THEME.white;

  const [popoverOpened, setPopoverOpened] = useState(false);
  
  // Track original value for restore on cancel
  const originalValueRef = useRef<string | null>(null);
  const hasAppliedRef = useRef(false);

  const handleApply = () => {
    hasAppliedRef.current = true;
    setPopoverOpened(false);
  };

  function handleChange(value: string) {
    try {
      const compressedValue = compressHex(value);
      updateTheme({ white: compressedValue });
    } catch (error) {
      notifications.show({
        title: t("failedToUpdateWhiteColor"),
        message: error instanceof Error ? error.message : t("unknownError"),
        color: "red",
      });
    }
  }

  const handleOpenChange = (opened: boolean) => {
    if (opened) {
      originalValueRef.current = currentValue;
      hasAppliedRef.current = false;
    } else {
      if (!hasAppliedRef.current && originalValueRef.current !== null) {
        try {
          updateTheme({ white: originalValueRef.current });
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
        label={t("white")}
        info={<Text size="sm">{t("whiteInfo")}</Text>}
      />

      <Popover withArrow opened={popoverOpened} onChange={handleOpenChange}>
        <Popover.Target>
          <ActionIcon
            variant="transparent"
            size="lg"
            disabled={isWorking}
            aria-label={t("selectWhiteColor")}
            onClick={() => setPopoverOpened(true)}
          >
            <ColorSwatch
              size="1.5rem"
              color={currentValue}
            />
          </ActionIcon>
        </Popover.Target>

        <Popover.Dropdown>
          <Stack gap="sm">
            <DropdownInputColor
              color={currentValue}
              onChange={handleChange}
              defaultColor={DEFAULT_THEME.white}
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
