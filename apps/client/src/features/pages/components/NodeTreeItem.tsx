/**
 * Node Tree Item
 *
 * Individual node item in the component tree with:
 * - Drag and drop support
 * - Framer Motion animations for expand/collapse
 * - Visual feedback for selection, outline, and drag states
 * - Nesting depth lines
 * 
 * PERFORMANCE OPTIMIZED:
 * - Uses Zustand selectors instead of Context for granular reactivity
 * - Memoized with React.memo to prevent unnecessary re-renders
 * - Only re-renders when its specific node or selection state changes
 */

import { usePageEditorStore } from "@features/pages/store/pageEditorStore";
import {
  ActionIcon,
  Badge,
  Box,
  Button,
  Group,
  Menu,
  Paper,
  RadioIndicator,
  Stack,
  Text,
  TextInput,
  ThemeIcon,
  Tooltip,
  useComputedColorScheme,
} from "@mantine/core";
import { modals } from "@mantine/modals";
import type { PageNode } from "@shared/schemas";
import { getComponentSlotProps } from "@shared/constants";
import {
  IconAlertTriangle,
  IconChevronDown,
  IconCopy,
  IconDotsVertical,
  IconEye,
  IconEyeOff,
  IconPencil,
  IconTrash,
  IconArrowUp,
  IconArrowDown,
  IconArrowBarToUp,
  IconArrowBarToDown,
  IconExternalLink,
  IconExternalLinkOff,
} from "@tabler/icons-react";
import { AnimatePresence, motion } from "framer-motion";
import React, {
  createElement,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type DragEvent,
} from "react";
import { useTranslation } from "react-i18next";
import { getComponentIcon } from "../component-icons";
import { createNodeWithDefaults } from "../default-props";
import { DropIndicator, noChildren, useDragDropOptional } from "../dnd";
import { AddComponentPopup } from "./AddComponentPopup";
import { getTablerIcon } from "../tabler-icons";
import {
  isCompoundParent,
  getRequiredChildren,
  requiresRefChild,
} from "../safe-wrappers";
import { overlayComponents } from "@renderer/page-renderer";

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
  /** If provided, indicates this is a slot prop and shows a badge with this label */
  slotName?: string;
  /** Parent node ID for slot nodes (to remove from parent's props) */
  slotParentId?: string;
}

/**
 * Inner implementation of NodeTreeItem
 * Separated to allow React.memo wrapper
 */
function NodeTreeItemInner({ node, depth = 0, slotName, slotParentId }: NodeTreeItemProps) {
  const { t } = useTranslation("pages");
  
  // Use Zustand selectors for granular reactivity - only re-render when OUR state changes
  const isSelected = usePageEditorStore((s) => s.selectedNodeId === node.id);
  const isOutlined = usePageEditorStore((s) => s.outlinedNodeId === node.id);
  
  // Get stable action references from store (these don't cause re-renders)
  const selectNode = usePageEditorStore((s) => s.selectNode);
  const setOutlinedNode = usePageEditorStore((s) => s.setOutlinedNode);
  const addNode = usePageEditorStore((s) => s.addNode);
  const removeNode = usePageEditorStore((s) => s.removeNode);
  const updateNodeMeta = usePageEditorStore((s) => s.updateNodeMeta);
  const updateNodeProps = usePageEditorStore((s) => s.updateNodeProps);
  const duplicateNode = usePageEditorStore((s) => s.duplicateNode);
  const toggleNodeVisibility = usePageEditorStore((s) => s.toggleNodeVisibility);
  const getNodeIndex = usePageEditorStore((s) => s.getNodeIndex);
  const getNodeSiblings = usePageEditorStore((s) => s.getNodeSiblings);
  const getParentNode = usePageEditorStore((s) => s.getParentNode);
  const moveNode = usePageEditorStore((s) => s.moveNode);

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
  const canNodeHaveChildren = !noChildren.includes(node.type);
  const isHidden = node.meta?._hidden === true;
  const isForceOpen = node.meta?._forceOpen === true;
  const isOverlayComponent = overlayComponents.has(node.type);
  const isSlot = Boolean(slotName);

  // Check for slot props that have PageNode values (with id)
  // Uses the per-component slot props list from shared/constants
  const slotProps = useMemo(() => {
    const slots: { propName: string; node: PageNode }[] = [];
    // Get slot prop names for this specific component type
    const slotPropNames = getComponentSlotProps(node.type);
    
    if (node.props) {
      for (const propName of slotPropNames) {
        const propValue = node.props[propName];
        if (
          propValue &&
          typeof propValue === "object" &&
          "id" in propValue &&
          "type" in propValue
        ) {
          slots.push({
            propName,
            node: propValue as PageNode,
          });
        }
      }
    }
    return slots;
  }, [node.props, node.type]);

  // Check if node has slot children (for showing expand indicator)
  const hasSlots = slotProps.length > 0;
  const hasAnyChildren = hasChildren || hasSlots;

  // Get move position info - slots don't have siblings
  const nodeIndex = useMemo(() => isSlot ? -1 : getNodeIndex(node.id), [getNodeIndex, node.id, isSlot]);
  const siblings = useMemo(() => isSlot ? [] : getNodeSiblings(node.id), [getNodeSiblings, node.id, isSlot]);
  const canMoveUp = !isSlot && nodeIndex > 0;
  const canMoveDown = !isSlot && nodeIndex < siblings.length - 1;
  const canMove = !isSlot && siblings.length > 1;

  // Memoize the icon element to avoid creating component during render
  const nodeIcon = useMemo(
    () => createElement(getComponentIcon(node.type), { size: "0.75rem" }),
    [node.type]
  );

  // Get current color scheme (computed, not raw - handles 'auto' mode correctly)
  const colorScheme = useComputedColorScheme();
  const isDarkMode = colorScheme === "dark";

  // Check if node has visibility props that hide it in current context
  const visibilityInfo = useMemo(() => {
    const props = node.props || {};
    const reasons: string[] = [];

    // Show indicator when the component would be hidden in the current mode
    // lightHidden: component is hidden when in light mode, so show indicator when in light mode
    // darkHidden: component is hidden when in dark mode, so show indicator when in dark mode
    if (props.lightHidden && !isDarkMode) reasons.push("Hidden in light mode");
    if (props.darkHidden && isDarkMode) reasons.push("Hidden in dark mode");

    // Breakpoint visibility always shows (we can't detect current breakpoint easily)
    if (props.hiddenFrom) reasons.push(`Hidden from ${props.hiddenFrom}`);
    if (props.visibleFrom) reasons.push(`Visible from ${props.visibleFrom}`);

    return {
      hasVisibilityProps: reasons.length > 0,
      tooltipLabel: reasons.join("\n"),
    };
  }, [node.props, isDarkMode]);

  // Check if node is missing required children
  const missingChildrenInfo = useMemo(() => {
    const childTypes = new Set(node.children?.map(c => c.type) ?? []);
    const reasons: string[] = [];
    
    // Check for compound parent requirements (Menu needs MenuTarget + MenuDropdown, etc.)
    if (isCompoundParent(node.type)) {
      const requiredChildren = getRequiredChildren(node.type);
      const missing = requiredChildren.filter(type => !childTypes.has(type));
      if (missing.length > 0) {
        reasons.push(...missing);
      }
    }
    
    // Check for ref child requirements (MenuTarget needs an element that accepts ref)
    if (requiresRefChild(node.type)) {
      if (!node.children || node.children.length === 0) {
        reasons.push(t("elementThatAcceptsRef"));
      }
    }
    
    return {
      hasMissingChildren: reasons.length > 0,
      missingChildren: reasons,
      tooltipLabel: t("componentNeedsChildren", { children: reasons.join(", ") }),
    };
  }, [node.type, node.children, t]);

  // Drag state
  const isDragging = isDragSource(node.id);
  const isValidDropTarget = isDropTarget(node.id);
  const isInvalid = isInvalidTarget(node.id);
  const showDropIndicator = dropTargetId === node.id && draggingNodeId !== null;

  // Scroll into view when this node becomes selected
  useEffect(() => {
    if (isSelected && nodeRef.current) {
      nodeRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
        inline: 'nearest',
      });
    }
  }, [isSelected]);

  // Handlers
  const handleClick = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      selectNode(node.id);
      setOutlinedNode(node.id);
    },
    [selectNode, setOutlinedNode, node.id]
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
      const newNode = createNodeWithDefaults(type);
      addNode(node.id, newNode);
      setIsExpanded(true);
    },
    [addNode, node.id]
  );

  const handleDelete = useCallback(() => {
    modals.openConfirmModal({
      title: isSlot ? t("removeComponent") : t("deleteComponent"),
      children: (
        <Text size="sm">
          {isSlot 
            ? t("removeComponentConfirm", { name: node.meta?.label || node.type })
            : t("deleteComponentConfirm", { name: node.meta?.label || node.type })}
        </Text>
      ),
      labels: { confirm: isSlot ? t("remove") : t("delete"), cancel: t("cancel") },
      confirmProps: { color: "red" },
      onConfirm: () => {
        if (isSlot && slotParentId && slotName) {
          // For slots, remove the prop from the parent node
          updateNodeProps(slotParentId, { [slotName]: undefined });
        } else {
          removeNode(node.id);
        }
      },
    });
  }, [removeNode, node.id, node.meta?.label, node.type, t, isSlot, slotParentId, slotName, updateNodeProps]);

  const handleDuplicate = useCallback(() => {
    setMenuOpened(false);
    const newNodeId = duplicateNode(node.id);
    if (newNodeId) {
      selectNode(newNodeId);
    }
  }, [duplicateNode, node.id, selectNode]);

  const handleToggleVisibility = useCallback(() => {
    setMenuOpened(false);
    toggleNodeVisibility(node.id);
  }, [toggleNodeVisibility, node.id]);

  const handleToggleForceOpen = useCallback(() => {
    setMenuOpened(false);
    updateNodeMeta(node.id, { _forceOpen: !isForceOpen });
  }, [updateNodeMeta, node.id, isForceOpen]);

  const handleMoveUp = useCallback(() => {
    setMenuOpened(false);
    const parent = getParentNode(node.id);
    moveNode(node.id, parent?.id ?? null, nodeIndex - 1);
  }, [getParentNode, moveNode, node.id, nodeIndex]);

  const handleMoveDown = useCallback(() => {
    setMenuOpened(false);
    const parent = getParentNode(node.id);
    moveNode(node.id, parent?.id ?? null, nodeIndex + 1);
  }, [getParentNode, moveNode, node.id, nodeIndex]);

  const handleMoveToStart = useCallback(() => {
    setMenuOpened(false);
    const parent = getParentNode(node.id);
    moveNode(node.id, parent?.id ?? null, 0);
  }, [getParentNode, moveNode, node.id]);

  const handleMoveToEnd = useCallback(() => {
    setMenuOpened(false);
    const parent = getParentNode(node.id);
    moveNode(node.id, parent?.id ?? null, siblings.length - 1);
  }, [getParentNode, moveNode, node.id, siblings.length]);

  const handleOpenRename = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      setMenuOpened(false);

      let currentLabel = node.meta?.label ?? "";

      modals.open({
        modalId: `rename-node-${node.id}`,
        title: t("renameComponent"),
        children: (
          <Stack gap="md">
            <TextInput
              label={t("label")}
              placeholder={t("enterLabel")}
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
                {t("cancel")}
              </Button>
              <Button
                onClick={() => {
                  const trimmed = currentLabel.trim();
                  updateNodeMeta(node.id, { label: trimmed || undefined });
                  modals.close(`rename-node-${node.id}`);
                }}
              >
                {t("set")}
              </Button>
            </Group>
          </Stack>
        ),
      });
    },
    [node.meta?.label, node.id, updateNodeMeta, t]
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

  // Only show drop highlight for "inside" position, not for "before"/"after" (those show the line indicator only)
  const isInsideDropTarget = isValidDropTarget && dropPosition === "inside";
  const isInsideInvalid = isInvalid && dropPosition === "inside";

  // Calculate styles - only override background for special states, otherwise use Paper's default
  const backgroundColor = isSelected
    ? "var(--mantine-color-gray-light)"
    : isInsideDropTarget
      ? "var(--mantine-color-blue-light)"
      : isInsideInvalid
        ? "var(--mantine-color-red-light)"
        : undefined;

  const borderColor = isInsideInvalid
    ? "var(--mantine-color-red-5)"
    : isInsideDropTarget
      ? "var(--mantine-color-blue-5)"
      : "transparent";

  return (
    <motion.div
      layout="position"
      variants={itemVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={{ duration: 0.2 }}
    >
      <Box
        style={{
          position: "relative",
        }}
      >
        {/* Drop indicator */}
        {showDropIndicator && (
          <DropIndicator
            visible={true}
            position={dropPosition ?? "inside"}
            isValid={isValidDrop}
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
          <Paper
            ref={nodeRef}
            shadow="xs"
            draggable={!isSlot}
            onDragStart={!isSlot ? handleDragStart : undefined}
            onDragEnd={!isSlot ? handleDragEnd : undefined}
            onDragOver={!isSlot ? handleDragOver : undefined}
            onDragLeave={!isSlot ? handleDragLeave : undefined}
            onDrop={!isSlot ? handleDrop : undefined}
            onClick={handleClick}
            component={Group}
            gap="xl"
            w={16 * 20}
            wrap="nowrap"
            style={{
              padding: "var(--mantine-spacing-xs)",
              cursor: isDragging ? "grabbing" : "pointer",
              minWidth: "fit-content",
              scrollMargin: "var(--mantine-spacing-md)", // Adds padding when scrollIntoView is called
              ...(backgroundColor && { backgroundColor }),
              border: `2px solid ${borderColor}`,
              transition: "background-color 0.15s, border-color 0.15s",
            }}
          >
            {/* Main content area */}
            <Box
              style={{
                flex: 1,
                minWidth: 0,
              }}
            >
              <Group gap="xs" wrap="nowrap">
                {/* Chevron for expand/collapse */}
                {hasAnyChildren ? (
                  <ActionIcon
                    component="button"
                    onClick={handleToggle}
                    variant="subtle"
                    size={"md"}
                  >
                    <Box
                      component={motion.div}
                      animate={{ rotate: isExpanded ? 0 : -90 }}
                      transition={{ duration: 0.2 }}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        width: "1rem",
                        height: "1rem",
                      }}
                    >
                      <IconChevronDown size="1rem" />
                    </Box>
                  </ActionIcon>
                ) : (
                  <Box w="1rem" />
                )}

                {/* Component icon */}
                <ThemeIcon size="sm" variant="light" color="gray">
                  {nodeIcon}
                </ThemeIcon>

                {/* Name/Label with optional slot badge above */}
                <Box style={{ flex: 1, minWidth: 0, textAlign: "left" }}>
                  <Stack gap={2}>
                    {/* Slot badge above name if this is a slot prop */}
                    {slotName && (
                      <Badge size="xs" variant="light" color="blue">
                        {slotName}
                      </Badge>
                    )}
                    {node.meta?.label ? (
                      <>
                        <Text size="sm" fw={500} lineClamp={1}>
                          {node.meta.label}
                        </Text>
                        <Text size="xs" c="dimmed" lineClamp={1}>
                          {node.type}
                        </Text>
                      </>
                    ) : (
                      <Text size="sm" lineClamp={1}>
                        {node.type}
                      </Text>
                    )}
                    
                    {/* Collapsed slot badges - show below name when node has slots but is collapsed */}
                    {!isExpanded && slotProps.length > 0 && (
                      <Group gap={4} wrap="wrap" mt={2}>
                        {slotProps.map((slot) => {
                          // For TablerIcon, try to show the actual icon
                          if (slot.node.type === "TablerIcon" && slot.node.props?.icon) {
                            const IconComp = getTablerIcon(slot.node.props.icon as string);
                            if (IconComp) {
                              return (
                                <Tooltip key={slot.propName} label={slot.propName}>
                                  <Badge
                                    size="xs"
                                    variant="light"
                                    color="gray"
                                    leftSection={createElement(IconComp, { size: "0.625rem" })}
                                    style={{ paddingLeft: 4, paddingRight: 6 }}
                                  >
                                    {slot.propName}
                                  </Badge>
                                </Tooltip>
                              );
                            }
                          }
                          // For other components, show component icon
                          const SlotIcon = getComponentIcon(slot.node.type);
                          return (
                            <Tooltip key={slot.propName} label={`${slot.propName}: ${slot.node.type}`}>
                              <Badge
                                size="xs"
                                variant="light"
                                color="gray"
                                leftSection={createElement(SlotIcon, { size: "0.625rem" })}
                                style={{ paddingLeft: 4, paddingRight: 6 }}
                              >
                                {slot.propName}
                              </Badge>
                            </Tooltip>
                          );
                        })}
                      </Group>
                    )}
                  </Stack>
                </Box>
              </Group>
            </Box>

            {/* Controls */}
            <Group gap={4} wrap="nowrap">
              {/* Missing children indicator - show when component needs specific children */}
              {missingChildrenInfo.hasMissingChildren && (
                <Tooltip
                  multiline
                  label={missingChildrenInfo.tooltipLabel}
                  styles={{
                    tooltip: {
                      whiteSpace: "pre-wrap",
                    },
                  }}
                >
                  <ThemeIcon size="md" variant="light" color="red">
                    <IconAlertTriangle size="0.875rem" />
                  </ThemeIcon>
                </Tooltip>
              )}

              {/* Hidden indicator - show when node is manually hidden (yellow like responsive) */}
              {isHidden && (
                <Tooltip label={t("componentHidden")}>
                  <ThemeIcon size="md" variant="subtle" color="yellow">
                    <IconEyeOff size="0.875rem" />
                  </ThemeIcon>
                </Tooltip>
              )}

              {/* Visibility indicator - show when node has visibility props */}
              {visibilityInfo.hasVisibilityProps && (
                <Tooltip
                  multiline
                  label={visibilityInfo.tooltipLabel}
                  styles={{
                    tooltip: {
                      whiteSpace: "pre-wrap",
                    },
                  }}
                >
                  <ThemeIcon size="md" variant="subtle" color="yellow">
                    <IconEyeOff size="0.875rem" />
                  </ThemeIcon>
                </Tooltip>
              )}

              {/* Outline indicator - toggle on click */}
              <Tooltip label={isOutlined ? t("removeOutline") : t("showOutline")}>
                <Box
                  mr={"xs"}
                  data-outline-toggle
                  onClick={handleOutlineToggle}
                  style={{ cursor: "pointer", lineHeight: 0 }}
                >
                  <RadioIndicator checked={isOutlined} size="sm" color="blue" />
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
                    {t("rename")}
                  </Menu.Item>

                  <Menu.Item
                    leftSection={isHidden ? <IconEye size="0.875rem" /> : <IconEyeOff size="0.875rem" />}
                    onClick={handleToggleVisibility}
                  >
                    {isHidden ? t("showComponent") : t("hideComponent")}
                  </Menu.Item>

                  {/* Toggle force open for overlay components (Modal, Drawer, Popover, etc.) */}
                  {isOverlayComponent && (
                    <Menu.Item
                      leftSection={isForceOpen ? <IconExternalLinkOff size="0.875rem" /> : <IconExternalLink size="0.875rem" />}
                      onClick={handleToggleForceOpen}
                    >
                      {isForceOpen ? t("closeInEditor") : t("openInEditor")}
                    </Menu.Item>
                  )}

                  {/* Slots cannot be duplicated */}
                  {!isSlot && (
                    <Menu.Item
                      leftSection={<IconCopy size="0.875rem" />}
                      onClick={handleDuplicate}
                    >
                      {t("duplicate")}
                    </Menu.Item>
                  )}

                  {canMove && (
                    <Menu position="left-start" trigger="hover" withinPortal>
                      <Menu.Target>
                        <Menu.Item rightSection={<IconChevronDown size="0.75rem" style={{ transform: "rotate(-90deg)" }} />}>
                          {t("move")}
                        </Menu.Item>
                      </Menu.Target>
                      <Menu.Dropdown>
                        <Menu.Item
                          leftSection={<IconArrowUp size="0.875rem" />}
                          onClick={handleMoveUp}
                          disabled={!canMoveUp}
                        >
                          {t("moveUp")}
                        </Menu.Item>
                        <Menu.Item
                          leftSection={<IconArrowDown size="0.875rem" />}
                          onClick={handleMoveDown}
                          disabled={!canMoveDown}
                        >
                          {t("moveDown")}
                        </Menu.Item>
                        <Menu.Divider />
                        <Menu.Item
                          leftSection={<IconArrowBarToUp size="0.875rem" />}
                          onClick={handleMoveToStart}
                          disabled={nodeIndex === 0}
                        >
                          {t("moveToStart")}
                        </Menu.Item>
                        <Menu.Item
                          leftSection={<IconArrowBarToDown size="0.875rem" />}
                          onClick={handleMoveToEnd}
                          disabled={nodeIndex === siblings.length - 1}
                        >
                          {t("moveToEnd")}
                        </Menu.Item>
                      </Menu.Dropdown>
                    </Menu>
                  )}

                  <Menu.Divider />

                  <Menu.Item
                    color="red"
                    leftSection={<IconTrash size="0.875rem" />}
                    onClick={handleDelete}
                  >
                    {t("delete")}
                  </Menu.Item>
                </Menu.Dropdown>
              </Menu>

              {/* Add child button - only if component can have children */}
              {canNodeHaveChildren && (
                <AddComponentPopup
                  onSelect={handleAddChild}
                  tooltipLabel={t("addChild")}
                />
              )}
            </Group>
          </Paper>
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
              <Box
                style={{
                  marginLeft: "12px",
                  paddingLeft: "12px",
                  borderLeft:
                    "1px solid color-mix(in srgb, var(--mantine-color-dimmed) 50%, transparent)",
                }}
              >
                <Stack gap="xs" mt="xs">
                  {node.children?.map((child) => (
                    <NodeTreeItem
                      key={child.id}
                      node={child}
                      depth={depth + 1}
                    />
                  ))}
                </Stack>
              </Box>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Slot props as NodeTreeItems - only show when expanded */}
        <AnimatePresence initial={false}>
          {slotProps.length > 0 && isExpanded && (
            <motion.div
              key="slots"
              variants={childrenVariants}
              initial="hidden"
              animate="visible"
              exit="hidden"
              style={{ overflow: "hidden" }}
            >
              <Box
                style={{
                  marginLeft: "12px",
                  paddingLeft: "12px",
                  borderLeft:
                    "1px solid color-mix(in srgb, var(--mantine-color-dimmed) 50%, transparent)",
                }}
              >
                <Stack gap="xs" mt="xs">
                  {slotProps.map((slot) => (
                    <NodeTreeItem
                      key={slot.node.id}
                      node={slot.node}
                      depth={depth + 1}
                      slotName={slot.propName}
                      slotParentId={node.id}
                    />
                  ))}
                </Stack>
              </Box>
            </motion.div>
          )}
        </AnimatePresence>
      </Box>
    </motion.div>
  );
}

/**
 * Memoized NodeTreeItem component
 * Only re-renders when the node data or slot info changes
 */
export const NodeTreeItem = React.memo(
  NodeTreeItemInner,
  (prevProps, nextProps) => {
    // Only re-render if the node data actually changed
    // This prevents re-renders from parent context changes
    return (
      prevProps.node === nextProps.node &&
      prevProps.depth === nextProps.depth &&
      prevProps.slotName === nextProps.slotName &&
      prevProps.slotParentId === nextProps.slotParentId
    );
  }
);
