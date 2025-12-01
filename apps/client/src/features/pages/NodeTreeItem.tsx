/**
 * Node Tree Item
 *
 * Individual node item in the component tree with:
 * - Drag and drop support
 * - Framer Motion animations for expand/collapse
 * - Visual feedback for selection, outline, and drag states
 * - Nesting depth lines
 */

import {
  useState,
  useCallback,
  useRef,
  useMemo,
  createElement,
  type DragEvent,
} from "react";
import { motion, AnimatePresence } from "framer-motion";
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
  IconDotsVertical,
  IconPencil,
  IconTrash,
} from "@tabler/icons-react";
import type { PageNode } from "@shared/schemas";
import { usePageEditorContext } from "../editor/page/PageEditorContext";
import { getComponentIcon } from "./component-icons";
import { AddComponentPopup } from "./AddComponentPopup";
import { getDefaultPropsForType } from "./default-props";
import { useDragDropOptional, DropIndicator, noChildren } from "./dnd";

// Animation variants
const childrenVariants = {
  hidden: {
    height: 0,
    opacity: 0,
    transition: {
      height: { duration: 0.2, ease: [0.4, 0, 0.2, 1] as const },
      opacity: { duration: 0.1 },
    },
  },
  visible: {
    height: "auto",
    opacity: 1,
    transition: {
      height: { duration: 0.2, ease: [0.4, 0, 0.2, 1] as const },
      opacity: { duration: 0.15, delay: 0.05 },
    },
  },
};

const itemVariants = {
  initial: { opacity: 0, x: -10 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: 10, transition: { duration: 0.15 } },
};

interface NodeTreeItemProps {
  node: PageNode;
  depth?: number;
}

export function NodeTreeItem({ node, depth = 0 }: NodeTreeItemProps) {
  const {
    selectedNodeId,
    outlinedNodeId,
    selectNode,
    setOutlinedNode,
    addNode,
    removeNode,
    updateNodeMeta,
  } = usePageEditorContext();

  // Use optional hook to handle cases where DragDropProvider might not be available
  const dragDropContext = useDragDropOptional();

  const {
    draggingNodeId = null,
    dropTargetId = null,
    dropPosition = null,
    isValidDrop = false,
    startDrag = () => {},
    updateDropTarget = () => {},
    executeDrop = () => {},
    cancelDrag = () => {},
    isDragSource = () => false,
    isDropTarget = () => false,
    isInvalidTarget = () => false,
  } = dragDropContext ?? {};

  const [isExpanded, setIsExpanded] = useState(true);
  const [menuOpened, setMenuOpened] = useState(false);
  const nodeRef = useRef<HTMLDivElement>(null);

  const hasChildren = node.children && node.children.length > 0;
  const isSelected = selectedNodeId === node.id;
  const isOutlined = outlinedNodeId === node.id;
  const canNodeHaveChildren = !noChildren.includes(node.type);

  // Memoize the icon element to avoid creating component during render
  const nodeIcon = useMemo(
    () => createElement(getComponentIcon(node.type), { size: "0.75rem" }),
    [node.type]
  );

  // Drag state
  const isDragging = isDragSource(node.id);
  const isValidDropTarget = isDropTarget(node.id);
  const isInvalid = isInvalidTarget(node.id);
  const showDropIndicator = dropTargetId === node.id && draggingNodeId !== null;

  // Handlers
  const handleClick = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      selectNode(node.id);
    },
    [selectNode, node.id]
  );

  const handleToggle = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      setIsExpanded(!isExpanded);
    },
    [isExpanded]
  );

  const handleAddChild = useCallback(
    (type: string) => {
      const newNode: PageNode = {
        id: crypto.randomUUID(),
        type,
        props: getDefaultPropsForType(type),
        children: [],
      };
      addNode(node.id, newNode);
      setIsExpanded(true);
    },
    [addNode, node.id]
  );

  const handleDelete = useCallback(() => {
    modals.openConfirmModal({
      title: "Delete Component",
      children: (
        <Text size="sm">
          Are you sure you want to delete "{node.meta?.label || node.type}"?
          This will also delete all its children.
        </Text>
      ),
      labels: { confirm: "Delete", cancel: "Cancel" },
      confirmProps: { color: "red" },
      onConfirm: () => {
        removeNode(node.id);
      },
    });
  }, [removeNode, node.id, node.meta?.label, node.type]);

  const handleOpenRename = useCallback(
    (e: React.MouseEvent) => {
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
              onChange={(e) => {
                currentLabel = e.currentTarget.value;
              }}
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
              <Button
                variant="default"
                onClick={() => modals.close(`rename-node-${node.id}`)}
              >
                Cancel
              </Button>
              <Button
                onClick={() => {
                  const trimmed = currentLabel.trim();
                  updateNodeMeta(node.id, { label: trimmed || undefined });
                  modals.close(`rename-node-${node.id}`);
                }}
              >
                Set
              </Button>
            </Group>
          </Stack>
        ),
      });
    },
    [node.meta?.label, node.id, updateNodeMeta]
  );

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

  // Drag and Drop handlers
  const handleDragStart = useCallback(
    (e: DragEvent<HTMLDivElement>) => {
      e.stopPropagation();
      // Set drag data
      e.dataTransfer.effectAllowed = "move";
      e.dataTransfer.setData("text/plain", node.id);

      // Start drag in context
      startDrag(node.id);
    },
    [startDrag, node.id]
  );

  const handleDragEnd = useCallback(() => {
    cancelDrag();
  }, [cancelDrag]);

  const handleDragOver = useCallback(
    (e: DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.stopPropagation();

      if (!nodeRef.current || draggingNodeId === node.id) return;

      const rect = nodeRef.current.getBoundingClientRect();
      updateDropTarget(node.id, e.clientY, rect);
    },
    [updateDropTarget, node.id, draggingNodeId]
  );

  const handleDragLeave = useCallback(
    (e: DragEvent<HTMLDivElement>) => {
      e.stopPropagation();
      // Only clear if we're leaving the node entirely
      const relatedTarget = e.relatedTarget as HTMLElement;
      if (nodeRef.current && !nodeRef.current.contains(relatedTarget)) {
        updateDropTarget(null, 0, null);
      }
    },
    [updateDropTarget]
  );

  const handleDrop = useCallback(
    (e: DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.stopPropagation();
      executeDrop();
    },
    [executeDrop]
  );

  // Calculate styles
  const backgroundColor = isSelected
    ? "var(--mantine-color-gray-light)"
    : isValidDropTarget
      ? "var(--mantine-color-blue-light)"
      : isInvalid
        ? "var(--mantine-color-red-light)"
        : "transparent";

  const borderColor = isInvalid
    ? "var(--mantine-color-red-5)"
    : isValidDropTarget
      ? "var(--mantine-color-blue-5)"
      : "transparent";

  return (
    <motion.div
      layout
      variants={itemVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={{ duration: 0.2 }}
    >
      <Box style={{ position: "relative" }}>
        {/* Depth lines */}
        {depth > 0 && (
          <Box
            style={{
              position: "absolute",
              left: `${(depth - 1) * 16 + 12}px`,
              top: 0,
              bottom: hasChildren && isExpanded ? "50%" : 0,
              width: "1px",
              backgroundColor: "var(--mantine-color-gray-4)",
              opacity: 0.4,
              pointerEvents: "none",
            }}
          />
        )}

        {/* Drop indicator */}
        {showDropIndicator && (
          <DropIndicator
            visible={true}
            position={dropPosition ?? "inside"}
            isValid={isValidDrop}
            depth={depth}
          />
        )}

        {/* Main node row */}
        <motion.div
          animate={{
            opacity: isDragging ? 0.5 : 1,
            scale: isDragging ? 0.98 : 1,
          }}
          transition={{ duration: 0.15 }}
        >
          <div
            ref={nodeRef}
            draggable
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            style={{
              cursor: isDragging ? "grabbing" : "grab",
              position: "relative",
            }}
          >
            <Group
              gap={4}
              wrap="nowrap"
              style={{
                marginLeft: `${depth * 16}px`,
                width: `calc(100% - ${depth * 16}px)`,
                padding: "var(--mantine-spacing-xs)",
                borderRadius: "var(--mantine-radius-sm)",
                backgroundColor,
                border: `2px solid ${borderColor}`,
                transition: "background-color 0.15s, border-color 0.15s",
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
                      component={motion.div}
                      onClick={handleToggle}
                      animate={{ rotate: isExpanded ? 0 : -90 }}
                      transition={{ duration: 0.2 }}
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
                      <IconChevronDown size="0.75rem" />
                    </Box>
                  ) : (
                    <Box w="1rem" />
                  )}

                  {/* Component icon */}
                  <ThemeIcon size="sm" variant="light" color="gray">
                    {nodeIcon}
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
                    <RadioIndicator
                      checked={isOutlined}
                      size="xs"
                      color="blue"
                    />
                  </Box>
                </Tooltip>

                {/* Menu */}
                <Menu
                  position="bottom-end"
                  withinPortal
                  opened={menuOpened}
                  onChange={setMenuOpened}
                >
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

                {/* Add child button - only if component can have children */}
                {canNodeHaveChildren && (
                  <AddComponentPopup
                    onSelect={handleAddChild}
                    tooltipLabel="Add child"
                  />
                )}
              </Group>
            </Group>
          </div>
        </motion.div>

        {/* Children with animation */}
        <AnimatePresence initial={false}>
          {hasChildren && isExpanded && (
            <motion.div
              key="children"
              variants={childrenVariants}
              initial="hidden"
              animate="visible"
              exit="hidden"
              style={{ overflow: "hidden" }}
            >
              {node.children?.map((child) => (
                <NodeTreeItem key={child.id} node={child} depth={depth + 1} />
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </Box>
    </motion.div>
  );
}
