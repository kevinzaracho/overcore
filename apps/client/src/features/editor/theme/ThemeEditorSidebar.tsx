import {
  ActionIcon,
  Alert,
  Box,
  Group,
  Loader,
  Menu,
  MenuDivider,
  MenuDropdown,
  MenuItem,
  MenuTarget,
  Paper,
  ScrollArea,
  Skeleton,
  Stack,
  Title,
  Tooltip,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import {
  IconArrowLeft,
  IconCode,
  IconDotsVertical,
  IconPinned,
} from "@tabler/icons-react";
import { useCallback, useMemo, useState } from "react";
import { Link, useParams } from "react-router";
import { useQueryProjectDetails } from "../../projects/queryProjectDetails";
import { ThemeRename } from "../../projects/ThemeRename";
import { ThemeDelete } from "../../projects/ThemeDelete";
import { useMutationSetCurrentTheme } from "../../projects/useCurrentTheme";
import { isOwner, canEdit } from "@shared/roles";
import { MantineThemeOverride } from "@shared/schemas";
import { ExpandCollapse } from "./components/ExpandCollapse";
import { ModalEditJSON } from "./components/ModalEditJSON";
import { MutationUpdateTheme } from "./MutationUpdateTheme";
import { ThemeEditorPanel } from "./ThemeEditorPanel";
import { ThemeEditorProvider } from "./ThemeEditorProvider";
import { ALL_THEME_SECTIONS, ThemeSection } from "./types";
import { useQueryThemeEditor } from "./useQueryThemeEditor";

export function ThemeEditorSidebar() {
  const { projectId, themeId } = useParams<{
    projectId: string;
    themeId: string;
  }>();

  const { queryThemeEditor } = useQueryThemeEditor({ themeId });
  const { mutationUpdateTheme } = MutationUpdateTheme();
  const { mutationSetCurrentTheme } = useMutationSetCurrentTheme();

  // Modal state for JSON editor
  const [jsonModalOpened, { open: openJsonModal, close: closeJsonModal }] =
    useDisclosure(false);

  const isWorking =
    queryThemeEditor.isPending ||
    queryThemeEditor.isFetching ||
    mutationUpdateTheme.isPending;

  const themeData = useMemo(() => {
    return (queryThemeEditor.data?.json ?? null) as MantineThemeOverride | null;
  }, [queryThemeEditor.data]);

  const updateTheme = useCallback(
    (
      updater:
        | Partial<MantineThemeOverride>
        | ((prev: MantineThemeOverride) => Partial<MantineThemeOverride>)
    ) => {
      const currentData = themeData ?? {};
      const newData =
        typeof updater === "function"
          ? { ...currentData, ...updater(currentData as MantineThemeOverride) }
          : { ...currentData, ...updater };

      mutationUpdateTheme.mutate({ json: newData });
    },
    [themeData, mutationUpdateTheme]
  );

  // Expanded sections state (lifted from ThemeEditorPanel)
  const [expandedSections, setExpandedSections] = useState<ThemeSection[]>([
    ...ALL_THEME_SECTIONS,
  ]);

  const toggleSection = useCallback((section: ThemeSection) => {
    setExpandedSections((prev) =>
      prev.includes(section)
        ? prev.filter((s) => s !== section)
        : [...prev, section]
    );
  }, []);

  const expandAll = useCallback(() => {
    setExpandedSections([...ALL_THEME_SECTIONS]);
  }, []);

  const collapseAll = useCallback(() => {
    setExpandedSections([]);
  }, []);

  const isExpanded = useCallback(
    (section: ThemeSection) => expandedSections.includes(section),
    [expandedSections]
  );

  const { queryProjectDetails } = useQueryProjectDetails();

  const panel = useMemo(() => {
    if (!themeId) {
      return (
        <Alert color="red" title="Missing theme">
          Unable to find a theme identifier in the URL. This should not happen.
        </Alert>
      );
    }

    if (queryThemeEditor.isError) {
      return (
        <Alert color="red" title="Theme error">
          {(queryThemeEditor.error as Error)?.message ??
            "Unable to load this theme."}
        </Alert>
      );
    }

    if (queryThemeEditor.isPending) {
      return (
        <Stack gap="sm">
          {ALL_THEME_SECTIONS.map((section) => (
            <Paper key={section} shadow="xs" p="xs">
              <Stack gap="xs">
                {/* Header row - simulating section title and expand button */}
                <Group justify="space-between">
                  <Group gap="xs">
                    <Skeleton circle height={24} width={24} />
                    <Skeleton height={16} width={120} radius="sm" />
                  </Group>
                  <Skeleton circle height={20} width={20} />
                </Group>

                {/* Content rows - simulating options */}
                <Stack gap="xs" pl="sm">
                  <Group justify="space-between">
                    <Skeleton height={14} width="40%" radius="sm" />
                    <Skeleton height={28} width={80} radius="sm" />
                  </Group>
                  <Group justify="space-between">
                    <Skeleton height={14} width="35%" radius="sm" />
                    <Skeleton height={28} width={100} radius="sm" />
                  </Group>
                </Stack>
              </Stack>
            </Paper>
          ))}
        </Stack>
      );
    }

    return <ThemeEditorPanel />;
  }, [
    queryThemeEditor.isError,
    queryThemeEditor.error,
    queryThemeEditor.isPending,
    themeId,
  ]);

  const contextValue = useMemo(
    () => ({
      themeId,
      themeData,
      queryThemeEditor,
      mutationUpdateTheme,
      isWorking,
      updateTheme,
      expandedSections,
      toggleSection,
      expandAll,
      collapseAll,
      isExpanded,
      openJsonModal,
    }),
    [
      themeId,
      themeData,
      queryThemeEditor,
      mutationUpdateTheme,
      isWorking,
      updateTheme,
      expandedSections,
      toggleSection,
      expandAll,
      collapseAll,
      isExpanded,
      openJsonModal,
    ]
  );

  return (
    <ThemeEditorProvider value={contextValue}>
      <ScrollArea w="100%" h="100%" overscrollBehavior="contain">
        <Stack p="md" gap="md">
          <Group
            display="grid"
            style={{ gridTemplateColumns: "auto 1fr auto" }}
          >
            <Tooltip label="Back to project">
              <ActionIcon
                component={Link}
                to={`/project/${projectId}`}
                size="md"
                variant="subtle"
              >
                <IconArrowLeft size="1rem" />
              </ActionIcon>
            </Tooltip>

            <Box>
              <Skeleton w="fit-content" visible={queryProjectDetails.isPending}>
                <Tooltip
                  label={queryProjectDetails.data?.name || "Untitled Project"}
                  openDelay={500}
                  disabled={!queryProjectDetails.data}
                >
                  <Title
                    c="dimmed"
                    style={{
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                    }}
                    order={6}
                  >
                    {queryProjectDetails.data?.name || "Untitled Project"}
                  </Title>
                </Tooltip>
              </Skeleton>

              <Skeleton
                mt={-8}
                w="fit-content"
                visible={queryThemeEditor.isPending}
              >
                <Tooltip
                  label={queryThemeEditor.data?.name || "Untitled Theme"}
                  openDelay={500}
                  disabled={!queryThemeEditor.data}
                >
                  <Title
                    style={{
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                    }}
                    order={3}
                  >
                    {queryThemeEditor.data?.name || "Untitled Theme"}
                  </Title>
                </Tooltip>
              </Skeleton>
            </Box>

            <Group gap="xs">
              <ExpandCollapse
                disabled={queryThemeEditor.isPending}
                expandedSections={expandedSections}
                onExpandAll={expandAll}
                onCollapseAll={collapseAll}
              />

              {queryThemeEditor.isRefetching ? <Loader size="xs" /> : null}

              {isOwner(queryProjectDetails.data?.yourRole) ? (
                <Menu>
                  <MenuTarget>
                    <Tooltip label="More options">
                      <ActionIcon size="md" variant="subtle">
                        <IconDotsVertical size="1rem" />
                      </ActionIcon>
                    </Tooltip>
                  </MenuTarget>

                  <MenuDropdown>
                    <ThemeRename
                      themeId={themeId!}
                      currentName={queryThemeEditor.data?.name}
                      projectId={projectId!}
                    />

                    <ThemeDelete
                      themeId={themeId!}
                      themeName={queryThemeEditor.data?.name}
                      projectId={projectId!}
                      isActiveTheme={
                        queryProjectDetails.data?.currentTheme?.id === themeId
                      }
                    />

                    <MenuDivider />

                    <MenuItem
                      leftSection={<IconCode size="1rem" />}
                      onClick={openJsonModal}
                    >
                      Edit as JSON
                    </MenuItem>

                    <MenuItem
                      leftSection={<IconPinned size="1rem" />}
                      disabled={
                        !canEdit(queryProjectDetails.data?.yourRole) ||
                        queryProjectDetails.data?.currentTheme?.id ===
                          themeId || mutationSetCurrentTheme.isPending
                      }
                      onClick={() => {
                        if (projectId && themeId) {
                          mutationSetCurrentTheme.mutate({
                            projectId,
                            themeId,
                          });
                        }
                      }}
                    >
                      {queryProjectDetails.data?.currentTheme?.id === themeId
                        ? "Active theme"
                        : "Set as active"}
                    </MenuItem>
                  </MenuDropdown>
                </Menu>
              ) : null}
            </Group>
          </Group>

          {panel}
        </Stack>
      </ScrollArea>

      <ModalEditJSON
        opened={jsonModalOpened}
        onClose={closeJsonModal}
        themeData={themeData}
        mutationUpdateTheme={mutationUpdateTheme}
      />
    </ThemeEditorProvider>
  );
}
