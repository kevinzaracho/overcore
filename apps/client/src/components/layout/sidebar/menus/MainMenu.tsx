/**
 * MainMenu - Menu for the home/start page
 *
 * Contains:
 * - Label: "Home menu"
 * - Projects submenu (list of projects)
 * - About
 * - Language submenu
 * - Other submenu (Terms, Privacy, Licenses)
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
  Tooltip,
} from "@mantine/core";
import { modals } from "@mantine/modals";
import {
  IconCheck,
  IconInfoCircle,
  IconLanguage,
  IconLicense,
  IconMenu2,
  IconPlus,
  IconScript,
  IconSettings,
} from "@tabler/icons-react";
import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import { LogoText } from "@features/auth/components/LogoText";
import { openLicensesModal } from "@features/auth/openLicensesModal";
import { TermsOrPrivacy } from "@features/auth/TermsOrPrivacy";
import { useGuestMode } from "@features/auth/hooks/useGuestMode";
import {
  supportedLanguages,
  languageNames,
  changeLanguage,
  getCurrentLanguage,
  type SupportedLanguage,
} from "@lib/i18n";
import { useQueryProjects } from "@features/start/api/queryProjects";
import { openModalNewProject } from "@features/start/components/openModalNewProject";
import { openModalNewLocalProject } from "@features/start/components/openModalNewLocalProject";
import { AboutModalContent } from "../about";
import { openConfigurationModal } from "../openConfigurationModal";

export function MainMenu() {
  const { t } = useTranslation(["sidebar", "auth", "projects"]);
  const { isAuthenticated, isGuestMode } = useGuestMode();
  const currentLanguage = getCurrentLanguage();
  const { queryProjects } = useQueryProjects();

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
      overlayProps: {
        backgroundOpacity: 1,
      },
      title: <LogoText />,
      size: "xl",
      children: <TermsOrPrivacy toLoad="terms" />,
    });
  };

  const openPrivacy = () => {
    modals.open({
      overlayProps: {
        backgroundOpacity: 1,
      },
      title: <LogoText />,
      size: "xl",
      children: <TermsOrPrivacy toLoad="privacy" />,
    });
  };

  const projects = queryProjects.data ?? [];

  return (
    <Menu position="bottom-start" width={220}>
      <MenuTarget>
        <Tooltip label={t("sidebar:openMenu")} openDelay={500}>
          <ActionIcon size="md" variant="subtle">
            <IconMenu2 size="1.25rem" />
          </ActionIcon>
        </Tooltip>
      </MenuTarget>

      <MenuDropdown>
        <MenuLabel>{t("sidebar:homeMenu")}</MenuLabel>

        {/* Projects submenu */}
        <MenuSub>
          <MenuSubTarget>
            <MenuSubItem>{t("projects:projects")}</MenuSubItem>
          </MenuSubTarget>

          <MenuSubDropdown>
            <MenuItem
              onClick={isGuestMode ? openModalNewLocalProject : openModalNewProject}
              leftSection={<IconPlus size="1rem" />}
            >
              {t("projects:createProject")}
            </MenuItem>

            {projects.length > 0 && <MenuDivider />}

            {projects.slice(0, 10).map((project) => (
              <MenuItem
                key={project.id}
                component={Link}
                to={`/project/${project.id}`}
              >
                {project.name}
              </MenuItem>
            ))}

            {projects.length > 10 && (
              <>
                <MenuDivider />
                <MenuItem component={Link} to="/">
                  {t("sidebar:viewAll")}
                </MenuItem>
              </>
            )}

            {projects.length === 0 && (
              <MenuItem disabled>{t("projects:noProjectsYet")}</MenuItem>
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
  );
}
