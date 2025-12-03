import {
  Box,
  Button,
  DEFAULT_THEME,
  Group,
  Modal,
  Stack,
  Text,
  Textarea,
} from "@mantine/core";
import { notifications } from "@mantine/notifications";

import { useState } from "react";
import { useThemeEditorContext } from "../../hooks/useThemeEditorContext";
import { InputLabelInfoGroup } from "../../components/InputLabelInfoGroup";

const SHADOW_KEYS = ["xs", "sm", "md", "lg", "xl"] as const;
type ShadowKey = (typeof SHADOW_KEYS)[number];

type ShadowsState = Record<ShadowKey, string>;

export function ShadowsControl() {
  const { themeData, updateTheme, isWorking } = useThemeEditorContext();
  const [modalOpened, setModalOpened] = useState(false);
  const [localShadows, setLocalShadows] = useState<ShadowsState | null>(null);

  const shadows = themeData?.shadows ?? DEFAULT_THEME.shadows;

  const handleOpenModal = () => {
    setLocalShadows({
      xs: shadows.xs,
      sm: shadows.sm,
      md: shadows.md,
      lg: shadows.lg,
      xl: shadows.xl,
    });
    setModalOpened(true);
  };

  const handleLocalChange = (key: ShadowKey, value: string) => {
    setLocalShadows((prev) => prev ? { ...prev, [key]: value } : null);
  };

  const handleApply = async () => {
    if (!localShadows) return;
    try {
      updateTheme({ shadows: localShadows });
    } catch (error) {
      notifications.show({
        title: "Failed to update shadows",
        message: error instanceof Error ? error.message : "Unknown error",
        color: "red",
      });
    }
  };

  const handleCancel = () => {
    setModalOpened(false);
    setLocalShadows(null);
  };

  const hasChanges = localShadows && SHADOW_KEYS.some(
    (key) => localShadows[key] !== shadows[key]
  );

  const displayShadows = localShadows ?? shadows;

  return (
    <>
      <Group justify="space-between">
        <InputLabelInfoGroup
          label="Shadows"
          info={
            <Text size="sm">
              Box shadow values used for elevation effects throughout the theme.
            </Text>
          }
        />

        <Button
          size="xs"
          variant="default"
          onClick={handleOpenModal}
          disabled={isWorking}
        >
          Configure
        </Button>
      </Group>

      <Modal
        opened={modalOpened}
        onClose={handleCancel}
        title="Box Shadows"
        size="lg"
      >
        <Stack gap="md">
          {SHADOW_KEYS.map((key) => (
            <Box key={key}>
              <Group justify="space-between" mb="xs">
                <Text fw={500} tt="uppercase">
                  {key}
                </Text>
                <Box
                  style={{
                    width: 40,
                    height: 40,
                    backgroundColor: "var(--mantine-color-body)",
                    borderRadius: "var(--mantine-radius-sm)",
                    boxShadow: displayShadows[key],
                  }}
                />
              </Group>
              <Textarea
                size="xs"
                value={displayShadows[key]}
                onChange={(e) => handleLocalChange(key, e.target.value)}
                disabled={isWorking}
                minRows={2}
                styles={{
                  input: {
                    fontFamily: "monospace",
                    fontSize: "0.75rem",
                  },
                }}
              />
            </Box>
          ))}

          <Group justify="flex-end" mt="md">
            <Button variant="default" onClick={handleCancel}>
              Cancel
            </Button>
            <Button onClick={handleApply} disabled={isWorking || !hasChanges}>
              Save Changes
            </Button>
          </Group>
        </Stack>
      </Modal>
    </>
  );
}
