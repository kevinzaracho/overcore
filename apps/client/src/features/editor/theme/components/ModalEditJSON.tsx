import {
  Alert,
  Box,
  Button,
  Center,
  Group,
  Loader,
  Modal,
  Stack,
  useComputedColorScheme,
} from "@mantine/core";
import { notifications } from "@mantine/notifications";
import { Editor } from "@monaco-editor/react";
import { IconCode } from "@tabler/icons-react";
import { UseMutationResult } from "@tanstack/react-query";
import { useCallback, useState } from "react";
import { MantineThemeOverride } from "@shared/schemas";

interface ModalEditJSONProps {
  opened: boolean;
  onClose: () => void;
  themeData: MantineThemeOverride | null;
  mutationUpdateTheme: UseMutationResult<
    unknown,
    Error,
    { json: unknown },
    unknown
  >;
}

export function ModalEditJSON({
  opened,
  onClose,
  themeData,
  mutationUpdateTheme,
}: ModalEditJSONProps) {
  const [isSaving, setIsSaving] = useState(false);

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      closeOnClickOutside={!isSaving}
      closeOnEscape={!isSaving}
      withCloseButton={!isSaving}
      title={
        <Group gap="xs">
          <IconCode size="1.25rem" />
          Edit Theme JSON
        </Group>
      }
      size="xl"
      centered
    >
      {opened && themeData && (
        <ModalEditJSONContent
          themeData={themeData}
          mutationUpdateTheme={mutationUpdateTheme}
          isSaving={isSaving}
          setIsSaving={setIsSaving}
          onClose={onClose}
        />
      )}
    </Modal>
  );
}

function ModalEditJSONContent({
  themeData,
  mutationUpdateTheme,
  isSaving,
  setIsSaving,
  onClose,
}: {
  themeData: MantineThemeOverride;
  mutationUpdateTheme: UseMutationResult<
    unknown,
    Error,
    { json: unknown },
    unknown
  >;
  isSaving: boolean;
  setIsSaving: (value: boolean) => void;
  onClose: () => void;
}) {
  const scheme = useComputedColorScheme(undefined, {
    getInitialValueInEffect: false,
  });

  // Initialize with serialized theme data
  const [editorValue, setEditorValue] = useState(() => {
    try {
      return JSON.stringify(themeData, null, 2);
    } catch {
      return "";
    }
  });
  const [hasError, setHasError] = useState(false);

  const handleSave = useCallback(async () => {
    try {
      const parsed = JSON.parse(editorValue);
      setIsSaving(true);

      await mutationUpdateTheme.mutateAsync({ json: parsed });

      notifications.show({
        title: "Theme updated",
        message: "Your theme JSON has been saved successfully.",
        color: "green",
      });

      onClose();
    } catch (error) {
      notifications.show({
        title: "Error",
        message:
          error instanceof Error ? error.message : "Failed to save theme",
        color: "red",
      });
    } finally {
      setIsSaving(false);
    }
  }, [editorValue, mutationUpdateTheme, setIsSaving, onClose]);

  const handleEditorChange = useCallback((value: string | undefined) => {
    setEditorValue(value ?? "");

    // Validate JSON as user types
    try {
      if (value) {
        JSON.parse(value);
      }
      setHasError(false);
    } catch {
      setHasError(true);
    }
  }, []);

  return (
    <Stack>
      <Alert color="blue" title="JSON Editor">
        Edit your theme directly as JSON. Make sure the JSON is valid before
        saving. Note that some properties like <strong>activeClassName</strong>,{" "}
        <strong>focusClassName</strong>, <strong>other</strong>, and{" "}
        <strong>components</strong> are not supported.
      </Alert>

      <Box
        h="30rem"
        style={{
          borderRadius: "var(--mantine-radius-sm)",
          overflow: "hidden",
          border: hasError
            ? "2px solid var(--mantine-color-red-filled)"
            : "1px solid var(--mantine-color-default-border)",
        }}
      >
        <Editor
          height="100%"
          language="json"
          theme={scheme === "light" ? "vs-light" : "vs-dark"}
          value={editorValue}
          onChange={handleEditorChange}
          loading={
            <Center h="100%">
              <Loader />
            </Center>
          }
          options={{
            minimap: { enabled: true },
            lineNumbers: "on",
            automaticLayout: true,
            readOnly: isSaving,
            tabSize: 2,
            formatOnPaste: true,
            formatOnType: true,
          }}
        />
      </Box>

      <Group justify="flex-end">
        <Button variant="default" onClick={onClose} disabled={isSaving}>
          Cancel
        </Button>
        <Button
          onClick={handleSave}
          loading={isSaving}
          disabled={hasError || !editorValue || isSaving}
        >
          Save Changes
        </Button>
      </Group>
    </Stack>
  );
}
