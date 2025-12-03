import {
  ActionIcon,
  Alert,
  Button,
  Group,
  Menu,
  MenuDropdown,
  MenuTarget,
  Paper,
  Skeleton,
  Stack,
  Switch,
  Text,
  Tooltip,
} from "@mantine/core";
import { IconDotsVertical } from "@tabler/icons-react";
import { Link } from "react-router";
import { useQueryProjectDetails } from "../api/queryProjectDetails";
import { useQueryThemes } from "../api/queryThemes";
import { ThemeDelete } from "./ThemeDelete";
import { ThemeRename } from "./ThemeRename";
import { useMutationSetCurrentTheme } from "../hooks/useCurrentTheme";
import { canEdit, isOwner } from "@shared/roles";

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

export function ThemesList({ projectId }: { projectId: string }) {
  const { queryThemes } = useQueryThemes({ projectId });
  const { queryProjectDetails } = useQueryProjectDetails();
  const { mutationSetCurrentTheme } = useMutationSetCurrentTheme();

  const currentThemeId = queryProjectDetails.data?.currentTheme?.id ?? null;
  const userRole = queryProjectDetails.data?.yourRole;
  const userCanEdit = canEdit(userRole);
  const userIsOwner = isOwner(userRole);

  if (queryThemes.isPending) {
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

  if (queryThemes.isError) {
    return (
      <Alert title="Error" color="red" variant="filled">
        Unable to load themes. Please try again later.
      </Alert>
    );
  }

  const themes = queryThemes.data ?? [];

  if (themes.length === 0) {
    return (
      <Text size="sm" c="dimmed">
        No themes yet. Create your first theme to start customizing your
        project.
      </Text>
    );
  }

  const handleToggleCurrentTheme = (themeId: string, isCurrentlyActive: boolean) => {
    mutationSetCurrentTheme.mutate({
      projectId,
      themeId: isCurrentlyActive ? null : themeId,
    });
  };

  return (
    <Stack gap="xs">
      {themes.map((theme) => {
        const isActive = currentThemeId === theme.id;

        return (
          <Paper key={theme.id} shadow="xs" p="md">
            <Group display={"grid"} style={{ gridTemplateColumns: "1fr auto" }}>
              <Stack gap="0.25rem">
                <Text fw={500}>{theme.name}</Text>
                <Text size="xs" c="dimmed">
                  Updated {formatRelativeDate(theme.updatedAt)}
                </Text>
              </Stack>

              <Group gap={"xs"}>
                {userIsOwner ? (
                  <Menu>
                    <MenuTarget>
                      <Tooltip label="More options">
                        <ActionIcon variant="subtle">
                          <IconDotsVertical size={"1rem"} />
                        </ActionIcon>
                      </Tooltip>
                    </MenuTarget>

                    <MenuDropdown>
                      <ThemeRename
                        themeId={theme.id}
                        currentName={theme.name}
                        projectId={projectId}
                      />

                      <ThemeDelete
                        themeId={theme.id}
                        themeName={theme.name}
                        projectId={projectId}
                        isActiveTheme={isActive}
                    />
                  </MenuDropdown>
                </Menu>
                ) : null}

                <Tooltip 
                  label={
                    !userCanEdit 
                      ? "You don't have permission to change the active theme" 
                      : isActive 
                        ? "Active theme" 
                        : "Set as active"
                  }
                >
                  <span>
                    <Switch
                      size="xs"
                      checked={isActive}
                      disabled={!userCanEdit || isActive || mutationSetCurrentTheme.isPending}
                      onChange={() => handleToggleCurrentTheme(theme.id, isActive)}
                    />
                  </span>
                </Tooltip>

                <Button
                  size="xs"
                  component={Link}
                  to={`editor/theme/${theme.id}`}
                >
                  Edit
                </Button>
              </Group>
            </Group>
          </Paper>
        );
      })}
    </Stack>
  );
}
