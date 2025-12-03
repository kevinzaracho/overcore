import { Alert, Button, Group, MenuItem, Stack, Text } from "@mantine/core";
import { modals } from "@mantine/modals";
import { notifications } from "@mantine/notifications";
import { IconAlertTriangle, IconTrash } from "@tabler/icons-react";
import { useMutationDeletePage } from "../api/mutationsPages";

const MODAL_ID = "delete-page-modal";

export function PageDelete({
  pageId,
  pageName,
  projectId,
}: {
  pageId: string;
  pageName: string;
  projectId: string;
}) {
  const openModal = () => {
    modals.open({
      modalId: MODAL_ID,
      title: "Delete Page",
      size: "md",
      children: (
        <DeletePageContent
          pageId={pageId}
          pageName={pageName}
          projectId={projectId}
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

function DeletePageContent({
  pageId,
  pageName,
  projectId,
}: {
  pageId: string;
  pageName: string;
  projectId: string;
}) {
  const deletePageMutation = useMutationDeletePage();

  const handleDelete = async () => {
    try {
      await deletePageMutation.mutateAsync({
        pageId,
        projectId,
      });

      notifications.show({
        title: "Page deleted",
        message: `The page "${pageName}" has been deleted.`,
        color: "green",
      });

      modals.close(MODAL_ID);
    } catch (error) {
      notifications.show({
        title: "Error",
        message:
          error instanceof Error ? error.message : "Failed to delete page",
        color: "red",
      });
    }
  };

  return (
    <Stack>
      <Alert
        color="red"
        variant="light"
        icon={<IconAlertTriangle size="1rem" />}
      >
        <Text size="sm">
          Are you sure you want to delete the page "{pageName}"? This action
          cannot be undone.
        </Text>
      </Alert>

      <Group justify="flex-end">
        <Button variant="subtle" onClick={() => modals.close(MODAL_ID)}>
          Cancel
        </Button>
        <Button
          color="red"
          loading={deletePageMutation.isPending}
          onClick={handleDelete}
        >
          Delete Page
        </Button>
      </Group>
    </Stack>
  );
}
