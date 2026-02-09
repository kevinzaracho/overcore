/**
 * Page Node Tree
 *
 * Renders the structure tree of page nodes with:
 * - Infinite nesting with collapsible nodes (animated with Framer Motion)
 * - Drag and drop for reordering and reparenting
 * - Icons per component category
 * - Custom labels + component type display
 * - RadioIndicator for outline state (independent from selection)
 * - Context menu for rename/delete/add child
 * 
 * PERFORMANCE OPTIMIZED:
 * - Removed LayoutGroup to prevent expensive layout calculations
 * - Conditional animations based on tree size
 * - Uses Zustand selectors for minimal re-renders
 */

import { useCallback, useMemo, useDeferredValue, type DragEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Box, Stack, Text } from "@mantine/core";
import { useTranslation } from "react-i18next";
import { usePageEditorStore } from "@features/pages/store/pageEditorStore";
import { AddComponentPopup } from "./AddComponentPopup";
import { createNodeWithDefaults } from "../default-props";
import { DragDropProvider, useDragDrop } from "../dnd";
import { NodeTreeItem } from "./NodeTreeItem";

// Threshold for disabling animations (performance optimization)
const ANIMATION_THRESHOLD = 50;

/**
 * Root drop zone for dropping items at root level
 */
function RootDropZone() {
  const { 
    draggingNodeId, 
    updateDropTarget, 
    executeDrop,
    dropTargetId,
    isValidDrop,
  } = useDragDrop();

  const handleDragOver = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (!draggingNodeId) return;
    
    const rect = e.currentTarget.getBoundingClientRect();
    // Treat root zone as "after" last item
    updateDropTarget("__root__", e.clientY, rect);
  }, [draggingNodeId, updateDropTarget]);

  const handleDrop = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    executeDrop();
  }, [executeDrop]);

  const showIndicator = dropTargetId === "__root__" && draggingNodeId !== null;

  return (
    <Box
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      style={{
        minHeight: "40px",
        borderRadius: "var(--mantine-radius-sm)",
        border: showIndicator 
          ? `2px dashed ${isValidDrop ? "var(--mantine-color-blue-5)" : "var(--mantine-color-red-5)"}`
          : "2px dashed transparent",
        backgroundColor: showIndicator && isValidDrop
          ? "var(--mantine-color-blue-light)"
          : "transparent",
        transition: "all 0.15s",
        marginTop: "var(--mantine-spacing-xs)",
      }}
    />
  );
}

/**
 * Inner tree component (needs DragDropProvider context)
 */
function PageNodeTreeInner({ showAddButton = true, nodesJson }: { showAddButton?: boolean; nodesJson: import("@shared/schemas").PageNode[] }) {
  const { t } = useTranslation("pages");
  // Use individual selectors to avoid creating new objects on each render
  const selectNode = usePageEditorStore((s) => s.selectNode);
  const addNode = usePageEditorStore((s) => s.addNode);
  const { cancelDrag } = useDragDrop();

  // Count total nodes recursively for animation threshold
  const totalNodeCount = useMemo(() => {
    const countNodes = (nodes: import("@shared/schemas").PageNode[]): number => {
      return nodes.reduce((acc, node) => {
        return acc + 1 + (node.children ? countNodes(node.children) : 0);
      }, 0);
    };
    return countNodes(nodesJson);
  }, [nodesJson]);

  // Disable animations for large trees
  const useAnimations = totalNodeCount < ANIMATION_THRESHOLD;

  const handleClickOutside = useCallback(() => {
    selectNode(null);
  }, [selectNode]);

  const handleAddRootComponent = useCallback((type: string) => {
    const newNode = createNodeWithDefaults(type);
    addNode(null, newNode);
  }, [addNode]);

  // Handle drag end at document level
  const handleDragEnd = useCallback(() => {
    cancelDrag();
  }, [cancelDrag]);

  if (nodesJson.length === 0) {
    return (
      <Stack gap="md" p="md" align="center">
        <Text size="sm" c="dimmed" ta="center">
          {t("noComponentsYet")}
        </Text>
        {showAddButton && (
          <AddComponentPopup
            onSelect={handleAddRootComponent}
            buttonVariant="button"
            buttonLabel={t("addComponent")}
            fullWidth
          />
        )}
      </Stack>
    );
  }

  return (
    <Box 
      onClick={handleClickOutside}
      onDragEnd={handleDragEnd}
      style={{ minHeight: "100%" }}
    >
      {/* Removed LayoutGroup - too expensive for large trees */}
      <Stack gap="xs">
        {useAnimations ? (
          <AnimatePresence mode="popLayout" initial={false}>
            {nodesJson.map((node) => (
              <motion.div
                key={node.id}
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10, transition: { duration: 0.15 } }}
                transition={{ opacity: { duration: 0.2 } }}
              >
                <NodeTreeItem node={node} />
              </motion.div>
            ))}
          </AnimatePresence>
        ) : (
          // No animations for large trees - render directly
          nodesJson.map((node) => (
            <NodeTreeItem key={node.id} node={node} />
          ))
        )}
      </Stack>

      {/* Root drop zone at bottom */}
      <RootDropZone />

      {/* Add component button at bottom - only if showAddButton is true */}
      {showAddButton && (
        <Box mt="xs">
          <AddComponentPopup
            onSelect={handleAddRootComponent}
            buttonVariant="button"
            buttonLabel={t("addComponent")}
            fullWidth
          />
        </Box>
      )}
    </Box>
  );
}

/**
 * Main PageNodeTree component
 * Wraps the tree with DragDropProvider
 */
export function PageNodeTree({ showAddButton = true }: { showAddButton?: boolean }) {
  const nodesJson = usePageEditorStore((s) => s.nodesJson);
  const moveNode = usePageEditorStore((s) => s.moveNode);

  // Defer tree updates so they don't block higher-priority renders (canvas, inspector)
  const deferredNodes = useDeferredValue(nodesJson);

  return (
    <DragDropProvider nodesJson={nodesJson} onMoveNode={moveNode}>
      <PageNodeTreeInner showAddButton={showAddButton} nodesJson={deferredNodes} />
    </DragDropProvider>
  );
}
