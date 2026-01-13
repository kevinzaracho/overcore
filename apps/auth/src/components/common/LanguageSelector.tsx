import { Menu, ActionIcon, Tooltip, Group, Text } from "@mantine/core";
import { IconLanguage, IconCheck } from "@tabler/icons-react";
import { useTranslation } from "react-i18next";
import {
  supportedLanguages,
  languageNames,
  changeLanguage,
  getCurrentLanguage,
  type SupportedLanguage,
} from "@lib/i18n";

interface LanguageSelectorProps {
  variant?: "icon" | "full";
}

/**
 * Component to select the app language
 * Can be used in both public (auth) and private (sidebar) areas
 */
export function LanguageSelector({ variant = "icon" }: LanguageSelectorProps) {
  const { t } = useTranslation("common");
  const currentLanguage = getCurrentLanguage();

  const handleLanguageChange = (lng: SupportedLanguage) => {
    void changeLanguage(lng);
  };

  return (
    <Menu position="bottom-end" withinPortal>
      <Menu.Target>
        {variant === "icon" ? (
          <Tooltip label={t("language")}>
            <ActionIcon variant="subtle" color="default" size="lg">
              <IconLanguage size="1.25rem" />
            </ActionIcon>
          </Tooltip>
        ) : (
          <ActionIcon variant="subtle" color="default" size="lg">
            <Group gap="xs">
              <IconLanguage size="1rem" />
              <Text size="sm">{languageNames[currentLanguage]}</Text>
            </Group>
          </ActionIcon>
        )}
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
            {languageNames[lng]}
          </Menu.Item>
        ))}
      </Menu.Dropdown>
    </Menu>
  );
}

export default LanguageSelector;
