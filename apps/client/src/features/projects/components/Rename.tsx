import { Button, Group, MenuItem, Stack, TextInput } from "@mantine/core";
import { modals } from "@mantine/modals";
import { notifications } from "@mantine/notifications";
import { IconPencil } from "@tabler/icons-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { FormEvent } from "react";
import { isApiError, getErrorMessage } from "@lib/api/api-errors";

const modalId = "rename-project-modal";

export function Rename({
  projectId,
  currentName,
}: {
  projectId: string;
  currentName?: string;
}) {
  const openModal = () => {
    modals.open({
      modalId,
      title: "Rename Project",
      children: (
        <ModalRenameProjectContent
          projectId={projectId}
          currentName={currentName}
        />
      ),
    });
  };

  return (
    <MenuItem leftSection={<IconPencil size={"1rem"} />} onClick={openModal}>
      Rename
    </MenuItem>
  );
}

function ModalRenameProjectContent({
  projectId,
  currentName,
}: {
  projectId: string;
  currentName?: string;
}) {
  const queryClient = useQueryClient();

  const mutationRenameProject = useMutation({
    mutationKey: ["rename-project", projectId],
    mutationFn: async ({ name }: { name: string }) => {
      const response = await fetch(
        import.meta.env.VITE_API_URL + `/projects/rename`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({ projectId, name }),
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
        title: "Error",
        message: getErrorMessage(error),
        color: "red",
      });
    },
    onSuccess: () => {
      modals.close(modalId);

      queryClient.invalidateQueries({
        queryKey: ["project-details", projectId],
      });
      queryClient.invalidateQueries({ queryKey: ["projects/list"] });
    },
  });

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const formName = formData.get("project-name");

    if (typeof formName !== "string") {
      notifications.show({
        title: "Error",
        message: "Please provide a valid project name.",
        color: "red",
      });
      return;
    }

    const trimmedName = formName.trim();

    if (!trimmedName) {
      notifications.show({
        title: "Invalid name",
        message: "Project name cannot be empty.",
        color: "red",
      });
      return;
    }

    if (trimmedName === (currentName ?? "").trim()) {
      modals.close(modalId);
      return;
    }

    mutationRenameProject.mutate({ name: trimmedName });
  };

  return (
    <form onSubmit={handleSubmit}>
      <Stack>
        <TextInput
          name="project-name"
          label="New name"
          placeholder="Enter project name"
          defaultValue={currentName ?? ""}
          autoComplete="off"
          data-autofocus
          disabled={mutationRenameProject.isPending}
          withAsterisk
        />

        <Group justify="end">
          <Button
            variant="default"
            onClick={() => modals.close(modalId)}
            disabled={mutationRenameProject.isPending}
          >
            Cancel
          </Button>

          <Button
            type="submit"
            loading={mutationRenameProject.isPending}
            disabled={mutationRenameProject.isPending}
          >
            Rename
          </Button>
        </Group>
      </Stack>
    </form>
  );
}
