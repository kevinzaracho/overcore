import { Avatar, Group, Skeleton, Text } from "@mantine/core";
import { useQueryProjectDetails } from "../api/queryProjectDetails";

export function ProjectMembersList() {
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
        You're working solo for now, but you can invite your team whenever
        you're ready.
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
