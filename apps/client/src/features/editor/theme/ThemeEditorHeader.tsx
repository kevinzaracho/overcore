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
import { useDisclosure } from "@mantine/hooks";
import {
  IconArrowBackUp,
  IconArrowForwardUp,
  IconCode,
  IconCopyMinus,
  IconCopyPlus,
  IconDeviceFloppy,
  IconDotsVertical,
  IconHistory,
  IconPinned,
} from "@tabler/icons-react";
import { useTranslation } from "react-i18next";
import { useQueryProjectDetails } from "@features/projects/api/queryProjectDetails";
import { ThemeRename } from "@features/projects/components/ThemeRename";
import { ThemeDelete } from "@features/projects/components/ThemeDelete";
import { useMutationSetCurrentTheme } from "@features/projects/hooks/useCurrentTheme";
import { isOwner, canEdit } from "@shared/roles";
import { HeaderBar } from "@components/common/HeaderBar";
import { GenericHistoryDrawer } from "@components/common/GenericHistoryPanel";
import { useQueryThemeHistory, useMutationRestoreThemeHistory } from "./api/historyApi";
import type { ThemeHistoryEntry } from "@shared/schemas";
import { useThemeEditorContext } from "./hooks/useThemeEditorContext";
import type { ThemeSection } from "./types";

interface ThemeEditorHeaderProps {
  projectId: string;
  themeId: string;
  expandedSections: ThemeSection[];
  onExpandAll: () => void;
  onCollapseAll: () => void;
}

export function ThemeEditorHeader({
  projectId,
  themeId,
  expandedSections,
  onExpandAll,
  onCollapseAll,
}: ThemeEditorHeaderProps) {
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
  const { queryProjectDetails } = useQueryProjectDetails();
  const { mutationSetCurrentTheme } = useMutationSetCurrentTheme();
  const [historyOpened, { open: openHistory, close: closeHistory }] = useDisclosure(false);

  // Config for history drawer
  const historyConfig = {
    entityId: themeId,
    entityIdField: "themeId",
    useQuery: useQueryThemeHistory,
    useRestoreMutation: useMutationRestoreThemeHistory,
    createRestoreParams: (entityId: string, historyId: string) => ({
      themeId: entityId,
      historyId,
    }),
  };

  return (
    <HeaderBar
      back={{
        tooltip: t("backToProject"),
        to: `/project/${projectId}`,
      }}
      subtitle={{
        text: queryProjectDetails.data?.name || t("untitledProject"),
        loading: queryProjectDetails.isPending,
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

      {isOwner(queryProjectDetails.data?.yourRole) ? (
        <ThemeEditorMenu
          projectId={projectId}
          themeId={themeId}
          themeName={queryThemeEditor.data?.name}
          isActiveTheme={
            queryProjectDetails.data?.currentTheme?.id === themeId
          }
          yourRole={queryProjectDetails.data?.yourRole}
          onEditJson={openJsonModal}
          onSetAsActive={() => {
            mutationSetCurrentTheme.mutate({ projectId, themeId });
          }}
          isSettingActive={mutationSetCurrentTheme.isPending}
          expandedSections={expandedSections}
          onExpandAll={onExpandAll}
          onCollapseAll={onCollapseAll}
          disabled={queryThemeEditor.isPending}
          onViewHistory={openHistory}
        />
      ) : null}

      {/* History drawer */}
      <GenericHistoryDrawer<ThemeHistoryEntry, { themeId: string; historyId: string }>
        opened={historyOpened}
        onClose={closeHistory}
        config={historyConfig}
      />
    </HeaderBar>
  );
}

interface ThemeEditorMenuProps {
  projectId: string;
  themeId: string;
  themeName?: string;
  isActiveTheme: boolean;
  yourRole?: string;
  onEditJson: () => void;
  onSetAsActive: () => void;
  isSettingActive: boolean;
  expandedSections: ThemeSection[];
  onExpandAll: () => void;
  onCollapseAll: () => void;
  disabled?: boolean;
  onViewHistory: () => void;
}

function ThemeEditorMenu({
  projectId,
  themeId,
  themeName,
  isActiveTheme,
  yourRole,
  onEditJson,
  onSetAsActive,
  isSettingActive,
  expandedSections,
  onExpandAll,
  onCollapseAll,
  disabled,
  onViewHistory,
}: ThemeEditorMenuProps) {
  const { t } = useTranslation("editor");
  const showCollapseAll = expandedSections.length !== 0;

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

        <MenuItem
          leftSection={<IconHistory size="1rem" />}
          onClick={onViewHistory}
        >
          {t("viewHistory")}
        </MenuItem>

        <MenuDivider />

        <ThemeRename
          themeId={themeId}
          currentName={themeName}
          projectId={projectId}
        />

        <ThemeDelete
          themeId={themeId}
          themeName={themeName}
          projectId={projectId}
          isActiveTheme={isActiveTheme}
        />

        <MenuDivider />

        <MenuItem leftSection={<IconCode size="1rem" />} onClick={onEditJson}>
          {t("editAsJson")}
        </MenuItem>

        <MenuItem
          leftSection={<IconPinned size="1rem" />}
          disabled={!canEdit(yourRole) || isActiveTheme || isSettingActive}
          onClick={onSetAsActive}
        >
          {isActiveTheme ? t("activeTheme") : t("setAsActive")}
        </MenuItem>
      </MenuDropdown>
    </Menu>
  );
}
