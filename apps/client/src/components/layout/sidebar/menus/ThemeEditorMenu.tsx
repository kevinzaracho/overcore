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
 * 
 * This component uses useThemeEditorMenuActions to get state and actions
 * from the Zustand store, allowing it to work independently of ThemeEditorContext.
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
  ThemeIcon,
  Tooltip,
} from "@mantine/core";
import { modals } from "@mantine/modals";
import { useDisclosure } from "@mantine/hooks";
import {
  IconArrowBackUp,
  IconArrowForwardUp,
  IconArrowLeft,
  IconCheck,
  IconColorSwatch,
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
  IconPlus,
  IconScript,
  IconSettings,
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
import { useQueryLocalThemes, useQueryLocalPages } from "@lib/storage";
import {
  supportedLanguages,
  languageNames,
  changeLanguage,
  getCurrentLanguage,
  type SupportedLanguage,
} from "@lib/i18n";
import { AboutModalContent } from "../about";
import { openConfigurationModal } from "../openConfigurationModal";
import { AllThemesModal } from "./AllThemesModal";
import { AllPagesModal } from "./AllPagesModal";
import { useThemeEditorMenuActions } from "./useThemeEditorMenuActions";
import { openModalRenameTheme } from "@features/projects/components/openModalRenameTheme";
import { openModalDeleteTheme } from "@features/projects/components/openModalDeleteTheme";
import { openModalSetActiveTheme } from "@features/projects/components/openModalSetActiveTheme";
import { openModalCreateTheme } from "@features/projects/components/openModalCreateTheme";
import { openModalRenamePage } from "@features/pages/components/openModalRenamePage";
import { openModalCreatePage } from "@features/pages/components/openModalCreatePage";
import { openModalDeletePage } from "@features/pages/components/openModalDeletePage";

interface ThemeEditorMenuProps {
  projectId: string;
  themeId: string;
  themeName: string;
  isLocalProject?: boolean;
}

export function ThemeEditorMenu({
  projectId,
  themeId,
  themeName,
  isLocalProject,
}: ThemeEditorMenuProps) {
  const { t } = useTranslation(["sidebar", "auth", "projects", "pages", "editor", "common"]);
  const { isAuthenticated } = useGuestMode();
  const currentLanguage = getCurrentLanguage();

  // Get state and actions from the hook (reads from Zustand store)
  const {
    isDirty,
    isSaving,
    saveError,
    isActiveTheme,
    canUndo,
    canRedo,
    saveTheme,
    undo,
    redo,
    setAsActive,
    handleRename,
    handleDelete,
    openHistory,
    HistoryDrawer,
  } = useThemeEditorMenuActions({ projectId, themeId, themeName, isLocalProject });

  const { queryThemes } = useQueryThemes({ projectId });
  const { queryPages } = useQueryPages({ projectId });
  const { queryProjectDetails } = useQueryProjectDetails();
  const queryLocalThemes = useQueryLocalThemes(isLocalProject ? projectId : null);
  const queryLocalPages = useQueryLocalPages(isLocalProject ? projectId : null);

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

  const themes = isLocalProject ? (queryLocalThemes.data ?? []) : (queryThemes.data ?? []);
  const pages = isLocalProject ? (queryLocalPages.data ?? []) : (queryPages.data ?? []);
  const currentThemeId = isLocalProject ? undefined : queryProjectDetails.data?.currentTheme?.id;
  const localParam = isLocalProject ? "?local=true" : "";

  return (
    <>
      <Menu position="bottom-start" width={220}>
        <MenuTarget>
          <Tooltip label={t("sidebar:openMenu")} openDelay={500}>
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
          <MenuItem
            leftSection={<IconDeviceFloppy size="1rem" />}
            onClick={saveTheme}
            disabled={!isDirty || isSaving || isLocalProject}
            rightSection={isDirty ? "•" : undefined}
          >
            {t("editor:saveChanges")}
          </MenuItem>

          {/* Undo */}
          <MenuItem
            leftSection={<IconArrowBackUp size="1rem" />}
            onClick={undo}
            disabled={!canUndo}
          >
            {t("editor:undo")}
          </MenuItem>

          {/* Redo */}
          <MenuItem
            leftSection={<IconArrowForwardUp size="1rem" />}
            onClick={redo}
            disabled={!canRedo}
          >
            {t("editor:redo")}
          </MenuItem>

          {/* History */}
          <MenuItem
            leftSection={<IconHistory size="1rem" />}
            onClick={openHistory}
            disabled={isLocalProject}
          >
            {t("editor:history")}
          </MenuItem>

          {/* More submenu */}
          <MenuSub>
            <MenuSubTarget>
              <MenuSubItem leftSection={<IconDotsVertical size="1rem" />}>
                {t("sidebar:more")}
              </MenuSubItem>
            </MenuSubTarget>

            <MenuSubDropdown>
              <MenuItem
                leftSection={<IconPinned size="1rem" />}
                onClick={setAsActive}
                disabled={isActiveTheme || isLocalProject}
              >
                {t("projects:setAsActive")}
              </MenuItem>

              <MenuItem
                leftSection={<IconEdit size="1rem" />}
                onClick={handleRename}
              >
                {t("projects:renameTheme")}
              </MenuItem>

              <MenuItem
                leftSection={<IconTrash size="1rem" />}
                color="red"
                onClick={handleDelete}
              >
                {t("projects:deleteTheme")}
              </MenuItem>
            </MenuSubDropdown>
          </MenuSub>

          <MenuDivider />

          {/* Themes submenu */}
          <MenuSub>
            <MenuSubTarget>
              <MenuSubItem leftSection={<IconColorSwatch size="1rem" />}>
                {t("projects:themes")}
              </MenuSubItem>
            </MenuSubTarget>

            <MenuSubDropdown>
              <MenuItem
                leftSection={<IconPlus size="1rem" />}
                onClick={() => openModalCreateTheme(projectId, isLocalProject)}
              >
                {t("projects:createTheme")}
              </MenuItem>

              {themes.length > 0 && <MenuDivider />}

              {themes.slice(0, 10).map((theme) => {
                const isCurrentlyEditing = theme.id === themeId;
                const isActive = currentThemeId === theme.id;
                return (
                  <MenuSub key={theme.id}>
                    <MenuSubTarget>
                      <MenuSubItem
                        leftSection={
                          isCurrentlyEditing || isActive ? (
                            <ThemeIcon variant="filled" size="0.5rem" radius="100%" />
                          ) : undefined
                        }
                      >
                        {theme.name}
                      </MenuSubItem>
                    </MenuSubTarget>

                    <MenuSubDropdown>
                      <MenuItem
                        component={Link}
                        to={`/project/${projectId}/editor/theme/${theme.id}${localParam}`}
                        disabled={isCurrentlyEditing}
                      >
                        {t("projects:edit")}
                      </MenuItem>
                      <MenuItem
                        disabled={isActive}
                        onClick={() => openModalSetActiveTheme(theme.id, theme.name, projectId)}
                      >
                        {t("projects:setAsActive")}
                      </MenuItem>
                      <MenuItem onClick={() => openModalRenameTheme(theme.id, theme.name, projectId)}>
                        {t("projects:renameTheme")}
                      </MenuItem>
                      <MenuItem
                        color="red"
                        onClick={() => openModalDeleteTheme(theme.id, theme.name, projectId, isActive)}
                      >
                        {t("projects:deleteTheme")}
                      </MenuItem>
                    </MenuSubDropdown>
                  </MenuSub>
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

              {themes.length === 0 && (
                <MenuItem disabled>{t("projects:noThemesYet")}</MenuItem>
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
              <MenuItem
                leftSection={<IconPlus size="1rem" />}
                onClick={() => openModalCreatePage(projectId, isLocalProject)}
              >
                {t("pages:createPage")}
              </MenuItem>

              {pages.length > 0 && <MenuDivider />}

              {pages.slice(0, 10).map((page) => (
                <MenuSub key={page.id}>
                  <MenuSubTarget>
                    <MenuSubItem>{page.name}</MenuSubItem>
                  </MenuSubTarget>

                  <MenuSubDropdown>
                    <MenuItem
                      component={Link}
                      to={`/project/${projectId}/page/${page.id}${localParam}`}
                    >
                      {t("pages:open")}
                    </MenuItem>
                    <MenuItem onClick={() => openModalRenamePage(page.id, page.name, projectId)}>
                      {t("pages:renamePage")}
                    </MenuItem>
                    <MenuItem
                      color="red"
                      onClick={() => openModalDeletePage(page.id, page.name, projectId)}
                    >
                      {t("pages:deletePage")}
                    </MenuItem>
                  </MenuSubDropdown>
                </MenuSub>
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

          {/* Configuration */}
          <MenuItem
            leftSection={<IconSettings size="1rem" />}
            onClick={openConfigurationModal}
          >
            {t("sidebar:configuration")}
          </MenuItem>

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

      {/* History Drawer */}
      <HistoryDrawer />
    </>
  );
}
