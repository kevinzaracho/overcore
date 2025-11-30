import {
  ActionIcon,
  Group,
  Loader,
  Menu,
  MenuDropdown,
  MenuTarget,
  ScrollArea,
  Skeleton,
  Stack,
  Text,
  ThemeIcon,
  Title,
  Tooltip,
} from "@mantine/core";
import {
  IconArrowLeft,
  IconComponents,
  IconDotsVertical,
  IconFiles,
} from "@tabler/icons-react";
import { Link, useParams } from "react-router";
import { Delete } from "./Delete";
import { ProjectMembers } from "./ProjectMembers";
import { useQueryProjectDetails } from "./queryProjectDetails";
import { Rename } from "./Rename";
import { Themes } from "./Themes";
import { isOwner } from "@shared/roles";

export function ProjectSidebar() {
  const { projectId } = useParams();

  const { queryProjectDetails } = useQueryProjectDetails();

  return (
    <ScrollArea w={"100%"} h={"100%"}>
      <Stack p="md" gap="md">
        <Group
          display={"grid"}
          style={{ gridTemplateColumns: "auto 1fr auto" }}
        >
          <Tooltip label="Back to projects">
            <ActionIcon component={Link} to={"/"} size="md" variant="subtle">
              <IconArrowLeft size={"1rem"} />
            </ActionIcon>
          </Tooltip>

          <Skeleton w={"fit-content"} visible={queryProjectDetails.isPending}>
            <Tooltip
              label={queryProjectDetails.data?.name || "Untitled Project"}
              openDelay={500}
              disabled={!queryProjectDetails.data}
            >
              <Title
                style={{
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                }}
                order={3}
              >
                {queryProjectDetails.data?.name || "Untitled Project"}
              </Title>
            </Tooltip>
          </Skeleton>

          <Group gap={"xs"}>
            {queryProjectDetails.isRefetching ? <Loader size={"xs"} /> : null}

            {isOwner(queryProjectDetails.data?.yourRole) ? (
              <Menu>
                <MenuTarget>
                  <Tooltip label="More options">
                    <ActionIcon size="md" variant="subtle">
                      <IconDotsVertical size={"1rem"} />
                    </ActionIcon>
                  </Tooltip>
                </MenuTarget>

                <MenuDropdown>
                  <Rename
                    projectId={projectId!}
                    currentName={queryProjectDetails.data?.name}
                  />

                  <Delete
                    projectId={projectId!}
                    projectName={queryProjectDetails.data?.name}
                  />
                </MenuDropdown>
              </Menu>
            ) : null}
          </Group>
        </Group>

        <ProjectMembers />

        <Themes />

        <Group gap={"xs"}>
          <ThemeIcon variant="transparent" size={"md"}>
            <IconComponents size={"1rem"} />
          </ThemeIcon>

          <Text size="sm" fw={"bold"}>
            Components
          </Text>
        </Group>

        <Group gap={"xs"}>
          <ThemeIcon variant="transparent" size={"md"}>
            <IconFiles size={"1rem"} />
          </ThemeIcon>

          <Text size="sm" fw={"bold"}>
            Pages
          </Text>
        </Group>
      </Stack>
    </ScrollArea>
  );
}
