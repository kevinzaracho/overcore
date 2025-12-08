import { Alert, Button, ScrollArea, Stack, Text, Title } from "@mantine/core";
import { IconPlus } from "@tabler/icons-react";
import { useTranslation } from "react-i18next";
import { ListProjects } from "./ListProjects";
import { openModalNewProject } from "./openModalNewProject";

export function StartSidebar() {
  const { t } = useTranslation("start");

  return (
    <ScrollArea w={"100%"} h={"100%"}>
      <Stack p="md" gap="md">
        <Title order={2}>{t("welcomeTitle")}</Title>

        <Text size="lg">
          {t("welcomeDescription")}
        </Text>

        <Text size="lg">
          {t("accessMemberProjects")}
        </Text>

        <Alert>
          {t("projectTip")}
        </Alert>

        <Button
          onClick={openModalNewProject}
          fullWidth
          leftSection={<IconPlus size={"1rem"} />}
        >
          {t("createProject")}
        </Button>

        <ListProjects />
      </Stack>
    </ScrollArea>
  );
}
