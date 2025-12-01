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
 */

import { useCallback, type DragEvent } from "react";
import { motion, AnimatePresence, LayoutGroup } from "framer-motion";
import { Box, Stack, Text } from "@mantine/core";
import type { PageNode } from "@shared/schemas";
import { usePageEditorContext } from "../editor/page/PageEditorContext";
import { AddComponentPopup } from "./AddComponentPopup";
import { getDefaultPropsForType } from "./default-props";
import { DragDropProvider, useDragDrop } from "./dnd";
import { NodeTreeItem } from "./NodeTreeItem";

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
function PageNodeTreeInner() {
  const { nodesJson, selectNode, addNode } = usePageEditorContext();
  const { cancelDrag } = useDragDrop();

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

  // Handle drag end at document level
  const handleDragEnd = useCallback(() => {
    cancelDrag();
  }, [cancelDrag]);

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
    <Box 
      onClick={handleClickOutside}
      onDragEnd={handleDragEnd}
      style={{ minHeight: "100%" }}
    >
      <LayoutGroup>
        <Stack gap={4}>
          <AnimatePresence mode="popLayout" initial={false}>
            {nodesJson.map((node) => (
              <motion.div
                key={node.id}
                layout
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10, transition: { duration: 0.15 } }}
                transition={{
                  layout: { type: "spring", stiffness: 500, damping: 30 },
                  opacity: { duration: 0.2 },
                }}
              >
                <NodeTreeItem node={node} />
              </motion.div>
            ))}
          </AnimatePresence>
        </Stack>
      </LayoutGroup>

      {/* Root drop zone at bottom */}
      <RootDropZone />

      {/* Add component button at bottom */}
      <Box mt="md" px="xs">
        <AddComponentPopup
          onSelect={handleAddRootComponent}
          buttonVariant="button"
          buttonLabel="Add Component"
          fullWidth
        />
      </Box>
    </Box>
  );
}

/**
 * Main PageNodeTree component
 * Wraps the tree with DragDropProvider
 */
export function PageNodeTree() {
  const { nodesJson, moveNode } = usePageEditorContext();

  return (
    <DragDropProvider nodesJson={nodesJson} onMoveNode={moveNode}>
      <PageNodeTreeInner />
    </DragDropProvider>
  );
}
