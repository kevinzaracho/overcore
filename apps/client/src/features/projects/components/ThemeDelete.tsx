import { Alert, Button, Group, MenuItem, Stack, Text } from "@mantine/core";
import { modals } from "@mantine/modals";
import { notifications } from "@mantine/notifications";
import { IconAlertTriangle, IconTrash } from "@tabler/icons-react";
import { useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import { getErrorMessage } from "@lib/api/api-errors";
import { useMutationDeleteTheme } from "../api/mutationsThemes";

const MODAL_ID = "delete-theme-modal";

export function openModalDeleteTheme(themeId: string, themeName: string, projectId: string, isActiveTheme?: boolean) {
  modals.open({
    modalId: MODAL_ID,
    title: "Delete Theme",
    size: "md",
    children: (
      <DeleteThemeContent
        themeId={themeId}
        themeName={themeName}
        projectId={projectId}
        isActiveTheme={isActiveTheme}
      />
    ),
  });
}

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

  const mutationDeleteTheme = useMutationDeleteTheme();

  const handleDelete = () => {
    mutationDeleteTheme.mutate(
      { themeId, projectId },
      {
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

          navigate(`/project/${projectId}`);
        },
      }
    );
  };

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
          onClick={handleDelete}
        >
          {t("deleteThemeButton")}
        </Button>
      </Group>
    </Stack>
  );
}
