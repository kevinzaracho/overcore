import { Group, Switch, Text } from "@mantine/core";
import { notifications } from "@mantine/notifications";
import { useThemeEditorContext } from "../../hooks/useThemeEditorContext";
import { InputLabelInfoGroup } from "../../components/InputLabelInfoGroup";

export function RespectReducedMotionControl() {
  const { themeData, updateTheme, isWorking } = useThemeEditorContext();

  const currentValue = themeData?.respectReducedMotion ?? true;

  const handleChange = async (checked: boolean) => {
    try {
      updateTheme({ respectReducedMotion: checked });
    } catch (error) {
      notifications.show({
        title: "Failed to update reduced motion setting",
        message: error instanceof Error ? error.message : "Unknown error",
        color: "red",
      });
    }
  };

  return (
    <Group justify="space-between">
      <InputLabelInfoGroup
        label="Respect Reduced Motion"
        info={
          <Text size="sm">
            When enabled, animations will be disabled for users who have requested reduced motion in their system preferences.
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
