import { Button, Group, Stack, TextInput } from "@mantine/core";
import { modals } from "@mantine/modals";
import { notifications } from "@mantine/notifications";
import { useMutation } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { apiPost, ApiClientError } from "@lib/api/api-client";
import type { CreateProjectResponse } from "@shared/types";

export function ModalContentNewProject() {
  const { t } = useTranslation("start");
  const navigate = useNavigate();

  const mutationProjectNew = useMutation({
    mutationKey: ["project", "new"],
    mutationFn: (data: { name: string }) =>
      apiPost<CreateProjectResponse>("/projects/new", data),
    onMutate: () => {
      modals.updateModal({
        modalId: "new-project",
        withCloseButton: false,
        closeOnClickOutside: false,
        closeOnEscape: false,
      });
    },
    onSuccess: (data) => {
      modals.close("new-project");

      notifications.show({
        title: t("successTitle"),
        message: t("projectCreatedSuccess", { name: data.name }),
        color: "green",
      });

      // Redirect to the newly created project
      navigate(`/project/${data.id}`);
    },
    onError: (error) => {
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
    },
    onSettled(_, __, ___, ____, context) {
      context.client.invalidateQueries({
        queryKey: ["projects/list"],
      });
    },
  });
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();

        const formData = new FormData(e.currentTarget);

        mutationProjectNew.mutate({
          name: formData.get("name") as string,
        });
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
