/**
 * Page Editor Sidebar
 *
 * Sidebar for the page editor with:
 * - Header: back button, project name + page name, expand/collapse, menu
 * - Node tree with infinite nesting
 * - Add root component button
 */

import {
  ActionIcon,
  Box,
  Button,
  Divider,
  Group,
  Indicator,
  Menu,
  ScrollArea,
  Skeleton,
  Stack,
  Text,
  TextInput,
  Title,
  Tooltip,
} from "@mantine/core";
import { modals } from "@mantine/modals";
import { notifications } from "@mantine/notifications";
import {
  IconArrowLeft,
  IconDeviceFloppy,
  IconDotsVertical,
  IconPencil,
  IconTrash,
} from "@tabler/icons-react";
import { useCallback } from "react";
import { Link, useNavigate } from "react-router";
import { usePageEditorContext } from "../context/PageEditorContext";
import { useQueryProjectDetails } from "@features/projects/api/queryProjectDetails";
import { PageNodeTree } from "@features/pages/components/PageNodeTree";
import { AddComponentPopup } from "@features/pages/components/AddComponentPopup";
import { createNodeWithDefaults } from "@features/pages/default-props";
import {
  useMutationDeletePage,
  useMutationRenamePage,
} from "@features/pages/api/mutationsPages";

export function PageEditorSidebar() {
  const navigate = useNavigate();
  const {
    pageId,
    pageName,
    projectId,
    isDirty,
    isSaving,
    saveError,
    savePage,
    addNode,
  } = usePageEditorContext();

  const { queryProjectDetails } = useQueryProjectDetails();
  const deletePageMutation = useMutationDeletePage();
  const renamePageMutation = useMutationRenamePage();

  const handleSave = () => {
    savePage();
  };

  const handleAddRootComponent = useCallback(
    (type: string) => {
      const newNode = createNodeWithDefaults(type);
      addNode(null, newNode);
    },
    [addNode]
  );

  const handleRename = () => {
    let newName = pageName;

    modals.open({
      modalId: "rename-page",
      title: "Rename Page",
      children: (
        <Stack>
          <TextInput
            label="Page Name"
            defaultValue={pageName}
            onChange={(e) => {
              newName = e.currentTarget.value;
            }}
            data-autofocus
          />
          <Group justify="flex-end">
            <Button
              variant="default"
              onClick={() => modals.close("rename-page")}
            >
              Cancel
            </Button>
            <Button
              onClick={async () => {
                if (newName.trim() && newName !== pageName) {
                  try {
                    await renamePageMutation.mutateAsync({
                      pageId,
                      name: newName.trim(),
                      projectId,
                    });
                    notifications.show({
                      title: "Page renamed",
                      message: `Page renamed to "${newName.trim()}"`,
                      color: "green",
                    });
                  } catch (error) {
                    notifications.show({
                      title: "Error",
                      message:
                        error instanceof Error
                          ? error.message
                          : "Failed to rename page",
                      color: "red",
                    });
                  }
                }
                modals.close("rename-page");
              }}
            >
              Rename
            </Button>
          </Group>
        </Stack>
      ),
    });
  };

  const handleDelete = () => {
    modals.openConfirmModal({
      title: "Delete Page",
      children: (
        <Text size="sm">
          Are you sure you want to delete "{pageName}"? This action cannot be
          undone.
        </Text>
      ),
      labels: { confirm: "Delete", cancel: "Cancel" },
      confirmProps: { color: "red" },
      onConfirm: async () => {
        try {
          await deletePageMutation.mutateAsync({ pageId, projectId });
          notifications.show({
            title: "Page deleted",
            message: `Page "${pageName}" was deleted`,
            color: "green",
          });
          navigate(`/project/${projectId}`);
        } catch (error) {
          notifications.show({
            title: "Error",
            message:
              error instanceof Error ? error.message : "Failed to delete page",
            color: "red",
          });
        }
      },
    });
  };

  return (
    <Box
      h="100%"
      display="grid"
      style={{ gridTemplateRows: "auto auto 1fr auto auto" }}
    >
      {/* Header - fixed */}
      <Box p="md">
        <Group display="grid" style={{ gridTemplateColumns: "auto 1fr auto" }}>
          {/* Back button */}
          <Tooltip label="Back to project">
            <ActionIcon
              component={Link}
              to={`/project/${projectId}`}
              size="md"
              variant="subtle"
            >
              <IconArrowLeft size="1rem" />
            </ActionIcon>
          </Tooltip>

          {/* Project name + Page name */}
          <Box>
            <Skeleton w="fit-content" visible={queryProjectDetails.isPending}>
              <Tooltip
                label={queryProjectDetails.data?.name || "Untitled Project"}
                openDelay={500}
                disabled={!queryProjectDetails.data}
              >
                <Title
                  c="dimmed"
                  style={{
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                  }}
                  order={6}
                >
                  {queryProjectDetails.data?.name || "Untitled Project"}
                </Title>
              </Tooltip>
            </Skeleton>

            <Tooltip label={pageName || "Untitled Page"} openDelay={500}>
              <Title
                style={{
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                }}
                order={3}
              >
                {pageName || "Untitled Page"}
              </Title>
            </Tooltip>
          </Box>

          {/* Actions */}
          <Group gap="xs">
            {/* Save button with indicator */}
            <Tooltip label={isDirty ? "Save changes" : "All changes saved"}>
              <Indicator
                size={10}
                color={
                  saveError
                    ? "red"
                    : isSaving
                      ? "yellow"
                      : isDirty
                        ? "yellow"
                        : "green"
                }
                processing={isSaving}
                disabled={!isDirty && !isSaving && !saveError}
              >
                <ActionIcon
                  size="md"
                  variant="subtle"
                  onClick={handleSave}
                  disabled={!isDirty || isSaving}
                  loading={isSaving}
                >
                  <IconDeviceFloppy size="1rem" />
                </ActionIcon>
              </Indicator>
            </Tooltip>

            {/* Menu */}
            <Menu position="bottom-end">
              <Menu.Target>
                <Tooltip label="More options">
                  <ActionIcon size="md" variant="subtle">
                    <IconDotsVertical size="1rem" />
                  </ActionIcon>
                </Tooltip>
              </Menu.Target>

              <Menu.Dropdown>
                <Menu.Item
                  leftSection={<IconPencil size="0.875rem" />}
                  onClick={handleRename}
                >
                  Rename
                </Menu.Item>

                <Menu.Item
                  color="red"
                  leftSection={<IconTrash size="0.875rem" />}
                  onClick={handleDelete}
                >
                  Delete
                </Menu.Item>
              </Menu.Dropdown>
            </Menu>
          </Group>
        </Group>
      </Box>

      {/* Divider */}
      <Divider />

      {/* Scrollable Component Tree */}
      <ScrollArea
        w="100%"
        h="100%"
        overscrollBehavior="contain"
        type="hover"
        offsetScrollbars
        /* scrollHideDelay={500} */
      >
        <Box p={"md"} style={{ minWidth: "max-content" }}>
          <PageNodeTree showAddButton={false} />
        </Box>
      </ScrollArea>

      {/* Divider */}
      <Divider />

      {/* Add Component - fixed */}
      <Box p="md">
        <AddComponentPopup
          onSelect={handleAddRootComponent}
          buttonVariant="button"
          buttonLabel="Add Component"
          fullWidth
        />
      </Box>
    </Box>
  );
}
