import { Button, Group, MenuItem, Stack, TextInput } from "@mantine/core";
import { modals } from "@mantine/modals";
import { notifications } from "@mantine/notifications";
import { IconPencil } from "@tabler/icons-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { isApiError, getErrorMessage } from "@lib/api/api-errors";

const modalId = "rename-theme-modal";

export function ThemeRename({
  themeId,
  currentName,
  projectId,
}: {
  themeId: string;
  currentName?: string;
  projectId: string;
}) {
  const { t } = useTranslation("projects");

  const openModal = () => {
    modals.open({
      modalId,
      title: t("renameTheme"),
      children: (
        <ModalRenameThemeContent
          themeId={themeId}
          currentName={currentName}
          projectId={projectId}
        />
      ),
    });
  };

  return (
    <MenuItem leftSection={<IconPencil size={"1rem"} />} onClick={openModal}>
      {t("rename")}
    </MenuItem>
  );
}

function ModalRenameThemeContent({
  themeId,
  currentName,
  projectId,
}: {
  themeId: string;
  currentName?: string;
  projectId: string;
}) {
  const { t } = useTranslation("projects");
  const queryClient = useQueryClient();

  const mutationRenameTheme = useMutation({
    mutationKey: ["rename-theme", themeId],
    mutationFn: async ({ name }: { name: string }) => {
      const response = await fetch(
        import.meta.env.VITE_API_URL + `/projects/themes/edit`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({ themeId, name }),
          cache: "no-store",
        }
      );

      const json = await response.json();

      if (!response.ok || isApiError(json)) {
        throw new Error(getErrorMessage(json));
      }

      return json;
    },
    onMutate: () => {
      modals.updateModal({
        modalId,
        withCloseButton: false,
        closeOnClickOutside: false,
        closeOnEscape: false,
      });
    },
    onError: (error) => {
      modals.updateModal({
        modalId,
        withCloseButton: true,
        closeOnClickOutside: true,
        closeOnEscape: true,
      });

      notifications.show({
        title: t("error"),
        message: getErrorMessage(error),
        color: "red",
      });
    },
    onSuccess: () => {
      modals.close(modalId);

      queryClient.invalidateQueries({
        queryKey: ["theme-editor", themeId],
      });
      queryClient.invalidateQueries({ queryKey: ["themes", projectId] });
    },
  });

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const formName = formData.get("theme-name");

    if (typeof formName !== "string") {
      notifications.show({
        title: t("error"),
        message: t("pleaseProvideValidThemeName"),
        color: "red",
      });
      return;
    }

    const trimmedName = formName.trim();

    if (!trimmedName) {
      notifications.show({
        title: t("invalidName"),
        message: t("themeNameEmpty"),
        color: "red",
      });
      return;
    }

    if (trimmedName === (currentName ?? "").trim()) {
      modals.close(modalId);
      return;
    }

    mutationRenameTheme.mutate({ name: trimmedName });
  };

  return (
    <form onSubmit={handleSubmit}>
      <Stack>
        <TextInput
          name="theme-name"
          label={t("newName")}
          placeholder={t("enterThemeName")}
          defaultValue={currentName ?? ""}
          autoComplete="off"
          data-autofocus
          disabled={mutationRenameTheme.isPending}
          withAsterisk
        />

        <Group justify="end">
          <Button
            variant="default"
            onClick={() => modals.close(modalId)}
            disabled={mutationRenameTheme.isPending}
          >
            {t("cancel")}
          </Button>

          <Button
            type="submit"
            loading={mutationRenameTheme.isPending}
            disabled={mutationRenameTheme.isPending}
          >
            {t("rename")}
          </Button>
        </Group>
      </Stack>
    </form>
  );
}
