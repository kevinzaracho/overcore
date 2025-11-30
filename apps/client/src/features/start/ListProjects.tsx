import {
  ActionIcon,
  Badge,
  Button,
  Group,
  Loader,
  Menu,
  MenuDropdown,
  MenuTarget,
  Paper,
  Skeleton,
  Stack,
  Text,
  Tooltip,
} from "@mantine/core";
import { IconDotsVertical } from "@tabler/icons-react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router";
import { Delete } from "../projects/Delete";
import { Rename } from "../projects/Rename";
import type { ProjectListItem } from "@shared/types";

export function ListProjects() {
  const queryList = useQuery({
    queryKey: ["projects/list"],
    queryFn: async () => {
      const response = await fetch(
        import.meta.env.VITE_API_URL + "/projects/list",
        {
          credentials: "include",
        }
      );
      if (!response.ok) {
        throw new Error("Network response was not ok");
      }

      const json = (await response.json()) as ProjectListItem[];

      return json;
    },
  });

  return (
    <Stack gap={"xs"}>
      <Group gap={"xs"}>
        <Text size="sm" fw={"bold"}>
          Projects
        </Text>

        {queryList.isFetching ? <Loader size={"xs"} /> : null}
      </Group>

      {queryList.isPending ? skeletonCards : null}

      {queryList.data?.map((project) => {
        return <Project key={project.id} project={project} />;
      })}

      {queryList.data?.length === 0 ? (
        <Text c={"dimmed"}>You have no projects yet.</Text>
      ) : null}
    </Stack>
  );
}

function formatRelativeDate(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;

  return date.toLocaleDateString();
}

function Project({ project }: { project: ProjectListItem }) {
  return (
    <Paper p={"sm"} shadow="xs">
      <Group
        display={"grid"}
        gap={"xs"}
        style={{ gridTemplateColumns: "1fr auto" }}
      >
        <Stack gap={"0.25rem"} style={{ overflow: "hidden" }}>
          <Group gap="xs" wrap="nowrap">
            <Tooltip label={project.name} openDelay={500} position="top-start">
              <Text
                size="sm"
                fw={"bold"}
                style={{
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                }}
              >
                {project.name}
              </Text>
            </Tooltip>

            <Badge size="xs" variant="light" style={{ flexShrink: 0 }}>
              {project.yourRole}
            </Badge>
          </Group>

          <Text size="xs" c="dimmed">
            Updated {formatRelativeDate(project.updatedAt)}
          </Text>
        </Stack>

        <Group gap="xs">
          <Menu>
            <MenuTarget>
              <Tooltip label="More options">
                <ActionIcon variant="subtle" size="sm">
                  <IconDotsVertical size="1rem" />
                </ActionIcon>
              </Tooltip>
            </MenuTarget>

            <MenuDropdown>
              <Rename projectId={project.id} currentName={project.name} />
              <Delete projectId={project.id} projectName={project.name} />
            </MenuDropdown>
          </Menu>

          <Button size="xs" component={Link} to={`/project/${project.id}`}>
            Open
          </Button>
        </Group>
      </Group>
    </Paper>
  );
}

const skeletonCards = Array.from({ length: 3 }).map((_, index) => (
  <SkeletonCard key={index} />
));

function SkeletonCard() {
  return (
    <Paper p={"sm"}>
      <Group
        display={"grid"}
        gap={"xs"}
        style={{ gridTemplateColumns: "1fr auto" }}
      >
        <Stack gap={"0.25rem"} style={{ overflow: "hidden" }}>
          <Skeleton w={"fit-content"}>
            <Group gap="xs" wrap="nowrap">
              <Text size="sm" fw={"bold"}>
                project.name
              </Text>
              <Badge size="xs" variant="light">
                role
              </Badge>
            </Group>
          </Skeleton>

          <Skeleton w={"fit-content"}>
            <Text size="xs">Updated 2h ago</Text>
          </Skeleton>
        </Stack>

        <Skeleton w={"fit-content"}>
          <Button size="xs">Open</Button>
        </Skeleton>
      </Group>
    </Paper>
  );
}
