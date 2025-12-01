import { Button, Group, Stack, TextInput } from "@mantine/core";
import { useForm } from "@mantine/form";
import { modals } from "@mantine/modals";
import { notifications } from "@mantine/notifications";
import { useMutationCreatePage } from "./mutationsPages";
import { useNavigate } from "react-router";

interface PageCreateContentProps {
  projectId: string;
}

export function PageCreateContent({ projectId }: PageCreateContentProps) {
  const navigate = useNavigate();
  const createPageMutation = useMutationCreatePage();

  const form = useForm({
    initialValues: {
      name: "",
    },
    validate: {
      name: (value) =>
        value.trim().length === 0 ? "Page name is required" : null,
    },
  });

  const handleSubmit = async (values: { name: string }) => {
    try {
      const result = await createPageMutation.mutateAsync({
        projectId,
        name: values.name.trim(),
      });

      notifications.show({
        title: "Page created",
        message: `Page "${values.name}" was created successfully`,
        color: "green",
      });

      modals.close("create-page");

      // Navigate to the new page editor (absolute path)
      navigate(`/project/${projectId}/page/${result.id}`);
    } catch (error) {
      notifications.show({
        title: "Error",
        message:
          error instanceof Error ? error.message : "Failed to create page",
        color: "red",
      });
    }
  };

  return (
    <form onSubmit={form.onSubmit(handleSubmit)}>
      <Stack>
        <TextInput
          label="Page name"
          placeholder="Enter page name"
          data-autofocus
          {...form.getInputProps("name")}
        />

        <Group justify="flex-end">
          <Button
            variant="subtle"
            onClick={() => modals.close("create-page")}
          >
            Cancel
          </Button>
          <Button type="submit" loading={createPageMutation.isPending}>
            Create Page
          </Button>
        </Group>
      </Stack>
    </form>
  );
}
