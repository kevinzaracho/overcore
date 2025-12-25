import { Alert, Button, ScrollArea, Stack, Text, Title } from "@mantine/core";
import { IconPlus } from "@tabler/icons-react";
import { useTranslation } from "react-i18next";
import { useGuestMode } from "@features/auth/hooks/useGuestMode";
import { GuestWarningBanner } from "@components/layout/sidebar/GuestWarningBanner";
import { ListProjects } from "./ListProjects";
import { openModalNewProject } from "./openModalNewProject";
import { openModalNewLocalProject } from "./openModalNewLocalProject";

export function StartSidebar() {
  const { t } = useTranslation("start");
  const { isGuestMode, isAuthenticated } = useGuestMode();

  return (
    <ScrollArea w={"100%"} h={"100%"}>
      <Stack p="md" gap="md">
        <Title order={2}>{t("welcomeTitle")}</Title>

        <Text size="lg">
          {t("welcomeDescription")}
        </Text>

        {isAuthenticated && (
          <Text size="lg">
            {t("accessMemberProjects")}
          </Text>
        )}

        <Alert color={isGuestMode ? "orange" : undefined}>
          {isGuestMode ? t("projectTipGuest") : t("projectTip")}
        </Alert>

        {/* Show guest warning banner */}
        <GuestWarningBanner />

        <Button
          onClick={isGuestMode ? openModalNewLocalProject : openModalNewProject}
          fullWidth
          leftSection={<IconPlus size={"1rem"} />}
          color={isGuestMode ? "orange" : undefined}
        >
          {t("createProject")}
        </Button>

        <ListProjects />
      </Stack>
    </ScrollArea>
  );
}
