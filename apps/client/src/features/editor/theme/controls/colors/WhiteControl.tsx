import { ActionIcon, ColorSwatch, Group, Popover, Text } from "@mantine/core";
import { notifications } from "@mantine/notifications";
import { DEFAULT_THEME } from "@mantine/core";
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
  const { themeData, updateTheme, isWorking } = useThemeEditorContext();

  const currentValue = themeData?.white ?? DEFAULT_THEME.white;

  async function handleChange(value: string) {
    try {
      const compressedValue = compressHex(value);
      updateTheme({ white: compressedValue });
    } catch (error) {
      notifications.show({
        title: "Failed to update white color",
        message: error instanceof Error ? error.message : "Unknown error",
        color: "red",
      });
    }
  }

  return (
    <Group justify="space-between">
      <InputLabelInfoGroup
        label="White"
        info={<Text size="sm">The base white color used throughout the theme.</Text>}
      />

      <Popover withArrow>
        <Popover.Target>
          <ActionIcon
            variant="transparent"
            size="lg"
            disabled={isWorking}
            aria-label="Select white color"
          >
            <ColorSwatch
              size="1.5rem"
              color={currentValue}
            />
          </ActionIcon>
        </Popover.Target>

        <Popover.Dropdown>
          <DropdownInputColor
            color={currentValue}
            onChange={handleChange}
            defaultColor={DEFAULT_THEME.white}
          />
        </Popover.Dropdown>
      </Popover>
    </Group>
  );
}
