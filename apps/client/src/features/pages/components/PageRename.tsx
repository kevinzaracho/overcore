import { Button, Group, MenuItem, Stack, TextInput } from "@mantine/core";
import { modals } from "@mantine/modals";
import { notifications } from "@mantine/notifications";
import { IconPencil } from "@tabler/icons-react";
import { FormEvent, useState } from "react";
import { useMutationUpdatePage } from "../api/mutationsPages";

const modalId = "rename-page-modal";

export function PageRename({
  pageId,
  currentName,
  projectId,
}: {
  pageId: string;
  currentName: string;
  projectId: string;
}) {
  const openModal = () => {
    modals.open({
      modalId,
      title: "Rename Page",
      children: (
        <ModalRenamePageContent
          pageId={pageId}
          currentName={currentName}
          projectId={projectId}
        />
      ),
    });
  };

  return (
    <MenuItem leftSection={<IconPencil size="1rem" />} onClick={openModal}>
      Rename
    </MenuItem>
  );
}

function ModalRenamePageContent({
  pageId,
  currentName,
  projectId,
}: {
  pageId: string;
  currentName: string;
  projectId: string;
}) {
  const [name, setName] = useState(currentName);
  const updatePageMutation = useMutationUpdatePage();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      notifications.show({
        title: "Error",
        message: "Page name cannot be empty",
        color: "red",
      });
      return;
    }

    try {
      await updatePageMutation.mutateAsync({
        pageId,
        name: name.trim(),
        projectId,
      });

      notifications.show({
        title: "Page renamed",
        message: `Page renamed to "${name.trim()}"`,
        color: "green",
      });

      modals.close(modalId);
    } catch (error) {
      notifications.show({
        title: "Error",
        message:
          error instanceof Error ? error.message : "Failed to rename page",
        color: "red",
      });
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <Stack>
        <TextInput
          label="Page name"
          placeholder="Enter page name"
          value={name}
          onChange={(e) => setName(e.currentTarget.value)}
          data-autofocus
          withAsterisk
        />

        <Group justify="flex-end">
          <Button variant="subtle" onClick={() => modals.close(modalId)}>
            Cancel
          </Button>
          <Button type="submit" loading={updatePageMutation.isPending}>
            Rename
          </Button>
        </Group>
      </Stack>
    </form>
  );
}
