import {
  ActionIcon,
  Alert,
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
  ThemeIcon,
  Tooltip,
} from "@mantine/core";
import { IconDotsVertical, IconFile } from "@tabler/icons-react";
import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import { useQueryProjectDetails } from "@features/projects/api/queryProjectDetails";
import { useQueryPages } from "../api/queryPages";
import { PageCreate } from "./PageCreate";
import { PageDelete } from "./PageDelete";
import { PageRename } from "./PageRename";
import { canEdit } from "@shared/roles";
import { formatRelativeDate } from "@shared/utils";

export function PagesSidebar() {
  const { t } = useTranslation("pages");
  const { queryProjectDetails } = useQueryProjectDetails();
  const projectId = queryProjectDetails.data?.projectId ?? "";

  const { queryPages } = useQueryPages({ projectId });

  const userRole = queryProjectDetails.data?.yourRole;
  const userCanEdit = canEdit(userRole);

  return (
    <Stack gap="xs">
      <Group justify="space-between">
        <Group gap="xs">
          <ThemeIcon variant="transparent" size="md">
            <IconFile size="1rem" />
          </ThemeIcon>

          <Text size="sm" fw="bold">
            {t("pages")}
          </Text>
        </Group>

        <Group gap="xs">
          {queryPages.isPending || queryPages.isRefetching ? (
            <Loader size="xs" />
          ) : null}

          {userCanEdit ? <PageCreate projectId={projectId} /> : null}
        </Group>
      </Group>

      <PagesList projectId={projectId} />
    </Stack>
  );
}

function PagesList({ projectId }: { projectId: string }) {
  const { t } = useTranslation("pages");
  const { queryPages } = useQueryPages({ projectId });
  const { queryProjectDetails } = useQueryProjectDetails();

  const userRole = queryProjectDetails.data?.yourRole;
  const userCanEdit = canEdit(userRole);

  if (queryPages.isPending) {
    return (
      <Stack gap="xs">
        {Array.from({ length: 3 }).map((_, index) => (
          <Paper key={index} withBorder radius="md" p="md">
            <Skeleton height={12} width="55%" radius="xl" />
          </Paper>
        ))}
      </Stack>
    );
  }

  if (queryPages.isError) {
    return (
      <Alert title={t("error")} color="red" variant="filled">
        {t("pagesLoadError")}
      </Alert>
    );
  }

  const pages = queryPages.data ?? [];

  if (pages.length === 0) {
    return (
      <Text size="sm" c="dimmed">
        {t("noPagesYet")}
      </Text>
    );
  }

  return (
    <Stack gap="xs">
      {pages.map((page) => (
        <Paper key={page.id} shadow="xs" p="md">
          <Group display="grid" style={{ gridTemplateColumns: "1fr auto" }}>
            <Stack gap="0.25rem">
              <Text fw={500}>{page.name}</Text>
              <Text size="xs" c="dimmed">
                {t("updated", { time: formatRelativeDate(page.updatedAt) })}
              </Text>
            </Stack>

            <Group gap="xs">
              {userCanEdit ? (
                <Menu>
                  <MenuTarget>
                    <Tooltip label={t("moreOptions")}>
                      <ActionIcon variant="subtle">
                        <IconDotsVertical size="1rem" />
                      </ActionIcon>
                    </Tooltip>
                  </MenuTarget>

                  <MenuDropdown>
                    <PageRename
                      pageId={page.id}
                      currentName={page.name}
                      projectId={projectId}
                    />

                    <PageDelete
                      pageId={page.id}
                      pageName={page.name}
                      projectId={projectId}
                    />
                  </MenuDropdown>
                </Menu>
              ) : null}

              <Button
                size="xs"
                component={Link}
                to={`page/${page.id}`}
              >
                {t("open")}
              </Button>
            </Group>
          </Group>
        </Paper>
      ))}
    </Stack>
  );
}

