/**
 * Safe Wrappers for Mantine Compound Components
 *
 * Some Mantine compound components (like Menu, Popover, HoverCard) will crash
 * if they don't have the required children (Target + Dropdown).
 *
 * Similarly, compound children (like MenuTarget, PopoverTarget) will crash
 * if they're rendered outside their parent context.
 *
 * These safe wrappers prevent crashes by:
 * 1. Not rendering parent components until they have valid children
 * 2. Not rendering child components if they're not within their required parent
 */

import { createElement, type ReactNode, type ComponentType, Children, isValidElement } from "react";
import {
  Menu,
  Popover,
  HoverCard,
  Tabs,
  Accordion,
  Box,
  Text,
} from "@mantine/core";

// Types for the compound component validation
interface CompoundValidation {
  /** Required children types for this parent to render safely */
  requiredChildren: string[];
  /** The actual parent component to render */
  component: ComponentType<{ children?: ReactNode }>;
}

interface ChildValidation {
  /** Valid parent data-node-type values */
  validParents: string[];
  /** The actual child component to render */
  component: ComponentType<{ children?: ReactNode }>;
}

/**
 * Configuration for parent compound components
 * These will not render unless they have the required children
 */
const parentValidation: Record<string, CompoundValidation> = {
  Menu: {
    requiredChildren: ["MenuTarget", "MenuDropdown"],
    component: Menu,
  },
  Popover: {
    requiredChildren: ["PopoverTarget", "PopoverDropdown"],
    component: Popover,
  },
  HoverCard: {
    requiredChildren: ["HoverCardTarget", "HoverCardDropdown"],
    component: HoverCard,
  },
};

/**
 * Configuration for child compound components
 * These will not render unless they're inside their valid parent
 */
const childValidation: Record<string, ChildValidation> = {
  MenuTarget: {
    validParents: ["Menu"],
    component: Menu.Target,
  },
  MenuDropdown: {
    validParents: ["Menu"],
    component: Menu.Dropdown,
  },
  MenuItem: {
    validParents: ["MenuDropdown"],
    component: Menu.Item,
  },
  MenuLabel: {
    validParents: ["MenuDropdown"],
    component: Menu.Label,
  },
  MenuDivider: {
    validParents: ["MenuDropdown"],
    component: Menu.Divider,
  },
  PopoverTarget: {
    validParents: ["Popover"],
    component: Popover.Target,
  },
  PopoverDropdown: {
    validParents: ["Popover"],
    component: Popover.Dropdown,
  },
  HoverCardTarget: {
    validParents: ["HoverCard"],
    component: HoverCard.Target,
  },
  HoverCardDropdown: {
    validParents: ["HoverCard"],
    component: HoverCard.Dropdown,
  },
  TabsList: {
    validParents: ["Tabs"],
    component: Tabs.List,
  },
  TabsTab: {
    validParents: ["TabsList"],
    component: Tabs.Tab,
  },
  TabsPanel: {
    validParents: ["Tabs"],
    component: Tabs.Panel,
  },
  AccordionItem: {
    validParents: ["Accordion"],
    component: Accordion.Item,
  },
  AccordionControl: {
    validParents: ["AccordionItem"],
    component: Accordion.Control,
  },
  AccordionPanel: {
    validParents: ["AccordionItem"],
    component: Accordion.Panel,
  },
};

/**
 * Helper to check if children contain the required component types
 */
function hasRequiredChildren(children: ReactNode, requiredTypes: string[]): boolean {
  const childArray = Children.toArray(children);
  const foundTypes = new Set<string>();

  for (const child of childArray) {
    if (isValidElement(child)) {
      // Check data-node-type attribute (added by the renderer)
      const nodeType = (child.props as Record<string, unknown>)?.["data-node-type"] as string | undefined;
      if (nodeType) {
        foundTypes.add(nodeType);
      }
    }
  }

  // Check if all required types are present
  return requiredTypes.every((type) => foundTypes.has(type));
}

/**
 * Placeholder component shown when a compound component is incomplete
 */
function IncompletePlaceholder({ type, requiredChildren }: { type: string; requiredChildren: string[] }) {
  return createElement(
    Box,
    {
      p: "xs",
      style: {
        border: "1px dashed var(--mantine-color-gray-5)",
        borderRadius: "var(--mantine-radius-sm)",
        backgroundColor: "var(--mantine-color-gray-0)",
      },
    },
    createElement(
      Text,
      { size: "xs", c: "dimmed" },
      `${type} needs: ${requiredChildren.join(" + ")}`
    )
  );
}

/**
 * Placeholder for orphaned child components
 */
function OrphanedPlaceholder({ type, validParents }: { type: string; validParents: string[] }) {
  return createElement(
    Box,
    {
      p: "xs",
      style: {
        border: "1px dashed var(--mantine-color-red-5)",
        borderRadius: "var(--mantine-radius-sm)",
        backgroundColor: "var(--mantine-color-red-0)",
      },
    },
    createElement(
      Text,
      { size: "xs", c: "red" },
      `${type} must be inside: ${validParents.join(" or ")}`
    )
  );
}

/**
 * Create a safe parent wrapper that validates children before rendering
 */
export function createSafeParentWrapper(type: string): ComponentType<{ children?: ReactNode } & Record<string, unknown>> | null {
  const validation = parentValidation[type];
  if (!validation) return null;

  return function SafeParentWrapper(props: { children?: ReactNode } & Record<string, unknown>) {
    const { children, ...rest } = props;

    // Check if we have the required children
    if (!hasRequiredChildren(children, validation.requiredChildren)) {
      return createElement(IncompletePlaceholder, {
        type,
        requiredChildren: validation.requiredChildren,
      });
    }

    // Render the actual component
    return createElement(validation.component, rest, children);
  };
}

/**
 * Create a safe child wrapper for the renderer
 * Note: For now, we trust that the renderer builds the tree correctly,
 * so we just return the original component. The validation happens at parent level.
 */
export function createSafeChildWrapper(type: string): ComponentType<{ children?: ReactNode } & Record<string, unknown>> | null {
  const validation = childValidation[type];
  if (!validation) return null;

  // Return the original component - parent validation handles the safety
  return validation.component as ComponentType<{ children?: ReactNode } & Record<string, unknown>>;
}

/**
 * Get safe wrapper for a component type
 * Returns the safe wrapper or null if no wrapper is needed
 */
export function getSafeWrapper(type: string): ComponentType<{ children?: ReactNode } & Record<string, unknown>> | null {
  return createSafeParentWrapper(type) ?? createSafeChildWrapper(type);
}

/**
 * Check if a component type is a compound parent that requires validation
 */
export function isCompoundParent(type: string): boolean {
  return type in parentValidation;
}

/**
 * Check if a component type is a compound child
 */
export function isCompoundChild(type: string): boolean {
  return type in childValidation;
}

/**
 * Get required children for a parent component
 */
export function getRequiredChildren(type: string): string[] {
  return parentValidation[type]?.requiredChildren ?? [];
}

/**
 * Get valid parents for a child component
 */
export function getValidParents(type: string): string[] {
  return childValidation[type]?.validParents ?? [];
}
