import {
  ActionIcon,
  Box,
  Group,
  Indicator,
  Loader,
  Menu,
  MenuDivider,
  MenuDropdown,
  MenuItem,
  MenuTarget,
  Skeleton,
  Title,
  Tooltip,
} from "@mantine/core";
import {
  IconArrowBackUp,
  IconArrowForwardUp,
  IconArrowLeft,
  IconCode,
  IconDeviceFloppy,
  IconDotsVertical,
  IconPencil,
  IconTrash,
} from "@tabler/icons-react";
import { Link, useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import { modals } from "@mantine/modals";
import { notifications } from "@mantine/notifications";
import { useQueryLocalProject, useMutationDeleteLocalTheme, useMutationUpdateLocalTheme } from "@lib/storage";
import { ExpandCollapse } from "./components/ExpandCollapse";
import { useThemeEditorContext } from "./hooks/useThemeEditorContext";
import type { ThemeSection } from "./types";

interface ThemeEditorHeaderLocalProps {
  projectId: string;
  themeId: string;
  expandedSections: ThemeSection[];
  onExpandAll: () => void;
  onCollapseAll: () => void;
}

export function ThemeEditorHeaderLocal({
  projectId,
  themeId,
  expandedSections,
  onExpandAll,
  onCollapseAll,
}: ThemeEditorHeaderLocalProps) {
  const { t } = useTranslation("editor");
  const { 
    queryThemeEditor, 
    openJsonModal, 
    undo, 
    redo, 
    canUndo, 
    canRedo,
    saveTheme,
    isDirty,
    isSaving,
    saveError,
  } = useThemeEditorContext();
  
  const { data: project, isPending: isProjectPending } = useQueryLocalProject(projectId);

  return (
    <Group display="grid" style={{ gridTemplateColumns: "auto 1fr auto" }}>
      <Tooltip label={t("backToProject")}>
        <ActionIcon
          component={Link}
          to={`/project/${projectId}?local=true`}
          size="md"
          variant="subtle"
        >
          <IconArrowLeft size="1rem" />
        </ActionIcon>
      </Tooltip>

      <Box>
        <Skeleton w="fit-content" visible={isProjectPending}>
          <Tooltip
            label={project?.name || t("untitledProject")}
            openDelay={500}
            disabled={!project}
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
              {project?.name || t("untitledProject")}
            </Title>
          </Tooltip>
        </Skeleton>

        <Skeleton mt={-8} w="fit-content" visible={queryThemeEditor.isPending}>
          <Tooltip
            label={queryThemeEditor.data?.name || t("untitledTheme")}
            openDelay={500}
            disabled={!queryThemeEditor.data}
          >
            <Title
              style={{
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
                overflow: "hidden",
              }}
              order={3}
            >
              {queryThemeEditor.data?.name || t("untitledTheme")}
            </Title>
          </Tooltip>
        </Skeleton>
      </Box>

      <Group gap="xs">
        <ExpandCollapse
          disabled={queryThemeEditor.isPending}
          expandedSections={expandedSections}
          onExpandAll={onExpandAll}
          onCollapseAll={onCollapseAll}
        />

        {/* Undo/Redo buttons */}
        {canUndo && (
          <Tooltip label={t("undoAction")}>
            <ActionIcon
              variant="default"
              size="md"
              onClick={undo}
              disabled={queryThemeEditor.isPending}
              aria-label={t("undoAction")}
            >
              <IconArrowBackUp size={16} />
            </ActionIcon>
          </Tooltip>
        )}

        {canRedo && (
          <Tooltip label={t("redoAction")}>
            <ActionIcon
              variant="default"
              size="md"
              onClick={redo}
              disabled={queryThemeEditor.isPending}
              aria-label={t("redoAction")}
            >
              <IconArrowForwardUp size={16} />
            </ActionIcon>
          </Tooltip>
        )}

        {/* Save button */}
        <Tooltip label={isDirty ? t("saveChanges") : t("allChangesSaved")}>
          <Indicator
            size={8}
            offset={4}
            position="bottom-end"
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
              variant="default"
              onClick={() => void saveTheme()}
              disabled={!isDirty || isSaving || queryThemeEditor.isPending}
              loading={isSaving}
              aria-label={t("saveChanges")}
            >
              <IconDeviceFloppy size={16} />
            </ActionIcon>
          </Indicator>
        </Tooltip>

        {queryThemeEditor.isRefetching ? <Loader size="xs" /> : null}

        <ThemeEditorMenuLocal
          projectId={projectId}
          themeId={themeId}
          themeName={queryThemeEditor.data?.name}
          onEditJson={openJsonModal}
        />
      </Group>
    </Group>
  );
}

interface ThemeEditorMenuLocalProps {
  projectId: string;
  themeId: string;
  themeName?: string;
  onEditJson: () => void;
}

function ThemeEditorMenuLocal({
  projectId,
  themeId,
  themeName,
  onEditJson,
}: ThemeEditorMenuLocalProps) {
  const { t } = useTranslation("editor");
  const { t: tProjects } = useTranslation("projects");
  const navigate = useNavigate();
  const deleteMutation = useMutationDeleteLocalTheme();
  const updateMutation = useMutationUpdateLocalTheme();

  const handleRename = () => {
    const newName = window.prompt(tProjects("enterNewName"), themeName);
    if (newName && newName.trim() && newName !== themeName) {
      updateMutation.mutate(
        { projectId, themeId, data: { name: newName.trim() } },
        {
          onSuccess: () => {
            notifications.show({
              title: tProjects("success"),
              message: tProjects("themeRenamed"),
              color: "green",
            });
          },
        }
      );
    }
  };

  const handleDelete = () => {
    modals.openConfirmModal({
      title: tProjects("deleteTheme"),
      children: tProjects("areYouSureDeleteTheme", { name: themeName }),
      labels: { confirm: tProjects("delete"), cancel: tProjects("cancel") },
      confirmProps: { color: "red" },
      onConfirm: () => {
        deleteMutation.mutate(
          { projectId, themeId },
          {
            onSuccess: () => {
              navigate(`/project/${projectId}?local=true`);
              notifications.show({
                title: tProjects("success"),
                message: tProjects("themeDeleted"),
                color: "green",
              });
            },
          }
        );
      },
    });
  };

  return (
    <Menu>
      <MenuTarget>
        <Tooltip label={t("moreOptions")}>
          <ActionIcon size="md" variant="subtle">
            <IconDotsVertical size="1rem" />
          </ActionIcon>
        </Tooltip>
      </MenuTarget>

      <MenuDropdown>
        <MenuItem 
          leftSection={<IconPencil size="1rem" />} 
          onClick={handleRename}
        >
          {tProjects("rename")}
        </MenuItem>

        <MenuItem 
          color="red"
          leftSection={<IconTrash size="1rem" />} 
          onClick={handleDelete}
        >
          {tProjects("delete")}
        </MenuItem>

        <MenuDivider />

        <MenuItem leftSection={<IconCode size="1rem" />} onClick={onEditJson}>
          {t("editAsJson")}
        </MenuItem>
      </MenuDropdown>
    </Menu>
  );
}
