import { Button, Group, Stack, TextInput } from "@mantine/core";
import { modals } from "@mantine/modals";
import { notifications } from "@mantine/notifications";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { ApiClientError } from "@lib/api/api-client";
import { useMutationCreateProject } from "@features/projects/api/mutationsProjects";
import type { CreateProjectResponse } from "@shared/types";

export function ModalContentNewProject() {
  const { t } = useTranslation("start");
  const navigate = useNavigate();

  const mutationProjectNew = useMutationCreateProject();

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
          disabled={mutationProjectNew.isPending}
          name="name"
          data-autofocus
          label={t("name")}
          placeholder={t("enterProjectName")}
          required
          withAsterisk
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
