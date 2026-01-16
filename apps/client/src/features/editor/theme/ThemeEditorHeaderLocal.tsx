import {
  ActionIcon,
  Indicator,
  Loader,
  Menu,
  MenuDivider,
  MenuDropdown,
  MenuItem,
  MenuTarget,
  Tooltip,
} from "@mantine/core";
import {
  IconArrowBackUp,
  IconArrowForwardUp,
  IconCode,
  IconCopyMinus,
  IconCopyPlus,
  IconDeviceFloppy,
  IconDotsVertical,
  IconPencil,
  IconTrash,
} from "@tabler/icons-react";
import { useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import { modals } from "@mantine/modals";
import { notifications } from "@mantine/notifications";
import { useQueryLocalProject, useMutationDeleteLocalTheme, useMutationUpdateLocalTheme } from "@lib/storage";
import { HeaderBar } from "@components/common/HeaderBar";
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
    <HeaderBar
      back={{
        tooltip: t("backToProject"),
        to: `/project/${projectId}?local=true`,
      }}
      subtitle={{
        text: project?.name || t("untitledProject"),
        loading: isProjectPending,
      }}
      title={{
        text: queryThemeEditor.data?.name || t("untitledTheme"),
        loading: queryThemeEditor.isPending,
      }}
    >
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
        expandedSections={expandedSections}
        onExpandAll={onExpandAll}
        onCollapseAll={onCollapseAll}
        disabled={queryThemeEditor.isPending}
      />
    </HeaderBar>
  );
}

interface ThemeEditorMenuLocalProps {
  projectId: string;
  themeId: string;
  themeName?: string;
  onEditJson: () => void;
  expandedSections: ThemeSection[];
  onExpandAll: () => void;
  onCollapseAll: () => void;
  disabled?: boolean;
}

function ThemeEditorMenuLocal({
  projectId,
  themeId,
  themeName,
  onEditJson,
  expandedSections,
  onExpandAll,
  onCollapseAll,
  disabled,
}: ThemeEditorMenuLocalProps) {
  const { t } = useTranslation("editor");
  const { t: tProjects } = useTranslation("projects");
  const navigate = useNavigate();
  const deleteMutation = useMutationDeleteLocalTheme();
  const updateMutation = useMutationUpdateLocalTheme();
  const showCollapseAll = expandedSections.length !== 0;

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
          leftSection={showCollapseAll ? <IconCopyMinus size="1rem" /> : <IconCopyPlus size="1rem" />}
          disabled={disabled}
          onClick={showCollapseAll ? onCollapseAll : onExpandAll}
        >
          {showCollapseAll ? t("collapseAll") : t("expandAll")}
        </MenuItem>

        <MenuDivider />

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
