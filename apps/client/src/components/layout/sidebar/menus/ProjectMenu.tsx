/**
 * ProjectMenu - Menu for project view
 *
 * Contains:
 * - Label: "Project menu"
 * - Rename
 * - Delete
 * - Themes submenu (create + list up to 10 + view all)
 * - Pages submenu (similar)
 * - About, Language, Other
 */

import {
  ActionIcon,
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
  IconArrowLeft,
  IconCheck,
  IconColorSwatch,
  IconEdit,
  IconFile,
  IconInfoCircle,
  IconLanguage,
  IconLicense,
  IconMenu2,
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
import { openModalCreateTheme } from "@features/projects/components/openModalCreateTheme";
import { openModalCreatePage } from "@features/pages/components/openModalCreatePage";
import { openModalRenameTheme } from "@features/projects/components/openModalRenameTheme";
import { openModalDeleteTheme } from "@features/projects/components/openModalDeleteTheme";
import { openModalSetActiveTheme } from "@features/projects/components/openModalSetActiveTheme";
import { openModalRenamePage } from "@features/pages/components/openModalRenamePage";
import { openModalDeletePage } from "@features/pages/components/openModalDeletePage";

interface ProjectMenuProps {
  projectId: string;
  projectName?: string;
  isLocalProject?: boolean;
  onRename?: () => void;
  onDelete?: () => void;
}

export function ProjectMenu({
  projectId,
  projectName,
  isLocalProject,
  onRename,
  onDelete,
}: ProjectMenuProps) {
  const { t } = useTranslation(["sidebar", "auth", "projects", "pages", "common"]);
  const { isAuthenticated } = useGuestMode();
  const currentLanguage = getCurrentLanguage();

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
      styles: {
        content: {
          overflow: "hidden",
        },
      },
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
            <ActionIcon size="md" variant="subtle">
              <IconMenu2 size="1.25rem" />
            </ActionIcon>
          </Tooltip>
        </MenuTarget>

        <MenuDropdown>
          <MenuLabel>{t("sidebar:projectMenu", { name: projectName ?? t("projects:untitledProject") })}</MenuLabel>

          {/* Back to home */}
          <MenuItem
            component={Link}
            to="/"
            leftSection={<IconArrowLeft size="1rem" />}
          >
            {t("sidebar:goToStartPage")}
          </MenuItem>

          <MenuDivider />

          {/* Rename */}
          {onRename && (
            <MenuItem leftSection={<IconEdit size="1rem" />} onClick={onRename}>
              {t("projects:renameProject")}
            </MenuItem>
          )}

          {/* Delete */}
          {onDelete && (
            <MenuItem
              leftSection={<IconTrash size="1rem" />}
              color="red"
              onClick={onDelete}
            >
              {t("projects:deleteProject")}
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
              <MenuItem
                leftSection={<IconPlus size="1rem" />}
                onClick={() => openModalCreateTheme(projectId, isLocalProject)}
              >
                {t("projects:createTheme")}
              </MenuItem>

              {themes.length > 0 && <MenuDivider />}

              {themes.slice(0, 10).map((theme) => (
                <MenuSub key={theme.id}>
                  <MenuSubTarget>
                    <MenuSubItem
                      leftSection={
                        currentThemeId === theme.id ? (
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
                    >
                      {t("projects:edit")}
                    </MenuItem>
                    <MenuItem 
                      disabled={currentThemeId === theme.id}
                      onClick={() => openModalSetActiveTheme(theme.id, theme.name, projectId)}
                    >
                      {t("projects:setAsActive")}
                    </MenuItem>
                    <MenuItem onClick={() => openModalRenameTheme(theme.id, theme.name, projectId)}>
                      {t("projects:renameTheme")}
                    </MenuItem>
                    <MenuItem 
                      color="red"
                      onClick={() => openModalDeleteTheme(theme.id, theme.name, projectId, currentThemeId === theme.id)}
                    >
                      {t("projects:deleteTheme")}
                    </MenuItem>
                  </MenuSubDropdown>
                </MenuSub>
              ))}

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
              <MenuItem
                leftSection={<IconScript size="1rem" />}
                onClick={openTerms}
              >
                {t("auth:termsOfService")}
              </MenuItem>

              <MenuItem
                leftSection={<IconScript size="1rem" />}
                onClick={openPrivacy}
              >
                {t("auth:privacyPolicy")}
              </MenuItem>

              <MenuItem
                leftSection={<IconLicense size="1rem" />}
                onClick={openLicensesModal}
              >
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
