/**
 * Playground Canvas
 * 
 * The canvas/render area for the mini-editor.
 * Renders nodes and handles click selection with outlines.
 */

import { Box, Paper, ScrollArea } from "@mantine/core";
import { useCallback, createElement, Fragment, type ReactNode } from "react";
import { mantineComponentsMap } from "@overcore/renderer";
import { usePlaygroundContext } from "./usePlaygroundContext";
import type { PlaygroundNode } from "./types";

/**
 * Render a single playground node
 */
function renderPlaygroundNode(
  node: PlaygroundNode,
  selectedNodeId: string | null,
  onSelect: (nodeId: string) => void,
): ReactNode {
  const Component = mantineComponentsMap[node.type];
  
  if (!Component) {
    return null;
  }

  const isSelected = node.id === selectedNodeId;
  const props: Record<string, unknown> = { ...node.props };

  // Render children recursively
  if (node.children && node.children.length > 0) {
    const childElements = node.children.map((child) => (
      <Fragment key={child.id}>
        {renderPlaygroundNode(child, selectedNodeId, onSelect)}
      </Fragment>
    ));
    props.children = childElements.length === 1 ? childElements[0] : childElements;
  }

  // Add selection handling
  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onSelect(node.id);
  };

  // Add data attributes and outline styling
  const style: React.CSSProperties = {
    ...(props.style as React.CSSProperties ?? {}),
    cursor: "pointer",
  };

  if (isSelected) {
    style.outline = "2px solid var(--mantine-color-blue-5)";
    style.outlineOffset = "2px";
  }

  return createElement(Component, {
    ...props,
    key: node.id,
    "data-node-id": node.id,
    "data-node-type": node.type,
    style,
    onClick: handleClick,
  });
}

export function PlaygroundCanvas() {
  const { nodes, selectedNodeId, selectNode } = usePlaygroundContext();

  const handleCanvasClick = useCallback(() => {
    selectNode(null);
  }, [selectNode]);

  return (
    <Box h="100%" onClick={handleCanvasClick}>
      <ScrollArea h="100%" type="auto">
        <Paper
          p={nodes.length > 0 ? "xl" : 0}
          radius={0}
          style={{
            background: "var(--mantine-color-body)",
          }}
        >
          {nodes.map((node) => (
            <Fragment key={node.id}>
              {renderPlaygroundNode(node, selectedNodeId, selectNode)}
            </Fragment>
          ))}
        </Paper>
      </ScrollArea>
    </Box>
  );
}
