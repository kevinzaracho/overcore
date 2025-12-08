import { Group, Stack, Text, ThemeIcon } from "@mantine/core";
import { IconUsers } from "@tabler/icons-react";
import { useTranslation } from "react-i18next";
import { MembersInvite } from "./MembersInvite";
import { ProjectMembersList } from "./ProjectMembersList";
import { useQueryProjectDetails } from "../api/queryProjectDetails";

export function ProjectMembers() {
  const { t } = useTranslation("projects");
  const { queryProjectDetails } = useQueryProjectDetails();

  return (
    <Stack gap={"xs"}>
      <Group justify="space-between">
        <Group gap={"xs"}>
          <ThemeIcon variant="transparent" size={"md"}>
            <IconUsers size={"1rem"} />
          </ThemeIcon>

          <Text size="sm" fw={"bold"}>
            {t("members")}
          </Text>
        </Group>

        {queryProjectDetails.data?.yourRole === "owner" ? (
          <MembersInvite />
        ) : null}
      </Group>

      <ProjectMembersList />
    </Stack>
  );
}
