/**
 * Page Editor Sidebar
 *
 * Sidebar for the page editor with:
 * - Header: back button, project name + page name, expand/collapse, menu
 * - Undo/Redo buttons with keyboard shortcuts
 * - History panel access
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
  IconArrowBackUp,
  IconArrowForwardUp,
  IconArrowLeft,
  IconDeviceFloppy,
  IconDotsVertical,
  IconHistory,
  IconPencil,
  IconTrash,
} from "@tabler/icons-react";
import { useCallback } from "react";
import { Link, useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import { useDisclosure } from "@mantine/hooks";
import { usePageEditorContext } from "../context/PageEditorContext";
import { useQueryProjectDetails } from "@features/projects/api/queryProjectDetails";
import { useQueryPageDetails } from "@features/pages/api/queryPageDetails";
import { PageNodeTree } from "@features/pages/components/PageNodeTree";
import { AddComponentPopup } from "@features/pages/components/AddComponentPopup";
import { HistoryDrawer } from "@features/pages/components/HistoryPanel";
import { createNodeWithDefaults } from "@features/pages/default-props";
import {
  useMutationDeletePage,
  useMutationRenamePage,
} from "@features/pages/api/mutationsPages";

export function PageEditorSidebar() {
  const { t } = useTranslation("editor");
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
    undo,
    redo,
    canUndo,
    canRedo,
  } = usePageEditorContext();

  const { queryProjectDetails } = useQueryProjectDetails();
  const { queryPageDetails } = useQueryPageDetails({ pageId });
  const deletePageMutation = useMutationDeletePage();
  const renamePageMutation = useMutationRenamePage();

  // History drawer state
  const [historyOpened, { open: openHistory, close: closeHistory }] =
    useDisclosure(false);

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
      title: t("renamePage"),
      children: (
        <Stack>
          <TextInput
            label={t("pageName")}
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
              {t("cancel")}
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
                      title: t("pageRenamed"),
                      message: t("pageRenamedMessage", {
                        name: newName.trim(),
                      }),
                      color: "green",
                    });
                  } catch (error) {
                    notifications.show({
                      title: t("error"),
                      message:
                        error instanceof Error
                          ? error.message
                          : t("pageRenameFailed"),
                      color: "red",
                    });
                  }
                }
                modals.close("rename-page");
              }}
            >
              {t("rename")}
            </Button>
          </Group>
        </Stack>
      ),
    });
  };

  const handleDelete = () => {
    modals.openConfirmModal({
      title: t("deletePage"),
      children: (
        <Text size="sm">{t("deletePageConfirm", { name: pageName })}</Text>
      ),
      labels: { confirm: t("delete"), cancel: t("cancel") },
      confirmProps: { color: "red" },
      onConfirm: async () => {
        try {
          await deletePageMutation.mutateAsync({ pageId, projectId });
          notifications.show({
            title: t("pageDeleted"),
            message: t("pageDeletedMessage", { name: pageName }),
            color: "green",
          });
          navigate(`/project/${projectId}`);
        } catch (error) {
          notifications.show({
            title: t("error"),
            message:
              error instanceof Error ? error.message : t("pageDeletionFailed"),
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
          <Tooltip label={t("backToProject")}>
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
                label={queryProjectDetails.data?.name || t("untitledProject")}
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
                  {queryProjectDetails.data?.name || t("untitledProject")}
                </Title>
              </Tooltip>
            </Skeleton>

            <Skeleton w="fit-content" visible={queryPageDetails.isPending}>
              <Tooltip label={pageName || t("untitledPage")} openDelay={500}>
                <Title
                  style={{
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                  }}
                  order={3}
                >
                  {pageName || t("untitledPage")}
                </Title>
              </Tooltip>
            </Skeleton>
          </Box>

          {/* Actions */}
          <Group gap="xs">
            {/* Undo/Redo buttons */}
            <Tooltip
              label={
                canUndo
                  ? `${t("undo")} (${t("undoShortcut")})`
                  : t("nothingToUndo")
              }
            >
              <ActionIcon
                size="md"
                variant="subtle"
                onClick={undo}
                disabled={!canUndo}
              >
                <IconArrowBackUp size="1rem" />
              </ActionIcon>
            </Tooltip>

            <Tooltip
              label={
                canRedo
                  ? `${t("redo")} (${t("redoShortcut")})`
                  : t("nothingToRedo")
              }
            >
              <ActionIcon
                size="md"
                variant="subtle"
                onClick={redo}
                disabled={!canRedo}
              >
                <IconArrowForwardUp size="1rem" />
              </ActionIcon>
            </Tooltip>

            {/* Save button with indicator */}
            <Tooltip
              label={isDirty ? t("saveChangesHint") : t("allChangesSaved")}
            >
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
                <Tooltip label={t("moreOptions")}>
                  <ActionIcon size="md" variant="subtle">
                    <IconDotsVertical size="1rem" />
                  </ActionIcon>
                </Tooltip>
              </Menu.Target>

              <Menu.Dropdown>
                <Menu.Item
                  leftSection={<IconHistory size="0.875rem" />}
                  onClick={openHistory}
                >
                  {t("history")}
                </Menu.Item>

                <Menu.Item
                  leftSection={<IconPencil size="0.875rem" />}
                  onClick={handleRename}
                >
                  {t("rename")}
                </Menu.Item>

                <Menu.Divider />

                <Menu.Item
                  color="red"
                  leftSection={<IconTrash size="0.875rem" />}
                  onClick={handleDelete}
                >
                  {t("delete")}
                </Menu.Item>
              </Menu.Dropdown>
            </Menu>

            {/* History Drawer */}
            <HistoryDrawer
              opened={historyOpened}
              onClose={closeHistory}
              pageId={pageId}
            />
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
          buttonLabel={t("addComponent")}
          fullWidth
        />
      </Box>
    </Box>
  );
}
