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
  IconChevronDown,
  IconChevronRight,
  IconDeviceFloppy,
  IconDotsVertical,
  IconPencil,
  IconTrash,
} from "@tabler/icons-react";
import { useState, useCallback } from "react";
import { Link, useNavigate } from "react-router";
import { usePageEditorContext } from "./PageEditorContext";
import { useQueryProjectDetails } from "../../projects/queryProjectDetails";
import { PageNodeTree } from "../../pages/PageNodeTree";
import { AddComponentPopup } from "../../pages/AddComponentPopup";
import { useMutationDeletePage, useMutationRenamePage } from "../../pages/mutationsPages";
import { getDefaultPropsForType } from "../../pages/default-props";
import type { PageNode } from "@shared/schemas";

export function PageEditorSidebar() {
  const navigate = useNavigate();
  const {
    pageId,
    pageName,
    projectId,
    nodesJson,
    isDirty,
    isSaving,
    saveError,
    addNode,
    savePage,
  } = usePageEditorContext();

  const { queryProjectDetails } = useQueryProjectDetails();
  const deletePageMutation = useMutationDeletePage();
  const renamePageMutation = useMutationRenamePage();

  const [allExpanded, setAllExpanded] = useState(true);

  const handleSave = () => {
    savePage();
  };

  const handleAddRootComponent = useCallback((type: string) => {
    const newNode: PageNode = {
      id: crypto.randomUUID(),
      type,
      props: getDefaultPropsForType(type),
      children: [],
    };
    addNode(null, newNode);
  }, [addNode]);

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
            <Button variant="default" onClick={() => modals.close("rename-page")}>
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
                      message: error instanceof Error ? error.message : "Failed to rename page",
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
          Are you sure you want to delete "{pageName}"? This action cannot be undone.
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
            message: error instanceof Error ? error.message : "Failed to delete page",
            color: "red",
          });
        }
      },
    });
  };

  return (
    <Stack h="100%" gap={0}>
      {/* Scrollable area */}
      <ScrollArea flex={1} w="100%" h="100%" overscrollBehavior="contain">
        <Stack p="md" gap="md">
          {/* Header */}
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
              {/* Expand/Collapse All */}
              <Tooltip label={allExpanded ? "Collapse all" : "Expand all"}>
                <ActionIcon
                  size="md"
                  variant="subtle"
                  onClick={() => setAllExpanded(!allExpanded)}
                >
                  {allExpanded ? (
                    <IconChevronDown size="1rem" />
                  ) : (
                    <IconChevronRight size="1rem" />
                  )}
                </ActionIcon>
              </Tooltip>

              {/* Save button with indicator */}
              <Tooltip label={isDirty ? "Save changes" : "All changes saved"}>
                <Indicator
                  size={10}
                  color={saveError ? "red" : isSaving ? "yellow" : isDirty ? "yellow" : "green"}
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

          {/* Add root component */}
          {nodesJson.length > 0 && (
            <AddComponentPopup
              onSelect={handleAddRootComponent}
              buttonVariant="button"
              buttonLabel="Add Component"
              tooltipLabel="Add component"
              fullWidth
            />
          )}

          {/* Node Tree */}
          <PageNodeTree />
        </Stack>
      </ScrollArea>
    </Stack>
  );
}
