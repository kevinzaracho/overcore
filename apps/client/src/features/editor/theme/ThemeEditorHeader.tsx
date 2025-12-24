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
  IconPinned,
} from "@tabler/icons-react";
import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import { useQueryProjectDetails } from "@features/projects/api/queryProjectDetails";
import { ThemeRename } from "@features/projects/components/ThemeRename";
import { ThemeDelete } from "@features/projects/components/ThemeDelete";
import { useMutationSetCurrentTheme } from "@features/projects/hooks/useCurrentTheme";
import { isOwner, canEdit } from "@shared/roles";
import { ExpandCollapse } from "./components/ExpandCollapse";
import { ThemeHistoryPanel } from "./components/ThemeHistoryPanel";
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

  return (
    <Group display="grid" style={{ gridTemplateColumns: "auto 1fr auto" }}>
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

        {/* History panel */}
        <ThemeHistoryPanel themeId={themeId} projectId={projectId} />

        {queryThemeEditor.isRefetching ? <Loader size="xs" /> : null}

        {isOwner(queryProjectDetails.data?.yourRole) ? (
          <ThemeEditorMenu
            projectId={projectId}
            themeId={themeId}
            themeName={queryThemeEditor.data?.name}
            isActiveTheme={queryProjectDetails.data?.currentTheme?.id === themeId}
            yourRole={queryProjectDetails.data?.yourRole}
            onEditJson={openJsonModal}
            onSetAsActive={() => {
              mutationSetCurrentTheme.mutate({ projectId, themeId });
            }}
            isSettingActive={mutationSetCurrentTheme.isPending}
          />
        ) : null}
      </Group>
    </Group>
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
}: ThemeEditorMenuProps) {
  const { t } = useTranslation("editor");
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
