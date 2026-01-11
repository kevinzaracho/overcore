/**
 * Playground Sidebar
 *
 * Mini sidebar showing the component tree, similar to the page editor.
 * Each node has: name + delete button + add child button
 * Bottom: Add component button for root level
 */

import {
  ActionIcon,
  Box,
  Button,
  Group,
  Menu,
  Paper,
  ScrollArea,
  Stack,
  Text,
  Tooltip,
  useComputedColorScheme,
} from "@mantine/core";
import {
  IconLayoutList,
  IconLayoutColumns,
  IconFocusCentered,
  IconH1,
  IconTextSize,
  IconClick,
  IconForms,
  IconToggleLeft,
  IconBadge,
  IconNote,
  IconSeparator,
  IconAlertCircle,
  IconUser,
  IconProgressCheck,
  IconAdjustmentsHorizontal,
  IconRefresh,
  IconPlus,
  IconTrash,
  IconChevronRight,
  type Icon as TablerIcon,
} from "@tabler/icons-react";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  usePlaygroundContext,
  playgroundComponents,
  type PlaygroundNode,
} from "../model";

/**
 * Icon map for component types
 */
const iconMap: Record<string, TablerIcon> = {
  Stack: IconLayoutList,
  Group: IconLayoutColumns,
  Center: IconFocusCentered,
  Title: IconH1,
  Text: IconTextSize,
  Button: IconClick,
  TextInput: IconForms,
  Switch: IconToggleLeft,
  Badge: IconBadge,
  Paper: IconNote,
  Divider: IconSeparator,
  Alert: IconAlertCircle,
  Avatar: IconUser,
  Progress: IconProgressCheck,
  Slider: IconAdjustmentsHorizontal,
};

/**
 * Get components grouped by category
 */
function getComponentsByCategory() {
  return {
    Layout: playgroundComponents.filter((c) =>
      ["Stack", "Group", "Center"].includes(c.type)
    ),
    Typography: playgroundComponents.filter((c) =>
      ["Title", "Text"].includes(c.type)
    ),
    Interactive: playgroundComponents.filter((c) =>
      ["Button", "TextInput", "Switch", "Slider"].includes(c.type)
    ),
    Display: playgroundComponents.filter((c) =>
      ["Badge", "Paper", "Divider", "Alert", "Avatar", "Progress"].includes(
        c.type
      )
    ),
  };
}

/**
 * Add Component Menu with submenus for categories
 */
interface AddComponentMenuProps {
  onSelect: (type: string) => void;
  trigger: React.ReactNode;
  position?: "bottom-start" | "right-start";
}

function AddComponentMenu({
  onSelect,
  trigger,
  position = "bottom-start",
}: AddComponentMenuProps) {
  const categories = getComponentsByCategory();

  return (
    <Menu position={position} withArrow shadow="md">
      <Menu.Target>{trigger}</Menu.Target>
      <Menu.Dropdown>
        {Object.entries(categories).map(([category, components]) => (
          <Menu.Sub key={category}>
            <Menu.Sub.Target>
              <Menu.Sub.Item rightSection={<IconChevronRight size={14} />}>
                {category}
              </Menu.Sub.Item>
            </Menu.Sub.Target>
            <Menu.Sub.Dropdown>
              {components.map((comp) => {
                const Icon = iconMap[comp.type] ?? IconNote;
                return (
                  <Menu.Item
                    key={comp.type}
                    leftSection={<Icon size={14} />}
                    onClick={() => onSelect(comp.type)}
                  >
                    {comp.label}
                  </Menu.Item>
                );
              })}
            </Menu.Sub.Dropdown>
          </Menu.Sub>
        ))}
      </Menu.Dropdown>
    </Menu>
  );
}

/**
 * Node tree item component
 */
interface NodeTreeItemProps {
  node: PlaygroundNode;
  depth?: number;
}

function NodeTreeItem({ node, depth = 0 }: NodeTreeItemProps) {
  const { selectedNodeId, selectNode, deleteNode, addNode } =
    usePlaygroundContext();
  const [isExpanded, setIsExpanded] = useState(true);
  const scheme = useComputedColorScheme();

  const isSelected = selectedNodeId === node.id;
  const hasChildren = node.children && node.children.length > 0;
  const Icon = iconMap[node.type] ?? IconNote;

  // Check if this component type can have children (layout components)
  const canHaveChildren = [
    "Stack",
    "Group",
    "Center",
    "Paper",
    "Alert",
  ].includes(node.type);

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    selectNode(node.id);
  };

  const handleAddChild = (type: string) => {
    addNode(node.id, type);
    setIsExpanded(true);
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    deleteNode(node.id);
  };

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsExpanded(!isExpanded);
  };

  // Background más claro que el sidebar (gray.1/dark.8)
  const nodeBg = isSelected
    ? "var(--mantine-color-blue-light)"
    : scheme === "light"
      ? "var(--mantine-color-gray-0)"
      : "var(--mantine-color-dark-6)";

  return (
    <Box style={{ position: "relative", zIndex: 1 }}>
      <Box
        p={6}
        onClick={handleClick}
        style={{
          cursor: "pointer",
          marginLeft: depth * 12,
          background: nodeBg,
          borderRadius: "var(--mantine-radius-sm)",
          boxShadow: "var(--mantine-shadow-xs)",
          border: isSelected
            ? "1px solid var(--mantine-color-blue-5)"
            : "1px solid transparent",
          transition: "border-color 0.15s, box-shadow 0.15s",
          position: "relative",
          zIndex: 1,
        }}
      >
        <Group gap={4} wrap="nowrap" justify="space-between">
          <Group gap={6} wrap="nowrap" style={{ flex: 1, minWidth: 0 }}>
            {/* Expand/collapse toggle */}
            {hasChildren ? (
              <ActionIcon size="xs" variant="subtle" onClick={handleToggle}>
                <Box
                  component={motion.div}
                  animate={{ rotate: isExpanded ? 90 : 0 }}
                  transition={{ duration: 0.2 }}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <IconChevronRight size={12} />
                </Box>
              </ActionIcon>
            ) : (
              <Box w={18} />
            )}

            {/* Component icon */}
            <Icon size={14} style={{ flexShrink: 0, opacity: 0.7 }} />

            {/* Component name */}
            <Text size="xs" truncate style={{ flex: 1 }}>
              {node.type}
            </Text>
          </Group>

          {/* Action buttons */}
          <Group gap={2} wrap="nowrap" onClick={(e) => e.stopPropagation()}>
            {/* Add child button - only for containers */}
            {canHaveChildren && (
              <AddComponentMenu
                onSelect={handleAddChild}
                position="right-start"
                trigger={
                  <Tooltip label="Add child" position="top">
                    <ActionIcon size="xs" variant="subtle">
                      <IconPlus size={12} />
                    </ActionIcon>
                  </Tooltip>
                }
              />
            )}

            {/* Delete button */}
            <Tooltip label="Delete" position="top">
              <ActionIcon
                size="xs"
                variant="subtle"
                color="red"
                onClick={handleDelete}
              >
                <IconTrash size={12} />
              </ActionIcon>
            </Tooltip>
          </Group>
        </Group>
      </Box>

      {/* Children with animation */}
      <AnimatePresence initial={false}>
        {hasChildren && isExpanded && (
          <motion.div
            key="children"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{
              height: { duration: 0.2, ease: [0.4, 0, 0.2, 1] },
              opacity: { duration: 0.15 },
            }}
            style={{ overflow: "hidden" }}
          >
            <Stack gap={6} mt={6}>
              {node.children!.map((child) => (
                <NodeTreeItem key={child.id} node={child} depth={depth + 1} />
              ))}
            </Stack>
          </motion.div>
        )}
      </AnimatePresence>
    </Box>
  );
}

export function PlaygroundSidebar() {
  const { nodes, addNode, reset } = usePlaygroundContext();
  const scheme = useComputedColorScheme();

  const handleAddRootComponent = (type: string) => {
    addNode(null, type);
  };

  return (
    <Paper
      h="100%"
      radius={0}
      bg={scheme === "light" ? "gray.1" : "dark.8"}
      style={{ borderRight: "1px solid var(--mantine-color-default-border)" }}
    >
      <Stack gap={0} h="100%">
        {/* Header */}
        <Group
          justify="space-between"
          p="sm"
          style={{
            borderBottom: "1px solid var(--mantine-color-default-border)",
          }}
        >
          <Text size="sm" fw={600}>
            Overcore Playground
          </Text>
          <Tooltip label="Reset playground">
            <ActionIcon variant="subtle" size="sm" onClick={reset}>
              <IconRefresh size={16} />
            </ActionIcon>
          </Tooltip>
        </Group>

        {/* Node Tree */}
        <ScrollArea flex={1} type="auto">
          <Box p="xs">
            {nodes.length === 0 ? (
              <Text size="sm" c="dimmed" ta="center" py="xl">
                No components yet
              </Text>
            ) : (
              <Stack gap={6}>
                {nodes.map((node) => (
                  <NodeTreeItem key={node.id} node={node} />
                ))}
              </Stack>
            )}
          </Box>
        </ScrollArea>

        {/* Add root component button */}
        <Box
          p="sm"
          style={{ borderTop: "1px solid var(--mantine-color-default-border)" }}
        >
          <AddComponentMenu
            onSelect={handleAddRootComponent}
            trigger={
              <Button
                variant="light"
                size="xs"
                fullWidth
                leftSection={<IconPlus size={14} />}
              >
                Add Component
              </Button>
            }
          />
        </Box>
      </Stack>
    </Paper>
  );
}
