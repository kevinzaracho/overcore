import { Alert, Button, Group, MenuItem, Stack, Text } from "@mantine/core";
import { modals } from "@mantine/modals";
import { notifications } from "@mantine/notifications";
import { IconAlertTriangle, IconTrash } from "@tabler/icons-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router";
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
  const openModal = () => {
    modals.open({
      modalId: MODAL_ID,
      title: "Delete Theme",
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
      Delete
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

      const json = await response.json();

      if (!response.ok || isApiError(json)) {
        throw new Error(getErrorMessage(json));
      }

      return true;
    },
    onError: (error) => {
      notifications.show({
        title: "Error",
        message: getErrorMessage(error),
        color: "red",
      });
    },
    onSuccess: () => {
      modals.close(MODAL_ID);

      notifications.show({
        title: "Theme deleted",
        message: `The theme "${themeName}" has been deleted.`,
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
          title="This is the active theme"
        >
          <Text size="sm">
            Deleting this theme will leave your project without an active theme.
            You'll need to set another theme as active after deletion.
          </Text>
        </Alert>
      ) : null}

      <Text size="sm">
        Are you sure you want to delete the theme{" "}
        <Text span fw={700}>
          {themeName}
        </Text>
        ? This action cannot be undone.
      </Text>

      <Group justify="end" mt="md">
        <Button
          variant="default"
          onClick={() => modals.close(MODAL_ID)}
          disabled={mutationDeleteTheme.isPending}
        >
          Cancel
        </Button>
        <Button
          color="red"
          loading={mutationDeleteTheme.isPending}
          onClick={() => mutationDeleteTheme.mutate()}
        >
          Delete theme
        </Button>
      </Group>
    </Stack>
  );
}
