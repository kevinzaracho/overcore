import { Group, Switch, Text } from "@mantine/core";
import { notifications } from "@mantine/notifications";
import { useThemeEditorContext } from "../../hooks/useThemeEditorContext";
import { InputLabelInfoGroup } from "../../components/InputLabelInfoGroup";

export function FontSmoothingControl() {
  const { themeData, updateTheme, isWorking } = useThemeEditorContext();

  const currentValue = themeData?.fontSmoothing ?? true;

  const handleChange = async (checked: boolean) => {
    try {
      updateTheme({ fontSmoothing: checked });
    } catch (error) {
      notifications.show({
        title: "Failed to update font smoothing",
        message: error instanceof Error ? error.message : "Unknown error",
        color: "red",
      });
    }
  };

  return (
    <Group justify="space-between">
      <InputLabelInfoGroup
        label="Font Smoothing"
        info={
          <Text size="sm">
            Enables anti-aliased font rendering for smoother text appearance.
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
