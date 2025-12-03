import { Group, Switch, Text } from "@mantine/core";
import { notifications } from "@mantine/notifications";
import { useThemeEditorContext } from "../../hooks/useThemeEditorContext";
import { InputLabelInfoGroup } from "../../components/InputLabelInfoGroup";

export function AutoContrastControl() {
  const { themeData, updateTheme, isWorking } = useThemeEditorContext();

  const currentValue = themeData?.autoContrast ?? false;

  const handleChange = async (checked: boolean) => {
    try {
      updateTheme({ autoContrast: checked });
    } catch (error) {
      notifications.show({
        title: "Failed to update auto contrast",
        message: error instanceof Error ? error.message : "Unknown error",
        color: "red",
      });
    }
  };

  return (
    <Group justify="space-between">
      <InputLabelInfoGroup
        label="Auto Contrast"
        info={
          <Text size="sm">
            Automatically adjusts text color for better readability based on background color.
          </Text>
        }
      />

      <Switch
        checked={currentValue}
        onChange={(event) => handleChange(event.currentTarget.checked)}
        disabled={isWorking}
      />
    </Group>
  );
}
