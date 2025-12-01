/**
 * Page Node Tree
 *
 * Renders the structure tree of page nodes with:
 * - Infinite nesting with collapsible nodes
 * - Icons per component category
 * - Custom labels + component type display
 * - RadioIndicator for outline state (independent from selection)
 * - Context menu for rename/delete/add child
 * - Button variant subtle (not selected) / light (selected for editing)
 */

import {
  ActionIcon,
  Box,
  Button,
  Group,
  Menu,
  RadioIndicator,
  Stack,
  Text,
  TextInput,
  ThemeIcon,
  Tooltip,
  UnstyledButton,
} from "@mantine/core";
import { modals } from "@mantine/modals";
import {
  IconChevronDown,
  IconChevronRight,
  IconDotsVertical,
  IconPencil,
  IconTrash,
} from "@tabler/icons-react";
import { useState, useCallback } from "react";
import type { PageNode } from "@shared/schemas";
import { usePageEditorContext } from "../editor/page/PageEditorContext";
import { usePageEditorStore } from "./pageEditorStore";
import { getComponentIcon } from "./component-icons";
import { AddComponentPopup } from "./AddComponentPopup";
import { getDefaultPropsForType } from "./default-props";

interface NodeTreeItemProps {
  node: PageNode;
  depth?: number;
  onDeselectOutside?: () => void;
}

function NodeTreeItem({ node, depth = 0 }: NodeTreeItemProps) {
  const {
    selectedNodeId,
    outlinedNodeId,
    selectNode,
    setOutlinedNode,
    addNode,
    removeNode,
    updateNodeMeta,
  } = usePageEditorContext();

  const [isExpanded, setIsExpanded] = useState(true);
  const [menuOpened, setMenuOpened] = useState(false);

  const hasChildren = node.children && node.children.length > 0;
  const isSelected = selectedNodeId === node.id;
  const isOutlined = outlinedNodeId === node.id;

  const NodeIcon = getComponentIcon(node.type);

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    selectNode(node.id);
  };

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsExpanded(!isExpanded);
  };

  const handleAddChild = useCallback((type: string) => {
    const newNode: PageNode = {
      id: crypto.randomUUID(),
      type,
      props: getDefaultPropsForType(type),
      children: [],
    };
    addNode(node.id, newNode);
  }, [addNode, node.id]);

  const handleDelete = useCallback(() => {
    modals.openConfirmModal({
      title: "Delete Component",
      children: (
        <Text size="sm">
          Are you sure you want to delete "{node.meta?.label || node.type}"? This will also delete all its children.
        </Text>
      ),
      labels: { confirm: "Delete", cancel: "Cancel" },
      confirmProps: { color: "red" },
      onConfirm: () => {
        removeNode(node.id);
      },
    });
  }, [removeNode, node.id, node.meta?.label, node.type]);

  const handleOpenRename = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    setMenuOpened(false);
    
    let currentLabel = node.meta?.label ?? "";
    
    modals.open({
      modalId: `rename-node-${node.id}`,
      title: "Rename Component",
      children: (
        <Stack gap="md">
          <TextInput
            label="Label"
            placeholder="Enter label..."
            defaultValue={currentLabel}
            onChange={(e) => { currentLabel = e.currentTarget.value; }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                const trimmed = currentLabel.trim();
                updateNodeMeta(node.id, { label: trimmed || undefined });
                modals.close(`rename-node-${node.id}`);
              }
            }}
            data-autofocus
          />
          <Group justify="flex-end">
            <Button variant="default" onClick={() => modals.close(`rename-node-${node.id}`)}>
              Cancel
            </Button>
            <Button onClick={() => {
              const trimmed = currentLabel.trim();
              updateNodeMeta(node.id, { label: trimmed || undefined });
              modals.close(`rename-node-${node.id}`);
            }}>
              Set
            </Button>
          </Group>
        </Stack>
      ),
    });
  }, [node.meta?.label, node.id, updateNodeMeta]);

  // Toggle outline when clicking the RadioIndicator
  const handleOutlineToggle = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      if (isOutlined) {
        setOutlinedNode(null);
      } else {
        setOutlinedNode(node.id);
      }
    },
    [isOutlined, setOutlinedNode, node.id]
  );

  return (
    <Box>
      <Group
        gap={4}
        wrap="nowrap"
        style={{
          marginLeft: `${depth * 16}px`,
          width: `calc(100% - ${depth * 16}px)`,
          padding: "var(--mantine-spacing-xs)",
          borderRadius: "var(--mantine-radius-sm)",
          backgroundColor: isSelected 
            ? "var(--mantine-color-gray-light)" 
            : "transparent",
        }}
      >
        {/* Main clickable area */}
        <UnstyledButton
          onClick={handleClick}
          style={{
            flex: 1,
            minWidth: 0,
          }}
        >
          <Group gap="xs" wrap="nowrap">
            {/* Chevron for expand/collapse */}
            {hasChildren ? (
              <Box
                onClick={handleToggle}
                style={{ 
                  cursor: "pointer", 
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: "1rem",
                  height: "1rem",
                  color: "var(--mantine-color-gray-6)",
                }}
              >
                {isExpanded ? (
                  <IconChevronDown size="0.75rem" />
                ) : (
                  <IconChevronRight size="0.75rem" />
                )}
              </Box>
            ) : (
              <Box w="1rem" />
            )}

            {/* Component icon */}
            <ThemeIcon size="sm" variant="light" color="gray">
              <NodeIcon size="0.75rem" />
            </ThemeIcon>

            {/* Name/Label */}
            <Box style={{ flex: 1, minWidth: 0, textAlign: "left" }}>
              {node.meta?.label ? (
                <Stack gap={0}>
                  <Text size="sm" fw={500} lineClamp={1}>
                    {node.meta.label}
                  </Text>
                  <Text size="xs" c="dimmed" lineClamp={1}>
                    {node.type}
                  </Text>
                </Stack>
              ) : (
                <Text size="sm" lineClamp={1}>
                  {node.type}
                </Text>
              )}
            </Box>
          </Group>
        </UnstyledButton>

        {/* Controls - outside the button */}
        <Group gap={4} wrap="nowrap">
          {/* Outline indicator - toggle on click */}
          <Tooltip label={isOutlined ? "Remove outline" : "Show outline"}>
            <Box
              data-outline-toggle
              onClick={handleOutlineToggle}
              style={{ cursor: "pointer", lineHeight: 0 }}
            >
              <RadioIndicator checked={isOutlined} size="xs" color="blue" />
            </Box>
          </Tooltip>

          {/* Menu */}
          <Menu position="bottom-end" withinPortal opened={menuOpened} onChange={setMenuOpened}>
            <Menu.Target>
              <ActionIcon size="md" variant="subtle" color="gray">
                <IconDotsVertical size="1rem" />
              </ActionIcon>
            </Menu.Target>

            <Menu.Dropdown>
              <Menu.Item
                leftSection={<IconPencil size="0.875rem" />}
                onClick={handleOpenRename}
              >
                Rename
              </Menu.Item>

              <Menu.Item
                color="red"
                leftSection={<IconTrash size="0.875rem" />}
                onClick={handleDelete}
              >
                Delete
              </Menu.Item>
            </Menu.Dropdown>
          </Menu>

          {/* Add child button */}
          <AddComponentPopup
            onSelect={handleAddChild}
            tooltipLabel="Add child"
          />
        </Group>
      </Group>

      {/* Children */}
      {hasChildren && isExpanded && (
        <Box>
          {node.children?.map((child) => (
            <NodeTreeItem
              key={child.id}
              node={child}
              depth={depth + 1}
            />
          ))}
        </Box>
      )}
    </Box>
  );
}

export function PageNodeTree() {
  const { nodesJson, selectNode, addNode } = usePageEditorContext();

  const handleClickOutside = useCallback(() => {
    selectNode(null);
  }, [selectNode]);

  const handleAddRootComponent = useCallback((type: string) => {
    const newNode: PageNode = {
      id: crypto.randomUUID(),
      type,
      props: getDefaultPropsForType(type),
      children: [],
    };
    addNode(null, newNode);
  }, [addNode]);

  if (nodesJson.length === 0) {
    return (
      <Stack gap="md" p="md" align="center">
        <Text size="sm" c="dimmed" ta="center">
          No components yet
        </Text>
        <AddComponentPopup
          onSelect={handleAddRootComponent}
          buttonVariant="button"
          buttonLabel="Add Component"
          fullWidth
        />
      </Stack>
    );
  }

  return (
    <Stack gap={4} onClick={handleClickOutside}>
      {nodesJson.map((node) => (
        <NodeTreeItem key={node.id} node={node} />
      ))}
    </Stack>
  );
}
