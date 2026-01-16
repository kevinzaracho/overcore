import { ActionIcon, Button, Group, Stack, TextInput, Tooltip } from "@mantine/core";
import { modals } from "@mantine/modals";
import { notifications } from "@mantine/notifications";
import { IconDice } from "@tabler/icons-react";
import { useRef } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import generate from "@good-ghosting/random-name-generator";
import { ApiClientError } from "@lib/api/api-client";
import { useMutationCreateProject } from "@features/projects/api/mutationsProjects";
import type { CreateProjectResponse } from "@shared/types";

export function ModalContentNewProject() {
  const { t } = useTranslation("start");
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);

  const mutationProjectNew = useMutationCreateProject();

  const handleGenerateName = () => {
    if (inputRef.current) {
      inputRef.current.value = generate({ words: 3 }).dashed;
    }
  };

  const handleMutate = () => {
    modals.updateModal({
      modalId: "new-project",
      withCloseButton: false,
      closeOnClickOutside: false,
      closeOnEscape: false,
    });
  };

  const handleSuccess = (data: CreateProjectResponse) => {
    modals.close("new-project");

    notifications.show({
      title: t("successTitle"),
      message: t("projectCreatedSuccess", { name: data.name }),
      color: "green",
    });

    // Redirect to the newly created project
    navigate(`/project/${data.id}`);
  };

  const handleError = (error: Error) => {
    modals.updateModal({
      modalId: "new-project",
      withCloseButton: true,
      closeOnClickOutside: true,
      closeOnEscape: true,
    });

    notifications.show({
      title: t("errorTitle"),
      message: error instanceof ApiClientError ? error.message : t("failedToCreateProject"),
      color: "red",
    });
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();

        const formData = new FormData(e.currentTarget);

        handleMutate();
        mutationProjectNew.mutate(
          { name: formData.get("name") as string },
          {
            onSuccess: handleSuccess,
            onError: handleError,
          }
        );
      }}
    >
      <Stack>
        <TextInput
          ref={inputRef}
          disabled={mutationProjectNew.isPending}
          name="name"
          data-autofocus
          label={t("name")}
          placeholder={t("enterProjectName")}
          description={t("canChangeNameLater")}
          required
          withAsterisk
          rightSection={
            <Tooltip label={t("generateRandomName")}>
              <ActionIcon
                variant="subtle"
                onClick={handleGenerateName}
                disabled={mutationProjectNew.isPending}
              >
                <IconDice size="1rem" />
              </ActionIcon>
            </Tooltip>
          }
        />

        <Group justify="end">
          <Button
            type="submit"
            disabled={mutationProjectNew.isPending}
            loading={mutationProjectNew.isPending}
          >
            {t("create")}
          </Button>
        </Group>
      </Stack>
    </form>
  );
}
