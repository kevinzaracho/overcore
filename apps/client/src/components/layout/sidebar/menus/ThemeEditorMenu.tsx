/**
 * ThemeEditorMenu - Menu for theme editor view
 *
 * Contains:
 * - Label: "Theme menu - [theme name]"
 * - Save
 * - History
 * - More submenu (Edit as JSON, Set as active, Rename, Delete)
 * - Collapse all / Expand all
 * - Themes submenu
 * - Pages submenu
 * - About, Language, Other
 */

import {
  ActionIcon,
  Indicator,
  Menu,
  MenuDivider,
  MenuDropdown,
  MenuItem,
  MenuLabel,
  MenuSub,
  MenuSubDropdown,
  MenuSubItem,
  MenuSubTarget,
  MenuTarget,
  Tooltip,
} from "@mantine/core";
import { modals } from "@mantine/modals";
import { useDisclosure } from "@mantine/hooks";
import {
  IconArrowLeft,
  IconCheck,
  IconCode,
  IconColorSwatch,
  IconCopyMinus,
  IconCopyPlus,
  IconDeviceFloppy,
  IconDotsVertical,
  IconEdit,
  IconFile,
  IconHistory,
  IconInfoCircle,
  IconLanguage,
  IconLicense,
  IconMenu2,
  IconPinned,
  IconScript,
  IconTrash,
} from "@tabler/icons-react";
import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import { LogoText } from "@features/auth/components/LogoText";
import { openLicensesModal } from "@features/auth/openLicensesModal";
import { TermsOrPrivacy } from "@features/auth/TermsOrPrivacy";
import { useGuestMode } from "@features/auth/hooks/useGuestMode";
import { useQueryThemes } from "@features/projects/api/queryThemes";
import { useQueryPages } from "@features/pages/api/queryPages";
import { useQueryProjectDetails } from "@features/projects/api/queryProjectDetails";
import {
  supportedLanguages,
  languageNames,
  changeLanguage,
  getCurrentLanguage,
  type SupportedLanguage,
} from "@lib/i18n";
import { AboutModalContent } from "../about";
import { AllThemesModal } from "./AllThemesModal";
import { AllPagesModal } from "./AllPagesModal";

interface ThemeEditorMenuProps {
  projectId: string;
  themeId: string;
  themeName: string;
  isLocalProject?: boolean;
  isActiveTheme?: boolean;
  isDirty?: boolean;
  isSaving?: boolean;
  saveError?: Error | null;
  onSave?: () => void;
  onViewHistory?: () => void;
  onEditJson?: () => void;
  onSetAsActive?: () => void;
  onRename?: () => void;
  onDelete?: () => void;
  onExpandAll?: () => void;
  onCollapseAll?: () => void;
  allExpanded?: boolean;
}

export function ThemeEditorMenu({
  projectId,
  themeId,
  themeName,
  isLocalProject,
  isActiveTheme,
  isDirty,
  isSaving,
  saveError,
  onSave,
  onViewHistory,
  onEditJson,
  onSetAsActive,
  onRename,
  onDelete,
  onExpandAll,
  onCollapseAll,
  allExpanded,
}: ThemeEditorMenuProps) {
  const { t } = useTranslation(["sidebar", "auth", "projects", "pages", "editor", "common"]);
  const { isAuthenticated } = useGuestMode();
  const currentLanguage = getCurrentLanguage();

  const { queryThemes } = useQueryThemes({ projectId });
  const { queryPages } = useQueryPages({ projectId });
  const { queryProjectDetails } = useQueryProjectDetails();

  const [allThemesOpened, { open: openAllThemes, close: closeAllThemes }] = useDisclosure(false);
  const [allPagesOpened, { open: openAllPages, close: closeAllPages }] = useDisclosure(false);

  const handleLanguageChange = (lng: SupportedLanguage) => {
    changeLanguage(lng, isAuthenticated);
  };

  const openModalAbout = () => {
    modals.open({
      modalId: "about-modal",
      centered: true,
      size: "xs",
      withCloseButton: false,
      children: <AboutModalContent />,
      padding: 0,
      radius: "lg",
      styles: { content: { overflow: "hidden" } },
    });
  };

  const openTerms = () => {
    modals.open({
      overlayProps: { backgroundOpacity: 1 },
      title: <LogoText />,
      size: "xl",
      children: <TermsOrPrivacy toLoad="terms" />,
    });
  };

  const openPrivacy = () => {
    modals.open({
      overlayProps: { backgroundOpacity: 1 },
      title: <LogoText />,
      size: "xl",
      children: <TermsOrPrivacy toLoad="privacy" />,
    });
  };

  const themes = queryThemes.data ?? [];
  const pages = queryPages.data ?? [];
  const currentThemeId = queryProjectDetails.data?.currentTheme?.id;
  const localParam = isLocalProject ? "?local=true" : "";

  return (
    <>
      <Menu position="bottom-start" width={220}>
        <MenuTarget>
          <Tooltip label={t("sidebar:openMenu")}>
            <Indicator
              size={8}
              color={saveError ? "red" : isSaving ? "yellow" : isDirty ? "yellow" : "transparent"}
              processing={isSaving}
              disabled={!isDirty && !isSaving && !saveError}
            >
              <ActionIcon size="md" variant="subtle">
                <IconMenu2 size="1.25rem" />
              </ActionIcon>
            </Indicator>
          </Tooltip>
        </MenuTarget>

        <MenuDropdown>
          <MenuLabel>{t("sidebar:themeMenu", { name: themeName })}</MenuLabel>

          {/* Back to project */}
          <MenuItem
            component={Link}
            to={`/project/${projectId}${localParam}`}
            leftSection={<IconArrowLeft size="1rem" />}
          >
            {t("projects:backToProject")}
          </MenuItem>

          <MenuDivider />

          {/* Save */}
          {onSave && (
            <MenuItem
              leftSection={<IconDeviceFloppy size="1rem" />}
              onClick={onSave}
              disabled={!isDirty || isSaving}
              rightSection={isDirty ? "•" : undefined}
            >
              {t("editor:saveChanges")}
            </MenuItem>
          )}

          {/* History */}
          {onViewHistory && (
            <MenuItem
              leftSection={<IconHistory size="1rem" />}
              onClick={onViewHistory}
            >
              {t("editor:history")}
            </MenuItem>
          )}

          {/* More submenu */}
          <MenuSub>
            <MenuSubTarget>
              <MenuSubItem leftSection={<IconDotsVertical size="1rem" />}>
                {t("sidebar:more")}
              </MenuSubItem>
            </MenuSubTarget>

            <MenuSubDropdown>
              {onEditJson && (
                <MenuItem
                  leftSection={<IconCode size="1rem" />}
                  onClick={onEditJson}
                >
                  {t("editor:editAsJson")}
                </MenuItem>
              )}

              {onSetAsActive && !isActiveTheme && (
                <MenuItem
                  leftSection={<IconPinned size="1rem" />}
                  onClick={onSetAsActive}
                >
                  {t("projects:setAsActive")}
                </MenuItem>
              )}

              {onRename && (
                <MenuItem
                  leftSection={<IconEdit size="1rem" />}
                  onClick={onRename}
                >
                  {t("projects:renameTheme")}
                </MenuItem>
              )}

              {onDelete && (
                <MenuItem
                  leftSection={<IconTrash size="1rem" />}
                  color="red"
                  onClick={onDelete}
                >
                  {t("projects:deleteTheme")}
                </MenuItem>
              )}
            </MenuSubDropdown>
          </MenuSub>

          <MenuDivider />

          {/* Collapse/Expand */}
          {allExpanded ? (
            <MenuItem
              leftSection={<IconCopyMinus size="1rem" />}
              onClick={onCollapseAll}
            >
              {t("editor:collapseAll")}
            </MenuItem>
          ) : (
            <MenuItem
              leftSection={<IconCopyPlus size="1rem" />}
              onClick={onExpandAll}
            >
              {t("editor:expandAll")}
            </MenuItem>
          )}

          <MenuDivider />

          {/* Themes submenu */}
          <MenuSub>
            <MenuSubTarget>
              <MenuSubItem leftSection={<IconColorSwatch size="1rem" />}>
                {t("projects:themes")}
              </MenuSubItem>
            </MenuSubTarget>

            <MenuSubDropdown>
              {themes.slice(0, 10).map((theme) => {
                const isCurrentlyEditing = theme.id === themeId;
                const isActive = currentThemeId === theme.id;
                return (
                  <MenuItem
                    key={theme.id}
                    component={Link}
                    to={`/project/${projectId}/theme/${theme.id}${localParam}`}
                    rightSection={
                      isCurrentlyEditing ? (
                        <IconEdit size="0.875rem" />
                      ) : isActive ? (
                        <IconPinned size="0.875rem" />
                      ) : undefined
                    }
                    disabled={isCurrentlyEditing}
                  >
                    {theme.name}
                  </MenuItem>
                );
              })}

              {themes.length > 10 && (
                <>
                  <MenuDivider />
                  <MenuItem onClick={openAllThemes}>
                    {t("sidebar:viewAll")} ({themes.length})
                  </MenuItem>
                </>
              )}
            </MenuSubDropdown>
          </MenuSub>

          {/* Pages submenu */}
          <MenuSub>
            <MenuSubTarget>
              <MenuSubItem leftSection={<IconFile size="1rem" />}>
                {t("pages:pages")}
              </MenuSubItem>
            </MenuSubTarget>

            <MenuSubDropdown>
              {pages.slice(0, 10).map((page) => (
                <MenuItem
                  key={page.id}
                  component={Link}
                  to={`/project/${projectId}/page/${page.id}${localParam}`}
                >
                  {page.name}
                </MenuItem>
              ))}

              {pages.length > 10 && (
                <>
                  <MenuDivider />
                  <MenuItem onClick={openAllPages}>
                    {t("sidebar:viewAll")} ({pages.length})
                  </MenuItem>
                </>
              )}

              {pages.length === 0 && (
                <MenuItem disabled>{t("pages:noPagesYet")}</MenuItem>
              )}
            </MenuSubDropdown>
          </MenuSub>

          <MenuDivider />

          {/* About */}
          <MenuItem
            leftSection={<IconInfoCircle size="1rem" />}
            onClick={openModalAbout}
          >
            {t("sidebar:about")}
          </MenuItem>

          {/* Language submenu */}
          <MenuSub>
            <MenuSubTarget>
              <MenuSubItem leftSection={<IconLanguage size="1rem" />}>
                {t("common:language")}
              </MenuSubItem>
            </MenuSubTarget>

            <MenuSubDropdown>
              {supportedLanguages.map((lng) => (
                <MenuItem
                  key={lng}
                  onClick={() => handleLanguageChange(lng)}
                  leftSection={
                    currentLanguage === lng ? (
                      <IconCheck size="1rem" />
                    ) : (
                      <span style={{ width: "1rem" }} />
                    )
                  }
                >
                  {languageNames[lng]}
                </MenuItem>
              ))}
            </MenuSubDropdown>
          </MenuSub>

          {/* Other submenu */}
          <MenuSub>
            <MenuSubTarget>
              <MenuSubItem>{t("sidebar:other")}</MenuSubItem>
            </MenuSubTarget>

            <MenuSubDropdown>
              <MenuItem leftSection={<IconScript size="1rem" />} onClick={openTerms}>
                {t("auth:termsOfService")}
              </MenuItem>
              <MenuItem leftSection={<IconScript size="1rem" />} onClick={openPrivacy}>
                {t("auth:privacyPolicy")}
              </MenuItem>
              <MenuItem leftSection={<IconLicense size="1rem" />} onClick={openLicensesModal}>
                {t("auth:openSourceLicenses")}
              </MenuItem>
            </MenuSubDropdown>
          </MenuSub>
        </MenuDropdown>
      </Menu>

      {/* All Themes Modal */}
      <AllThemesModal
        opened={allThemesOpened}
        onClose={closeAllThemes}
        projectId={projectId}
        isLocalProject={isLocalProject}
      />

      {/* All Pages Modal */}
      <AllPagesModal
        opened={allPagesOpened}
        onClose={closeAllPages}
        projectId={projectId}
        isLocalProject={isLocalProject}
      />
    </>
  );
}
