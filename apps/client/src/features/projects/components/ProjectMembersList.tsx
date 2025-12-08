import { Avatar, Group, Skeleton, Text } from "@mantine/core";
import { useTranslation } from "react-i18next";
import { useQueryProjectDetails } from "../api/queryProjectDetails";

export function ProjectMembersList() {
  const { t } = useTranslation("projects");
  const { queryProjectDetails } = useQueryProjectDetails();

  if (queryProjectDetails.isPending) {
    return (
      <Group gap={"0.25rem"} justify="center">
        {Array.from({ length: 8 }).map((_, index) => (
          <Skeleton key={index} circle width={16 * 2} height={16 * 2} />
        ))}
      </Group>
    );
  }

  const members = queryProjectDetails.data?.members || [];

  if (members.length === 0) {
    return (
      <Text size="sm" c="dimmed">
        {t("workingSolo")}
      </Text>
    );
  }

  return (
    <Group gap={"0.25rem"} justify="center">
      {members.map((member) => {
        return (
          <Avatar
            key={member.username}
            size={16 * 2}
            variant="light"
            radius="xl"
            src={member.avatarUrl}
            name={member.username}
            color="initials"
          />
        );
      })}
    </Group>
  );
}
