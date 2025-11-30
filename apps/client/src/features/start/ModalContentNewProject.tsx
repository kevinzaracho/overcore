import { Button, Group, Stack, TextInput } from "@mantine/core";
import { modals } from "@mantine/modals";
import { notifications } from "@mantine/notifications";
import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router";
import { isApiError, getErrorMessage } from "../utils/api-errors";
import type { CreateProjectResponse } from "@shared/types";

export function ModalContentNewProject() {
  const navigate = useNavigate();

  const mutationProjectNew = useMutation({
    mutationKey: ["project", "new"],
    mutationFn: async (data: { name: string }): Promise<CreateProjectResponse> => {
      const response = await fetch(
        import.meta.env.VITE_API_URL + "/projects/new",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(data),
          credentials: "include",
        }
      );

      const json = await response.json();

      if (!response.ok || isApiError(json)) {
        throw new Error(getErrorMessage(json));
      }

      return json as CreateProjectResponse;
    },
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
        title: "Success",
        message: `Project "${data.name}" created successfully`,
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
        title: "Error",
        message: getErrorMessage(error),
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
          label="Name"
          placeholder="Enter project name"
          required
        />

        <Group justify="end">
          <Button
            type="submit"
            disabled={mutationProjectNew.isPending}
            loading={mutationProjectNew.isPending}
          >
            Create
          </Button>
        </Group>
      </Stack>
    </form>
  );
}
