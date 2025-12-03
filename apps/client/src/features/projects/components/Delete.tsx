import {
  Alert,
  Button,
  Group,
  List,
  MenuItem,
  Stack,
  Text,
  TextInput,
} from "@mantine/core";
import { modals } from "@mantine/modals";
import { notifications } from "@mantine/notifications";
import { IconAlertTriangle, IconTrash } from "@tabler/icons-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useNavigate } from "react-router";
import { isApiError, getErrorMessage } from "@lib/api/api-errors";

const MODAL_ID = "delete-project-modal";

export function Delete({
  projectId,
  projectName,
}: {
  projectId: string;
  projectName?: string;
}) {
  const openModal = () => {
    modals.open({
      modalId: MODAL_ID,
      title: "Delete Project",
      size: "md",
      children: (
        <DeleteProjectStep1
          projectId={projectId}
          projectName={projectName || projectId}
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

function DeleteProjectStep1({
  projectId,
  projectName,
}: {
  projectId: string;
  projectName: string;
}) {
  const goToStep2 = () => {
    modals.updateModal({
      modalId: MODAL_ID,
      children: (
        <DeleteProjectStep2 projectId={projectId} projectName={projectName} />
      ),
    });
  };

  return (
    <Stack>
      <Alert
        color="red"
        variant="light"
        icon={<IconAlertTriangle size="1rem" />}
        title="This action is irreversible"
      >
        <Text size="sm">
          You are about to permanently delete the project{" "}
          <Text span fw={700}>
            {projectName}
          </Text>
          . This will destroy all associated data.
        </Text>
      </Alert>

      <Text size="sm" fw={500}>
        The following will be permanently deleted:
      </Text>

      <List size="sm" spacing="xs">
        <List.Item>All themes associated with this project</List.Item>
        <List.Item>All project settings and configurations</List.Item>
        <List.Item>All member access and invitations</List.Item>
        <List.Item>Any exported or saved data</List.Item>
      </List>

      <Text size="sm" c="dimmed">
        If you're sure you want to proceed, click the button below to continue
        to the final confirmation step.
      </Text>

      <Group justify="end" mt="md">
        <Button variant="default" onClick={() => modals.close(MODAL_ID)}>
          Cancel
        </Button>
        <Button color="red" onClick={goToStep2}>
          I understand, continue
        </Button>
      </Group>
    </Stack>
  );
}

function DeleteProjectStep2({
  projectId,
  projectName,
}: {
  projectId: string;
  projectName: string;
}) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [confirmText, setConfirmText] = useState("");

  const isConfirmValid =
    confirmText.trim().toLowerCase() === projectName.trim().toLowerCase();

  const mutationDeleteProject = useMutation({
    mutationKey: ["delete-project", projectId],
    mutationFn: async () => {
      const response = await fetch(
        import.meta.env.VITE_API_URL + `/projects/delete`,
        {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({ projectId }),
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
        title: "Project deleted",
        message: `The project "${projectName}" has been permanently deleted.`,
        color: "green",
      });

      queryClient.invalidateQueries({ queryKey: ["projects/list"] });

      navigate("/");
    },
  });

  const handleDelete = () => {
    if (isConfirmValid) {
      mutationDeleteProject.mutate();
    }
  };

  return (
    <Stack>
      <Text size="sm">
        To confirm deletion, please type the project name{" "}
        <Text span fw={700}>
          {projectName}
        </Text>{" "}
        below:
      </Text>

      <TextInput
        placeholder={projectName}
        value={confirmText}
        onChange={(e) => setConfirmText(e.currentTarget.value)}
        data-autofocus
        disabled={mutationDeleteProject.isPending}
      />

      <Group justify="end" mt="md">
        <Button
          variant="default"
          onClick={() => modals.close(MODAL_ID)}
          disabled={mutationDeleteProject.isPending}
        >
          Cancel
        </Button>
        <Button
          color="red"
          disabled={!isConfirmValid || mutationDeleteProject.isPending}
          loading={mutationDeleteProject.isPending}
          onClick={handleDelete}
        >
          Delete project permanently
        </Button>
      </Group>
    </Stack>
  );
}
