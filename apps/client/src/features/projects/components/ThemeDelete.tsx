import { Alert, Button, Group, MenuItem, Stack, Text } from "@mantine/core";
import { modals } from "@mantine/modals";
import { notifications } from "@mantine/notifications";
import { IconAlertTriangle, IconTrash } from "@tabler/icons-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import { isApiError, getErrorMessage } from "@lib/api/api-errors";

const MODAL_ID = "delete-theme-modal";

export function ThemeDelete({
  themeId,
  themeName,
  projectId,
  isActiveTheme,
}: {
  themeId: string;
  themeName?: string;
  projectId: string;
  isActiveTheme?: boolean;
}) {
  const { t } = useTranslation("projects");

  const openModal = () => {
    modals.open({
      modalId: MODAL_ID,
      title: t("deleteTheme"),
      size: "md",
      children: (
        <DeleteThemeContent
          themeId={themeId}
          themeName={themeName || themeId}
          projectId={projectId}
          isActiveTheme={isActiveTheme}
        />
      ),
    });
  };

  return (
    <MenuItem
      onClick={openModal}
      color="red"
      leftSection={<IconTrash size="1rem" />}
    >
      {t("delete")}
    </MenuItem>
  );
}

function DeleteThemeContent({
  themeId,
  themeName,
  projectId,
  isActiveTheme,
}: {
  themeId: string;
  themeName: string;
  projectId: string;
  isActiveTheme?: boolean;
}) {
  const { t } = useTranslation("projects");
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const mutationDeleteTheme = useMutation({
    mutationKey: ["delete-theme", themeId],
    mutationFn: async () => {
      const response = await fetch(
        import.meta.env.VITE_API_URL + `/projects/themes/edit`,
        {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({ themeId }),
        }
      );

      // 204 No Content is a successful delete response with no body
      if (response.status === 204) {
        return true;
      }

      const json = await response.json();

      if (!response.ok || isApiError(json)) {
        throw new Error(getErrorMessage(json));
      }

      return true;
    },
    onError: (error) => {
      notifications.show({
        title: t("error"),
        message: getErrorMessage(error),
        color: "red",
      });
    },
    onSuccess: () => {
      modals.close(MODAL_ID);

      notifications.show({
        title: t("themeDeleted"),
        message: t("themeDeletedMessage", { name: themeName }),
        color: "green",
      });

      queryClient.invalidateQueries({ queryKey: ["themes", projectId] });
      queryClient.invalidateQueries({
        queryKey: ["project-details", projectId],
      });

      navigate(`/project/${projectId}`);
    },
  });

  return (
    <Stack>
      {isActiveTheme ? (
        <Alert
          color="yellow"
          variant="light"
          icon={<IconAlertTriangle size="1rem" />}
          title={t("thisIsActiveTheme")}
        >
          <Text size="sm">
            {t("deletingActiveThemeWarning")}
          </Text>
        </Alert>
      ) : null}

      <Text size="sm">
        {t("areYouSureDeleteTheme", { name: themeName })}
      </Text>

      <Group justify="end" mt="md">
        <Button
          variant="default"
          onClick={() => modals.close(MODAL_ID)}
          disabled={mutationDeleteTheme.isPending}
        >
          {t("cancel")}
        </Button>
        <Button
          color="red"
          loading={mutationDeleteTheme.isPending}
          onClick={() => mutationDeleteTheme.mutate()}
        >
          {t("deleteThemeButton")}
        </Button>
      </Group>
    </Stack>
  );
}
