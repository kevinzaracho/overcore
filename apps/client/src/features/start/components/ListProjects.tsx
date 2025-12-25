import { useGuestMode } from "@features/auth/hooks/useGuestMode";
import { Delete } from "@features/projects/components/Delete";
import { DeleteLocal } from "@features/projects/components/DeleteLocal";
import { Rename } from "@features/projects/components/Rename";
import { RenameLocal } from "@features/projects/components/RenameLocal";
import { UploadToCloud } from "@features/projects/components/UploadToCloud";
import { apiGet } from "@lib/api/api-client";
import { useQueryLocalProjects, type LocalProjectListItem } from "@lib/storage";
import {
  ActionIcon,
  Badge,
  Button,
  Group,
  Loader,
  Menu,
  MenuDivider,
  MenuDropdown,
  MenuTarget,
  Paper,
  Skeleton,
  Stack,
  Text,
  Tooltip,
} from "@mantine/core";
import type { ProjectListItem } from "@shared/types";
import { formatRelativeDate } from "@shared/utils";
import {
  IconCloud,
  IconDeviceDesktop,
  IconDotsVertical,
} from "@tabler/icons-react";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";

export function ListProjects() {
  const { t } = useTranslation("start");
  const { isGuestMode, isAuthenticated } = useGuestMode();

  // Remote projects (only if authenticated)
  const queryList = useQuery({
    queryKey: ["projects/list"],
    queryFn: () => apiGet<ProjectListItem[]>("/projects/list"),
    enabled: isAuthenticated,
  });

  // Local projects (always available)
  const { data: localProjects, isFetching: isLocalFetching } =
    useQueryLocalProjects();

  return (
    <Stack gap={"xs"}>
      {/* Show remote projects if authenticated */}
      {isAuthenticated && (
        <>
          <Group gap={"xs"}>
            <IconCloud size="1rem" />
            <Text size="sm" fw={"bold"}>
              {t("projects")}
            </Text>
            {queryList.isFetching ? <Loader size={"xs"} /> : null}
          </Group>

          {queryList.isPending ? skeletonCards : null}

          {queryList.data?.map((project) => (
            <Project key={project.id} project={project} />
          ))}

          {queryList.data?.length === 0 && (
            <Text c={"dimmed"}>{t("noProjectsYet")}</Text>
          )}
        </>
      )}

      {/* Show local projects section - always available */}
      {(localProjects?.length ?? 0) > 0 || isGuestMode ? (
        <>
          <Group gap={"xs"} mt={isAuthenticated ? "md" : undefined}>
            <IconDeviceDesktop size="1rem" />
            <Text size="sm" fw={"bold"}>
              {t("localProjects")}
            </Text>
            {isLocalFetching ? <Loader size={"xs"} /> : null}
          </Group>

          {localProjects?.map((project) => (
            <LocalProject
              key={project.id}
              project={project}
              isAuthenticated={isAuthenticated}
            />
          ))}

          {localProjects?.length === 0 && (
            <Text c={"dimmed"} size="sm">
              {t("noLocalProjectsYet")}
            </Text>
          )}
        </>
      ) : null}
    </Stack>
  );
}

function LocalProject({
  project,
  isAuthenticated,
}: {
  project: LocalProjectListItem;
  isAuthenticated: boolean;
}) {
  const { t } = useTranslation("start");

  return (
    <Paper
      p={"sm"}
      shadow="xs"
      withBorder
      style={{ borderColor: "var(--mantine-color-orange-4)" }}
    >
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

            <Badge
              size="xs"
              variant="light"
              color="orange"
              style={{ flexShrink: 0 }}
            >
              local
            </Badge>
          </Group>

          <Text size="xs" c="dimmed">
            Updated {formatRelativeDate(project.updatedAt)}
          </Text>
        </Stack>

        <Group gap="xs">
          <Menu>
            <MenuTarget>
              <Tooltip label={t("moreOptions")}>
                <ActionIcon variant="subtle" size="sm">
                  <IconDotsVertical size="1rem" />
                </ActionIcon>
              </Tooltip>
            </MenuTarget>

            <MenuDropdown>
              {isAuthenticated && (
                <>
                  <UploadToCloud
                    projectId={project.id}
                    projectName={project.name}
                  />
                  <MenuDivider />
                </>
              )}
              <RenameLocal projectId={project.id} currentName={project.name} />
              <DeleteLocal projectId={project.id} projectName={project.name} />
            </MenuDropdown>
          </Menu>

          <Button
            size="xs"
            component={Link}
            to={`/project/${project.id}?local=true`}
          >
            {t("open")}
          </Button>
        </Group>
      </Group>
    </Paper>
  );
}

function Project({ project }: { project: ProjectListItem }) {
  const { t } = useTranslation("start");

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
              <Tooltip label={t("moreOptions")}>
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
            {t("open")}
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
