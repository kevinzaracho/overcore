/**
 * Page Renderer
 *
 * Renders a PageNode tree to React components.
 * Uses Mantine components based on the node type.
 *
 * This is the unified renderer for both Pages and Examples.
 */

import type { ReactNode, ElementType } from "react";
import { createElement, Fragment } from "react";
import { Box, Alert } from "@mantine/core";
import { IconAlertCircle } from "@tabler/icons-react";
import type { PageNode } from "@shared/schemas";
import { mantineComponentsMap } from "./mantine-components";
import { fillRequiredProps } from "./required-props";
import { TablerIcon } from "./components/TablerIcon";
import { 
  isCompoundChild,
  getValidParents,
  requiresRefChild,
} from "./safe-wrappers";

/**
 * Slot value interface - represents a component in a slot prop
 * Can be either a simple SlotValue or a full PageNode
 */
interface SlotValue {
  type: string;
  props?: Record<string, unknown>;
  // If it has an id, it's a PageNode
  id?: string;
  children?: PageNode[];
  meta?: PageNode["meta"];
}

/**
 * Check if a value is a slot value (has type and optionally props)
 */
function isSlotValue(value: unknown): value is SlotValue {
  return (
    typeof value === "object" &&
    value !== null &&
    "type" in value &&
    typeof (value as SlotValue).type === "string"
  );
}

/**
 * Check if a slot value is a full PageNode (has id)
 */
function isPageNode(value: SlotValue): value is PageNode {
  return "id" in value && typeof value.id === "string";
}

/**
 * Render options passed to slot renderer (subset of PageRendererOptions)
 */
type SlotRenderOptions = {
  onNodeClick?: (nodeId: string, event: React.MouseEvent) => void;
  onNodeOutline?: (nodeId: string | null) => void;
  outlinedNodeId?: string | null;
  editorMode?: boolean;
};

/**
 * Render a slot value to a React element
 * Supports TablerIcon, any Mantine component, or full PageNode
 */
function renderSlotValue(slotValue: SlotValue, options: SlotRenderOptions = {}): ReactNode {
  // Check for _hidden on full PageNodes first (before any special cases)
  if (isPageNode(slotValue) && slotValue.meta?._hidden) {
    return null;
  }

  // Special case for TablerIcon - simple rendering
  if (slotValue.type === "TablerIcon" && slotValue.props?.icon) {
    return createElement(TablerIcon, {
      icon: slotValue.props.icon as string,
      color: (slotValue.props.color as string) || "currentColor",
      size: (slotValue.props.size as string) || "1em",
      strokeWidth: (slotValue.props.strokeWidth as number) || 2,
    });
  }

  // If it's a full PageNode, render it recursively
  if (isPageNode(slotValue)) {
    // Pass a subset of options to avoid circular dependency
    return renderPageNode(slotValue, {
      onNodeClick: options.onNodeClick,
      onNodeOutline: options.onNodeOutline,
      outlinedNodeId: options.outlinedNodeId,
      editorMode: options.editorMode,
    });
  }

  // For other component types, try to get the component from the map
  const Component = mantineComponentsMap[slotValue.type];
  if (Component) {
    return createElement(Component, slotValue.props ?? {});
  }

  // Unknown component type
  return null;
}

/**
 * Renderer options
 */
export interface PageRendererOptions {
  /** Additional custom components to use */
  customComponents?: Record<string, ElementType>;
  /** Event handlers registry */
  eventHandlers?: Record<string, (...args: unknown[]) => unknown>;
  /** Called when a node is clicked (for editor selection) */
  onNodeClick?: (nodeId: string, event: React.MouseEvent) => void;
  /** Called when outline should change (canvas click) */
  onNodeOutline?: (nodeId: string | null) => void;
  /** Called when clicking on empty canvas area (deselect) */
  onCanvasClick?: () => void;
  /** Currently selected node ID (for highlighting in inspector) */
  selectedNodeId?: string | null;
  /** Currently outlined node ID (for outline visualization) */
  outlinedNodeId?: string | null;
  /** Whether we're in editor mode (adds click handlers, highlights) */
  editorMode?: boolean;
}

/**
 * Render an unknown component fallback (inline to avoid Fast Refresh warning)
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars -- _nodeId is unused
function renderUnknownComponent(type: string, _nodeId: string): ReactNode {
  return createElement(
    Alert,
    {
      color: "red",
      title: "Unknown Component",
      icon: createElement(IconAlertCircle, { size: 16 }),
    } as Record<string, unknown>,
    `Component type "${type}" is not recognized`
  );
}

/**
 * Render a single PageNode to a React element
 */
export function renderPageNode(
  node: PageNode,
  options: PageRendererOptions = {},
  parentType?: string
): ReactNode {
  const {
    customComponents = {},
    eventHandlers = {},
    onNodeClick,
    onNodeOutline,
    outlinedNodeId,
    editorMode = false,
  } = options;

  // Skip hidden nodes (don't render them on the canvas)
  if (node.meta?._hidden) {
    return null;
  }

  // Get the component from custom components or Mantine map
  const Component =
    customComponents[node.type] ?? mantineComponentsMap[node.type];

  if (!Component) {
    return renderUnknownComponent(node.type, node.id);
  }
  
  // Check if this is a compound child that requires a valid parent
  // Don't render orphaned compound children to prevent crashes
  if (isCompoundChild(node.type)) {
    const validParents = getValidParents(node.type);
    if (parentType && !validParents.includes(parentType)) {
      return null; // Orphaned - don't render
    }
    if (!parentType && validParents.length > 0) {
      return null; // At root level but requires parent - don't render
    }
  }
  
  // Check if this component requires a single child that accepts refs (e.g., MenuTarget, Tooltip)
  // Don't render if missing required child to prevent crashes
  if (requiresRefChild(node.type)) {
    if (!node.children || node.children.length === 0) {
      return null; // Missing required ref child - don't render
    }
  }

  // Process props - first fill in any missing required props to prevent crashes
  const propsWithRequired = fillRequiredProps(
    node.type,
    node.props ?? {},
    node.id
  );
  const processedProps: Record<string, unknown> = { ...propsWithRequired };

  // Process slot props (leftSection, rightSection, children for ActionIcon, icon for Alert, etc.)
  const slotProps = ["leftSection", "rightSection", "children", "icon"];
  for (const slotProp of slotProps) {
    const propValue = processedProps[slotProp];
    if (isSlotValue(propValue)) {
      processedProps[slotProp] = renderSlotValue(propValue, {
        onNodeClick,
        onNodeOutline,
        outlinedNodeId,
        editorMode,
      });
    }
  }

  // Process event handler strings
  if (processedProps.onClick && typeof processedProps.onClick === "string") {
    const handlerName = processedProps.onClick;
    processedProps.onClick =
      eventHandlers[handlerName] ??
      (() => {
        console.warn(`Event handler "${handlerName}" not found`);
      });
  }

  if (processedProps.onChange && typeof processedProps.onChange === "string") {
    const handlerName = processedProps.onChange;
    processedProps.onChange =
      eventHandlers[handlerName] ??
      (() => {
        console.warn(`Event handler "${handlerName}" not found`);
      });
  }

  if (processedProps.onSubmit && typeof processedProps.onSubmit === "string") {
    const handlerName = processedProps.onSubmit;
    processedProps.onSubmit =
      eventHandlers[handlerName] ??
      (() => {
        console.warn(`Event handler "${handlerName}" not found`);
      });
  }

  // Render children recursively, passing current node type as parent
  // For components requiring ref children (MenuTarget, Tooltip, etc.), we need to pass
  // the child element directly without Fragment wrappers
  const isRefChildComponent = requiresRefChild(node.type);
  
  const children = node.children?.map((child, idx) => {
    const rendered = renderPageNode(child, options, node.type);
    
    // For ref child components, return the rendered element directly (first child only)
    if (isRefChildComponent && idx === 0) {
      return rendered;
    }
    
    const key = child.id ?? `${node.type}-child-${idx}`;
    return <Fragment key={key}>{rendered}</Fragment>;
  });

  // Add data attributes for the editor
  if (editorMode) {
    processedProps["data-node-id"] = node.id;
    processedProps["data-node-type"] = node.type;

    // Add outline styling (from RadioIndicator toggle or canvas click)
    if (outlinedNodeId === node.id) {
      processedProps.style = {
        ...((processedProps.style as object) ?? {}),
        outline: "2px solid var(--mantine-color-blue-5)",
        outlineOffset: "2px",
      };
    }

    // Add click handler for selection and outline
    // Use onClickCapture to handle the event in the CAPTURE phase (before bubbling)
    // This ensures we intercept the click BEFORE Mantine's internal handlers
    // (which use cloneElement to override onClick on child components)
    if (onNodeClick || onNodeOutline) {
      processedProps.onClickCapture = (e: React.MouseEvent) => {
        // Find the closest element with data-node-id from the actual click target
        const target = e.target as HTMLElement;
        const closestNode = target.closest('[data-node-id]');
        
        // Only process if this node is the one that was actually clicked
        // (the closest data-node-id to the click target)
        if (closestNode && closestNode.getAttribute('data-node-id') === node.id) {
          e.stopPropagation();
          e.preventDefault();
          if (onNodeClick) {
            onNodeClick(node.id, e);
          }
          if (onNodeOutline) {
            onNodeOutline(node.id);
          }
        }
        // If not our node, let the event continue to propagate
      };
    }
  }

  // If there are children, add them to props
  if (children && children.length > 0) {
    // For ref child components, pass only the first child directly (no array, no fragment)
    if (isRefChildComponent) {
      processedProps.children = children[0];
    } else {
      processedProps.children = children.length === 1 ? children[0] : children;
    }
  }

  return createElement(Component, processedProps);
}

/**
 * Render a full page from an array of root PageNodes
 */
export function renderPage(
  nodes: PageNode[],
  options: PageRendererOptions = {}
): ReactNode {
  const handleCanvasClick = (e: React.MouseEvent) => {
    // Only trigger if clicking directly on the canvas root, not on a component
    const target = e.target as HTMLElement;
    const closestNode = target.closest('[data-node-id]');
    
    // If there's no component under the click, it's an empty area
    if (!closestNode && options.onCanvasClick) {
      options.onCanvasClick();
    }
  };

  return (
    <Box data-page-root onClick={options.editorMode ? handleCanvasClick : undefined}>
      {nodes.map((node) => (
        <Fragment key={node.id}>{renderPageNode(node, options)}</Fragment>
      ))}
    </Box>
  );
}

/**
 * Convert legacy ElementNode format to PageNode format
 * For backwards compatibility with the old renderer
 */
export function convertElementNodeToPageNode(node: {
  component: string;
  props?: Record<string, unknown>;
  children?: unknown | unknown[];
}): PageNode {
  const children = node.children
    ? Array.isArray(node.children)
      ? node.children
      : [node.children]
    : [];

  return {
    id: (node.props?.id as string) ?? crypto.randomUUID(),
    type: node.component,
    props: node.props,
    children: children
      .filter(
        (
          child
        ): child is {
          component: string;
          props?: Record<string, unknown>;
          children?: unknown;
        } => typeof child === "object" && child !== null && "component" in child
      )
      .map(convertElementNodeToPageNode),
  };
}
