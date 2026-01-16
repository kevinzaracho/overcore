import {
  ActionIcon,
  Badge,
  Button,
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
  IconFolderOff,
} from "@tabler/icons-react";
import { Link, useParams, useSearchParams } from "react-router";
import { useTranslation } from "react-i18next";
import { GuestWarningBanner } from "@components/layout/sidebar/GuestWarningBanner";
import { Delete } from "./Delete";
import { DeleteLocal } from "./DeleteLocal";
import { ProjectMembers } from "./ProjectMembers";
import { useQueryProjectDetails } from "../api/queryProjectDetails";
import { Rename } from "./Rename";
import { RenameLocal } from "./RenameLocal";
import { Themes } from "./Themes";
import { ThemesLocal } from "./ThemesLocal";
import { PagesSidebar } from "@features/pages/components/pages-sidebar";
import { PagesSidebarLocal } from "@features/pages/components/pages-sidebar-local";
import { useQueryLocalProject } from "@lib/storage";
import { isOwner } from "@shared/roles";

export function ProjectSidebar() {
  const { t } = useTranslation("projects");
  const { projectId } = useParams();
  const [searchParams] = useSearchParams();
  const isLocalProject = searchParams.get("local") === "true";

  // Use local or remote data based on project type
  const { queryProjectDetails } = useQueryProjectDetails();
  const { data: localProject, isPending: isLocalPending, isError: isLocalError } = useQueryLocalProject(
    isLocalProject ? projectId ?? null : null
  );

  // Determine which data to use
  const isLoading = isLocalProject ? isLocalPending : queryProjectDetails.isPending;
  const isError = isLocalProject 
    ? (isLocalError || (!isLocalPending && !localProject))
    : queryProjectDetails.isError;
  const projectName = isLocalProject 
    ? localProject?.name 
    : queryProjectDetails.data?.name;
  const canManage = isLocalProject 
    ? true // Local projects are always manageable
    : isOwner(queryProjectDetails.data?.yourRole);

  // Show error state when project not found
  if (isError) {
    return (
      <ScrollArea w="100%" h="100%">
        <Stack p="md" gap="md">
          <Tooltip label={t("backToProjects")}>
            <ActionIcon component={Link} to="/" size="md" variant="subtle">
              <IconArrowLeft size="1rem" />
            </ActionIcon>
          </Tooltip>

          <Stack align="center" gap="md" py="xl">
            <IconFolderOff size={64} stroke={1} color="var(--mantine-color-dimmed)" />
            <Stack align="center" gap="xs">
              <Title order={4}>{t("projectNotFound")}</Title>
              <Text c="dimmed" ta="center" size="sm">
                {t("projectNotFoundMessage")}
              </Text>
            </Stack>
            <Button
              component={Link}
              to="/"
              leftSection={<IconArrowLeft size="1rem" />}
              variant="light"
              size="sm"
            >
              {t("backToProjects")}
            </Button>
          </Stack>
        </Stack>
      </ScrollArea>
    );
  }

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

          <Group gap="xs" style={{ overflow: "hidden" }}>
            <Skeleton w={"fit-content"} visible={isLoading}>
              <Tooltip
                label={projectName || t("untitledProject")}
                openDelay={500}
                disabled={!projectName}
              >
                <Title
                  style={{
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                  }}
                  order={3}
                >
                  {projectName || t("untitledProject")}
                </Title>
              </Tooltip>
            </Skeleton>

            {isLocalProject && (
              <Badge size="xs" color="orange" variant="light">
                local
              </Badge>
            )}
          </Group>

          <Group gap={"xs"}>
            {queryProjectDetails.isRefetching && !isLocalProject ? (
              <Loader size={"xs"} />
            ) : null}

            {canManage ? (
              <Menu>
                <MenuTarget>
                  <Tooltip label={t("moreOptions")}>
                    <ActionIcon size="md" variant="subtle">
                      <IconDotsVertical size={"1rem"} />
                    </ActionIcon>
                  </Tooltip>
                </MenuTarget>

                <MenuDropdown>
                  {isLocalProject ? (
                    <>
                      <RenameLocal
                        projectId={projectId!}
                        currentName={projectName}
                      />
                      <DeleteLocal
                        projectId={projectId!}
                        projectName={projectName}
                      />
                    </>
                  ) : (
                    <>
                      <Rename
                        projectId={projectId!}
                        currentName={projectName}
                      />
                      <Delete
                        projectId={projectId!}
                        projectName={projectName}
                      />
                    </>
                  )}
                </MenuDropdown>
              </Menu>
            ) : null}
          </Group>
        </Group>

        {/* Show guest warning for local projects */}
        {isLocalProject && <GuestWarningBanner />}

        {/* Only show members for remote projects */}
        {!isLocalProject && <ProjectMembers />}

        {/* Themes section */}
        {isLocalProject ? <ThemesLocal /> : <Themes />}

        {/* Pages section */}
        {isLocalProject ? <PagesSidebarLocal /> : <PagesSidebar />}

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
