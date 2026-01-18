import { ActionIcon, Alert, Button, Group, Stack, Text, TextInput, Tooltip } from "@mantine/core";
import { modals } from "@mantine/modals";
import { notifications } from "@mantine/notifications";
import { IconAlertTriangle, IconDice } from "@tabler/icons-react";
import { useRef } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import generate from "@good-ghosting/random-name-generator";
import { useMutationCreateLocalProject } from "@lib/storage";

export function ModalContentNewLocalProject() {
  const { t } = useTranslation(["start", "sidebar"]);
  const navigate = useNavigate();
  const mutation = useMutationCreateLocalProject();
  const inputRef = useRef<HTMLInputElement>(null);

  const handleGenerateName = () => {
    if (inputRef.current) {
      inputRef.current.value = generate({ words: 3 }).dashed;
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const name = formData.get("name") as string;

    if (!name.trim()) return;

    modals.updateModal({
      modalId: "new-local-project",
      withCloseButton: false,
      closeOnClickOutside: false,
      closeOnEscape: false,
    });

    try {
      const project = await mutation.mutateAsync(name.trim());

      modals.close("new-local-project");

      notifications.show({
        title: t("start:successTitle"),
        message: t("start:projectCreatedSuccess", { name: project.name }),
        color: "green",
      });

      // Redirect to the newly created local project
      navigate(`/project/${project.id}?local=true`);
    } catch (error) {
      modals.updateModal({
        modalId: "new-local-project",
        withCloseButton: true,
        closeOnClickOutside: true,
        closeOnEscape: true,
      });

      notifications.show({
        title: t("start:errorTitle"),
        message: error instanceof Error ? error.message : t("start:failedToCreateProject"),
        color: "red",
      });
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <Stack>
        <Alert
          icon={<IconAlertTriangle size="1rem" />}
          color="orange"
          variant="light"
        >
          <Text size="sm">
            {t("sidebar:guestModeDescription")}
          </Text>
        </Alert>

        <TextInput
          ref={inputRef}
          disabled={mutation.isPending}
          name="name"
          data-autofocus
          label={t("start:name")}
          placeholder={t("start:enterProjectName")}
          description={t("start:canChangeNameLater")}
          required
          withAsterisk
          rightSection={
            <Tooltip label={t("start:generateRandomName")}>
              <ActionIcon
                variant="subtle"
                onClick={handleGenerateName}
                disabled={mutation.isPending}
              >
                <IconDice size="1rem" />
              </ActionIcon>
            </Tooltip>
          }
        />

        <Group justify="end">
          <Button
            type="submit"
            disabled={mutation.isPending}
            loading={mutation.isPending}
            color="orange"
          >
            {t("start:create")}
          </Button>
        </Group>
      </Stack>
    </form>
  );
}
