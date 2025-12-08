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
} from "@tabler/icons-react";
import { Link, useParams } from "react-router";
import { useTranslation } from "react-i18next";
import { Delete } from "./Delete";
import { ProjectMembers } from "./ProjectMembers";
import { useQueryProjectDetails } from "../api/queryProjectDetails";
import { Rename } from "./Rename";
import { Themes } from "./Themes";
import { PagesSidebar } from "@features/pages/components/pages-sidebar";
import { isOwner } from "@shared/roles";

export function ProjectSidebar() {
  const { t } = useTranslation("projects");
  const { projectId } = useParams();

  const { queryProjectDetails } = useQueryProjectDetails();

  return (
    <ScrollArea w={"100%"} h={"100%"}>
      <Stack p="md" gap="md">
        <Group
          display={"grid"}
          style={{ gridTemplateColumns: "auto 1fr auto" }}
        >
          <Tooltip label={t("backToProjects")}>
            <ActionIcon component={Link} to={"/"} size="md" variant="subtle">
              <IconArrowLeft size={"1rem"} />
            </ActionIcon>
          </Tooltip>

          <Skeleton w={"fit-content"} visible={queryProjectDetails.isPending}>
            <Tooltip
              label={queryProjectDetails.data?.name || t("untitledProject")}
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
                {queryProjectDetails.data?.name || t("untitledProject")}
              </Title>
            </Tooltip>
          </Skeleton>

          <Group gap={"xs"}>
            {queryProjectDetails.isRefetching ? <Loader size={"xs"} /> : null}

            {isOwner(queryProjectDetails.data?.yourRole) ? (
              <Menu>
                <MenuTarget>
                  <Tooltip label={t("moreOptions")}>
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

        <PagesSidebar />

        <Group gap={"xs"}>
          <ThemeIcon variant="transparent" size={"md"}>
            <IconComponents size={"1rem"} />
          </ThemeIcon>

          <Text size="sm" fw={"bold"}>
            {t("components")}
          </Text>
        </Group>
      </Stack>
    </ScrollArea>
  );
}
