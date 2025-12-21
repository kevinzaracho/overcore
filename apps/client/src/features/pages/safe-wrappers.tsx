/**
 * Safe Wrappers for Mantine Compound Components
 *
 * Some Mantine compound components (like Menu, Popover, HoverCard) will crash
 * if they don't have the required children (Target + Dropdown).
 *
 * Similarly, compound children (like MenuTarget, PopoverTarget) will crash
 * if they're rendered outside their parent context.
 *
 * Some components (like MenuTarget, Tooltip) REQUIRE a single child element
 * that accepts refs - fragments, strings, or multiple children will crash.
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
  Accordion: ["AccordionItem"],
  AccordionItem: ["AccordionControl", "AccordionPanel"],
  Tabs: ["TabsList", "TabsPanel"],
  TabsList: ["TabsTab"],
  Grid: ["GridCol"],
  List: ["ListItem"],
  Table: ["TableThead", "TableTbody"],
  TableThead: ["TableTr"],
  TableTbody: ["TableTr"],
  TableTr: ["TableTh", "TableTd"],
  Stepper: ["StepperStep"],
  Timeline: ["TimelineItem"],
  RadioGroup: ["Radio"],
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
  GridCol: ["Grid"],
  ListItem: ["List"],
  TableThead: ["Table"],
  TableTbody: ["Table"],
  TableTr: ["TableThead", "TableTbody"],
  TableTh: ["TableTr"],
  TableTd: ["TableTr"],
  StepperStep: ["Stepper"],
  TimelineItem: ["Timeline"],
  Radio: ["RadioGroup"],
};

/**
 * Components that REQUIRE a single child element that accepts refs.
 * These components will crash if they receive:
 * - No children
 * - Fragments as children
 * - Strings/numbers as children
 * - Multiple children
 * 
 * The child must be an element or component that forwards refs.
 */
const componentsRequiringRefChild: Set<string> = new Set([
  "MenuTarget",
  "PopoverTarget", 
  "HoverCardTarget",
  "Tooltip",
  "Indicator",
]);

/**
 * For components requiring ref children, this maps to suggested default children
 */
const suggestedRefChildren: Record<string, string> = {
  MenuTarget: "Button",
  PopoverTarget: "Button",
  HoverCardTarget: "Button",
  Tooltip: "Button",
  Indicator: "Avatar",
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

/**
 * Check if a component requires a single child that accepts refs
 */
export function requiresRefChild(type: string): boolean {
  return componentsRequiringRefChild.has(type);
}

/**
 * Get suggested child type for components requiring ref children
 */
export function getSuggestedRefChild(type: string): string | undefined {
  return suggestedRefChildren[type];
}

/**
 * Get all component types that require specific children (for UI indicators)
 */
export function getComponentChildRequirements(type: string): {
  requiresRefChild: boolean;
  requiredChildren: string[];
  suggestedChild?: string;
} {
  return {
    requiresRefChild: requiresRefChild(type),
    requiredChildren: getRequiredChildren(type),
    suggestedChild: getSuggestedRefChild(type),
  };
}
