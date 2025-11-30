import {
  ActionIcon,
  Box,
  Group,
  Menu,
  Popover,
  RenderTreeNodePayload,
  ScrollArea,
  Skeleton,
  Stack,
  Text,
  ThemeIcon,
  Tree,
  useComputedColorScheme,
  UseTreeReturnType,
} from "@mantine/core";
import { notifications } from "@mantine/notifications";
import {
  IconArrowRight,
  IconDotsVertical,
  IconFile,
  IconFolder,
  IconFolderOpen,
  IconPencil,
  IconPlus,
  IconTrash,
} from "@tabler/icons-react";
import { Dispatch, DragEvent, SetStateAction, useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import { ButtonCreate } from "./menus/create";
import { DeletePage } from "./menus/delete-page";
import { InputCreateFile } from "./menus/input-create-file";
import { RenamePage } from "./menus/rename-page";
import { treeUtils } from "./tree-utils";
import { useQueryCurrentSitemap } from "./use-current-sitemap";

export function SidebarExplore({ tree }: { tree: UseTreeReturnType }) {
  const { queryCurrentSitemap, mutationCurrentSitemap } =
    useQueryCurrentSitemap();

  const [searchValue] = useState<undefined | string>(undefined);

  const dataToDisplay = useMemo(() => {
    if (
      typeof searchValue === "string" &&
      searchValue.trim().length > 0 &&
      queryCurrentSitemap.data
    ) {
      return treeUtils.searchByLabel(queryCurrentSitemap.data, searchValue);
    }

    return queryCurrentSitemap.data ?? [];
  }, [searchValue, queryCurrentSitemap.data]);

  const [dragging, setDragging] = useState<undefined | string>(undefined);

  if (!queryCurrentSitemap.data) {
    return (
      <Stack gap={"md"} p={"md"}>
        <Skeleton>Loading...</Skeleton>

        <Skeleton>That's all folks!</Skeleton>
      </Stack>
    );
  }

  return (
    <>
      <ScrollArea
        overscrollBehavior="contain"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();

          if (!dragging || !queryCurrentSitemap.data) return;

          const newTree = treeUtils.moveNode(
            queryCurrentSitemap.data,
            dragging,
            undefined
          );

          mutationCurrentSitemap.mutateAsync(newTree).catch((error) => {
            notifications.hide("moving-page-error");

            notifications.show({
              id: "moving-page-error",
              title: "Failed to move page",
              message: error instanceof Error ? error.message : "Unknown error",
              color: "red",
            });
          });

          setDragging(undefined);
        }}
      >
        <Box pb={"xl"}>
          <Tree
            allowRangeSelection={false}
            levelOffset={"1.75rem"}
            tree={tree}
            checkOnSpace={false}
            expandOnSpace={false}
            data={dataToDisplay}
            selectOnClick
            renderNode={(payload) => {
              return (
                <RenderNode
                  payload={payload}
                  dragging={dragging}
                  setDragging={setDragging}
                />
              );
            }}
            clearSelectionOnOutsideClick
          />

          {dataToDisplay.length === 0 ? (
            <Text c={"dimmed"} size="md" px={"xs"} lh={1} py={"xs"}>
              No pages found.
            </Text>
          ) : null}

          <ButtonCreate />
        </Box>
      </ScrollArea>
    </>
  );
}

function RenderNode({
  payload,
  dragging,
  setDragging,
}: {
  payload: RenderTreeNodePayload;
  dragging: undefined | string;
  setDragging: Dispatch<SetStateAction<undefined | string>>;
}) {
  const scheme = useComputedColorScheme();

  const [searchParams, setSearchParams] = useSearchParams();

  const { onClick, style, ...parentProps } = payload.elementProps;

  const { queryCurrentSitemap, mutationCurrentSitemap } =
    useQueryCurrentSitemap();

  const [creating, setCreating] = useState(false);

  const [menuAction, setMenuAction] = useState<
    false | "confirmDelete" | "rename"
  >(false);

  const [draggingInside, setDraggingInside] = useState(false);

  const handleDragStart = () => {
    setDragging(payload.node.value);
  };

  const handleDragEnd = () => {
    setDraggingInside(false);

    setDragging(undefined);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.stopPropagation();

    if (!dragging || !queryCurrentSitemap.data) return;

    if (dragging === payload.node.value) {
      setDraggingInside(false);
      setDragging(undefined);
      return;
    }

    if (
      treeUtils.isDescendantOf(
        queryCurrentSitemap.data,
        payload.node.value,
        dragging
      )
    ) {
      setDraggingInside(false);
      setDragging(undefined);
      return;
    }

    const newTree = treeUtils.moveNode(
      queryCurrentSitemap.data,
      dragging,
      payload.node.value
    );

    mutationCurrentSitemap.mutateAsync(newTree).catch((error) => {
      notifications.hide("moving-page-error");

      notifications.show({
        id: "moving-page-error",
        title: "Failed to move page",
        message: error instanceof Error ? error.message : "Unknown error",
        color: "red",
      });
    });

    setDraggingInside(false);
    setDragging(undefined);
  };

  function handleDragEnter() {
    if (dragging === payload.node.value) {
      return;
    }
    setDraggingInside(true);
  }

  function handleDragLeave() {
    setDraggingInside(false);
  }

  if (!queryCurrentSitemap.data) {
    return null;
  }

  return (
    <Stack gap={0}>
      <Popover
        withArrow
        position="right"
        opened={menuAction !== false}
        onChange={(opened) => {
          if (opened === false && menuAction !== false) {
            setMenuAction(false);
          }
        }}
      >
        <Popover.Target>
          <Box
            draggable
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => handleDrop(e)}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
            onDragEnter={handleDragEnter}
            onDragLeave={handleDragLeave}
            onDoubleClick={() => {
              payload.tree.select(payload.node.value);

              payload.tree.expand(payload.node.value);
            }}
            {...parentProps}
            onClick={(e) => {
              if (payload.node.children) {
                e.stopPropagation();

                payload.tree.select(payload.node.value);

                return;
              }

              onClick(e);
            }}
            style={{
              ...style,
              opacity: dragging && dragging !== payload.node.value ? 0.5 : 1,
              outline: draggingInside
                ? scheme === "light"
                  ? "2px solid var(--mantine-color-dark-9)"
                  : "2px solid var(--mantine-color-dark-0)"
                : undefined,
              outlineOffset:
                draggingInside && dragging !== payload.node.value
                  ? -2
                  : undefined,
            }}
            bg={
              !payload.elementProps["data-selected"] &&
              payload.elementProps["data-hovered"]
                ? scheme === "light"
                  ? "gray.0"
                  : "dark.6"
                : undefined
            }
          >
            <Group gap={"xs"} px={"xs"} justify="space-between" wrap="nowrap">
              <Group gap={"xs"}>
                {!payload.node.children ? (
                  <ThemeIcon color="dimmed" variant="subtle" size={"xs"}>
                    <IconFile size={"1rem"} />
                  </ThemeIcon>
                ) : null}

                {payload.node.children ? (
                  <>
                    <ActionIcon
                      color="dimmed"
                      variant="subtle"
                      size={"xs"}
                      onClick={(e) => {
                        e.stopPropagation();
                        payload.tree.toggleExpanded(payload.node.value);
                      }}
                    >
                      {!payload.expanded ? <IconFolder size={"1rem"} /> : null}
                      {payload.expanded ? (
                        <IconFolderOpen size={"1rem"} />
                      ) : null}
                    </ActionIcon>
                  </>
                ) : null}

                <Text size="md">{payload.node.label}</Text>
              </Group>

              <Group gap={"xs"}>
                <Menu>
                  <Menu.Target>
                    <ActionIcon
                      color={"dimmed"}
                      variant="subtle"
                      size={"xs"}
                      onClick={(e) => {
                        e.stopPropagation();
                        payload.tree.select(payload.node.value);
                      }}
                      opacity={
                        payload.elementProps["data-hovered"] ||
                        payload.elementProps["data-selected"]
                          ? 1
                          : 0
                      }
                    >
                      <IconDotsVertical
                        size={"1rem"}
                        color={"var(--mantine-color-dimmed)"}
                      />
                    </ActionIcon>
                  </Menu.Target>

                  <Menu.Dropdown>
                    <Menu.Item
                      leftSection={<IconPlus size={"1rem"} />}
                      onClick={() => {
                        setCreating(true);
                      }}
                    >
                      New File...
                    </Menu.Item>

                    <Menu.Item
                      leftSection={<IconPencil size={"1rem"} />}
                      onClick={() => {
                        setMenuAction("rename");
                      }}
                    >
                      Rename
                    </Menu.Item>

                    <Menu.Item
                      color="red"
                      leftSection={<IconTrash size={"1rem"} />}
                      onClick={() => {
                        setMenuAction("confirmDelete");
                      }}
                    >
                      Delete
                    </Menu.Item>
                  </Menu.Dropdown>
                </Menu>

                <ActionIcon
                  color={"dimmed"}
                  variant="subtle"
                  size={"xs"}
                  onClick={(e) => {
                    e.stopPropagation();
                    payload.tree.select(payload.node.value);
                    searchParams.set("view", payload.node.value);
                    setSearchParams(searchParams);
                  }}
                  opacity={
                    searchParams.get("view") === payload.node.value ||
                    payload.elementProps["data-hovered"] ||
                    payload.elementProps["data-selected"]
                      ? 1
                      : 0
                  }
                >
                  <IconArrowRight
                    size={"1rem"}
                    color={
                      searchParams.get("view") === payload.node.value
                        ? "var(--mantine-color-bright)"
                        : "var(--mantine-color-dimmed)"
                    }
                  />
                </ActionIcon>
              </Group>
            </Group>
          </Box>
        </Popover.Target>

        <Popover.Dropdown>
          {menuAction === "confirmDelete" ? (
            <DeletePage payload={payload} setMenuAction={setMenuAction} />
          ) : null}

          {menuAction === "rename" ? (
            <RenamePage payload={payload} setMenuAction={setMenuAction} />
          ) : null}
        </Popover.Dropdown>
      </Popover>

      {creating ? (
        <InputCreateFile setCreating={setCreating} payload={payload} />
      ) : null}
    </Stack>
  );
}
