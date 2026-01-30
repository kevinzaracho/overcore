/**
 * Language Menu Component
 * 
 * Dropdown menu to select the app language.
 */

import { ActionIcon, Menu, Text, Tooltip } from "@mantine/core";
import { IconCheck, IconLanguage } from "@tabler/icons-react";
import { useTranslation } from "react-i18next";
import {
  changeLanguage,
  getCurrentLanguage,
  supportedLanguages,
  languageNames,
  type SupportedLanguage,
} from "@/shared/lib/i18n";

export interface LanguageMenuProps {
  /** Color of the icon (e.g., "white" for transparent headers) */
  iconColor?: string;
}

export function LanguageMenu({ iconColor }: LanguageMenuProps = {}) {
  const { t } = useTranslation("common");
  const currentLanguage = getCurrentLanguage();

  const handleLanguageChange = (lng: SupportedLanguage) => {
    changeLanguage(lng);
  };

  return (
    <Menu position="bottom-end" withinPortal>
      <Menu.Target>
        <Tooltip label={t("language")}>
          <ActionIcon
            variant="subtle"
            color="default"
            size="lg"
            style={{ color: iconColor }}
          >
            <IconLanguage size="1.25rem" />
          </ActionIcon>
        </Tooltip>
      </Menu.Target>

      <Menu.Dropdown>
        <Menu.Label>{t("language")}</Menu.Label>
        {supportedLanguages.map((lng) => (
          <Menu.Item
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
            <Text size="sm">{languageNames[lng]}</Text>
          </Menu.Item>
        ))}
      </Menu.Dropdown>
    </Menu>
  );
}
