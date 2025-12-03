import {
  Box,
  Button,
  Group,
  Modal,
  NumberInput,
  Stack,
  Text,
  TextInput,
} from "@mantine/core";
import { notifications } from "@mantine/notifications";

import { useCallback, useEffect, useState } from "react";
import { InputLabelInfoGroup } from "../../components/InputLabelInfoGroup";
import { useThemeEditorContext } from "../../hooks/useThemeEditorContext";

type HeadingKey = "h1" | "h2" | "h3" | "h4" | "h5" | "h6";

interface HeadingSize {
  fontSize?: string | number;
  lineHeight?: string | number;
  fontWeight?: string | number;
}

type HeadingSizes = Partial<Record<HeadingKey, HeadingSize>>;

const HEADING_KEYS: HeadingKey[] = ["h1", "h2", "h3", "h4", "h5", "h6"];

export function HeadingSizesControl() {
  const { themeData, isWorking, mutationUpdateTheme } = useThemeEditorContext();
  const [modalOpened, setModalOpened] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Local state for editing
  const [localSizes, setLocalSizes] = useState<HeadingSizes>({});

  // Reset local state when modal opens
  useEffect(() => {
    if (modalOpened) {
      setLocalSizes(themeData?.headings?.sizes ?? {});
    }
  }, [modalOpened, themeData?.headings?.sizes]);

  const handleLocalChange = useCallback(
    (
      heading: HeadingKey,
      property: keyof HeadingSize,
      value: string | number
    ) => {
      setLocalSizes((prev) => ({
        ...prev,
        [heading]: {
          ...prev[heading],
          [property]: value,
        },
      }));
    },
    []
  );

  const handleSave = useCallback(async () => {
    setIsSaving(true);
    try {
      await mutationUpdateTheme.mutateAsync({
        json: {
          ...themeData,
          headings: {
            ...themeData?.headings,
            sizes: localSizes,
          },
        },
      });

      notifications.show({
        title: "Heading sizes updated",
        message: "Your heading sizes have been saved successfully.",
        color: "green",
      });

      setModalOpened(false);
    } catch (error) {
      notifications.show({
        title: "Failed to update heading sizes",
        message: error instanceof Error ? error.message : "Unknown error",
        color: "red",
      });
    } finally {
      setIsSaving(false);
    }
  }, [localSizes, themeData, mutationUpdateTheme]);

  const handleCancel = useCallback(() => {
    setLocalSizes(themeData?.headings?.sizes ?? {});
    setModalOpened(false);
  }, [themeData?.headings?.sizes]);

  return (
    <>
      <Group justify="space-between">
        <InputLabelInfoGroup
          label="Heading Sizes"
          info={
            <Text size="sm">
              Configure font sizes, line heights, and weights for each heading
              level (h1-h6).
            </Text>
          }
        />

        <Button
          size="xs"
          variant="default"
          onClick={() => setModalOpened(true)}
          disabled={isWorking}
        >
          Configure
        </Button>
      </Group>

      <Modal
        opened={modalOpened}
        onClose={handleCancel}
        closeOnClickOutside={!isSaving}
        closeOnEscape={!isSaving}
        withCloseButton={!isSaving}
        title="Heading Sizes"
        size="lg"
      >
        <Stack gap="md">
          {HEADING_KEYS.map((heading) => (
            <Box key={heading}>
              <Text fw={500} mb="xs" tt="uppercase">
                {heading}
              </Text>
              <Group grow>
                <TextInput
                  label="Font Size"
                  size="xs"
                  placeholder="e.g., 2rem, 32px"
                  value={String(localSizes[heading]?.fontSize ?? "")}
                  onChange={(e) =>
                    handleLocalChange(heading, "fontSize", e.target.value)
                  }
                  disabled={isSaving}
                />
                <TextInput
                  label="Line Height"
                  size="xs"
                  placeholder="e.g., 1.2, 1.5"
                  value={String(localSizes[heading]?.lineHeight ?? "")}
                  onChange={(e) =>
                    handleLocalChange(heading, "lineHeight", e.target.value)
                  }
                  disabled={isSaving}
                />
                <NumberInput
                  label="Font Weight"
                  size="xs"
                  placeholder="e.g., 700"
                  value={
                    typeof localSizes[heading]?.fontWeight === "number"
                      ? localSizes[heading]?.fontWeight
                      : undefined
                  }
                  onChange={(value) =>
                    handleLocalChange(heading, "fontWeight", value as number)
                  }
                  min={100}
                  max={900}
                  step={100}
                  disabled={isSaving}
                />
              </Group>
            </Box>
          ))}

          <Group justify="flex-end" mt="md">
            <Button
              variant="default"
              onClick={handleCancel}
              disabled={isSaving}
            >
              Cancel
            </Button>
            <Button onClick={handleSave} loading={isSaving}>
              Save Changes
            </Button>
          </Group>
        </Stack>
      </Modal>
    </>
  );
}
