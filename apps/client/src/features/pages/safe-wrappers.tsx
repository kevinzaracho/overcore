/**
 * Safe Wrappers for Mantine Compound Components
 *
 * Some Mantine compound components (like Menu, Popover, HoverCard) will crash
 * if they don't have the required children (Target + Dropdown).
 *
 * Similarly, compound children (like MenuTarget, PopoverTarget) will crash
 * if they're rendered outside their parent context.
 *
 * This module provides validation helpers to check component relationships
 * before rendering to prevent runtime crashes.
 */

/**
 * Configuration for parent compound components
 * Maps parent type to required children types
 */
const parentRequiredChildren: Record<string, string[]> = {
  Menu: ["MenuTarget", "MenuDropdown"],
  Popover: ["PopoverTarget", "PopoverDropdown"],
  HoverCard: ["HoverCardTarget", "HoverCardDropdown"],
};

/**
 * Configuration for child compound components
 * Maps child type to valid parent types
 */
const childValidParents: Record<string, string[]> = {
  MenuTarget: ["Menu"],
  MenuDropdown: ["Menu"],
  MenuItem: ["MenuDropdown"],
  MenuLabel: ["MenuDropdown"],
  MenuDivider: ["MenuDropdown"],
  PopoverTarget: ["Popover"],
  PopoverDropdown: ["Popover"],
  HoverCardTarget: ["HoverCard"],
  HoverCardDropdown: ["HoverCard"],
  TabsList: ["Tabs"],
  TabsTab: ["TabsList"],
  TabsPanel: ["Tabs"],
  AccordionItem: ["Accordion"],
  AccordionControl: ["AccordionItem"],
  AccordionPanel: ["AccordionItem"],
};

/**
 * Check if a component type is a compound parent that requires validation
 */
export function isCompoundParent(type: string): boolean {
  return type in parentRequiredChildren;
}

/**
 * Check if a component type is a compound child
 */
export function isCompoundChild(type: string): boolean {
  return type in childValidParents;
}

/**
 * Get required children for a parent component
 */
export function getRequiredChildren(type: string): string[] {
  return parentRequiredChildren[type] ?? [];
}

/**
 * Get valid parents for a child component
 */
export function getValidParents(type: string): string[] {
  return childValidParents[type] ?? [];
}
