/**
 * Component Nesting Rules
 * 
 * Defines which Mantine components can be nested inside others.
 * Used for drag and drop validation.
 * 
 * IMPORTANT: All compound components use camelCase (TabsList not Tabs.List)
 */

/**
 * Components that REQUIRE a specific parent component.
 * If a component is here, it CANNOT be at root level or inside any other parent.
 */
export const requiredParent: Record<string, string[]> = {
  // Popover compound components
  PopoverTarget: ["Popover"],
  PopoverDropdown: ["Popover"],
  
  // HoverCard compound components
  HoverCardTarget: ["HoverCard"],
  HoverCardDropdown: ["HoverCard"],
  
  // Menu compound components
  MenuTarget: ["Menu"],
  MenuDropdown: ["Menu"],
  MenuItem: ["MenuDropdown"],
  MenuLabel: ["MenuDropdown"],
  MenuDivider: ["MenuDropdown"],
  
  // Tabs compound components
  TabsList: ["Tabs"],
  TabsTab: ["TabsList"],
  TabsPanel: ["Tabs"],
  
  // Card compound components
  CardSection: ["Card"],
  
  // Grid compound components
  GridCol: ["Grid"],
  
  // List compound components
  ListItem: ["List"],
  
  // Accordion compound components
  AccordionItem: ["Accordion"],
  AccordionControl: ["AccordionItem"],
  AccordionPanel: ["AccordionItem"],
  
  // Table compound components
  TableThead: ["Table"],
  TableTbody: ["Table"],
  TableTr: ["TableThead", "TableTbody"],
  TableTh: ["TableTr"],
  TableTd: ["TableTr"],
  
  // Stepper compound components
  StepperStep: ["Stepper"],
  
  // Timeline compound components
  TimelineItem: ["Timeline"],
};

/**
 * Components that can ONLY contain specific children.
 * Any other child type is not allowed.
 */
export const allowedChildren: Record<string, string[]> = {
  // Overlays
  Popover: ["PopoverTarget", "PopoverDropdown"],
  HoverCard: ["HoverCardTarget", "HoverCardDropdown"],
  Menu: ["MenuTarget", "MenuDropdown"],
  MenuDropdown: ["MenuItem", "MenuLabel", "MenuDivider"],
  
  // Navigation
  Tabs: ["TabsList", "TabsPanel"],
  TabsList: ["TabsTab"],
  
  // Layout
  Grid: ["GridCol"],
  
  // Typography
  List: ["ListItem"],
  
  // Data Display
  Table: ["TableThead", "TableTbody"],
  TableThead: ["TableTr"],
  TableTbody: ["TableTr"],
  TableTr: ["TableTh", "TableTd"],
  Accordion: ["AccordionItem"],
  AccordionItem: ["AccordionControl", "AccordionPanel"],
  Stepper: ["StepperStep"],
  Timeline: ["TimelineItem"],
  
  // Inputs
  RadioGroup: ["Radio"],
};

/**
 * Components that CANNOT have any children.
 * These are leaf nodes in the component tree.
 */
export const noChildren: string[] = [
  // Input components (no nested children)
  "TextInput",
  "Textarea", 
  "NumberInput",
  "PasswordInput",
  "Checkbox",
  "Switch",
  "Radio",
  "Select",
  "MultiSelect",
  "Slider",
  "RangeSlider",
  "FileInput",
  "ColorInput",
  
  // Layout components without children
  "Space",
  "Divider",
  
  // Feedback components
  "Loader",
  "Skeleton",
  
  // Data display
  "Image",
  "Avatar",
  
  // Specific compound parts that truly have no children
  "MenuDivider",
  // NOTE: PopoverTarget, HoverCardTarget, MenuTarget NEED exactly one child
  // that accepts refs. They are NOT in this list because they DO have children.
];

/**
 * Components that CAN be at root level (top level of the page).
 * If a component is NOT here and NOT in requiredParent, it defaults to being allowed at root.
 */
export const canBeRoot: string[] = [
  // Layout
  "Box",
  "Container",
  "Stack",
  "Flex",
  "Group",
  "Grid",
  "SimpleGrid",
  "Center",
  "Paper",
  "Space",
  "Divider",
  "AspectRatio",
  
  // Typography
  "Title",
  "Text",
  "Anchor",
  "Code",
  "Kbd",
  "Blockquote",
  "Highlight",
  "Mark",
  "List",
  
  // Inputs
  "Button",
  "ActionIcon",
  "TextInput",
  "Textarea",
  "NumberInput",
  "PasswordInput",
  "Checkbox",
  "Switch",
  "RadioGroup",
  "Select",
  "MultiSelect",
  "Slider",
  "RangeSlider",
  "FileInput",
  "ColorInput",
  
  // Feedback
  "Alert",
  "Badge",
  "Loader",
  "Progress",
  "RingProgress",
  "Skeleton",
  "Notification",
  
  // Overlays (the parent components, not their parts)
  "Modal",
  "Drawer",
  "Popover",
  "Tooltip",
  "HoverCard",
  "Menu",
  
  // Data Display
  "Card",
  "Avatar",
  "Image",
  "BackgroundImage",
  "ThemeIcon",
  "Accordion",
  "Table",
  "Timeline",
  "Spoiler",
  
  // Navigation
  "Tabs",
  "Breadcrumbs",
  "Pagination",
  "Stepper",
  "NavLink",
  
  // Misc
  "ScrollArea",
  "Collapse",
  "CloseButton",
  "CopyButton",
  "Indicator",
  "Pill",
];

/**
 * Get human-readable error message for nesting violations
 */
export function getNestingErrorMessage(
  sourceType: string,
  targetParentType: string | null
): string {
  // Check if source requires specific parent
  if (requiredParent[sourceType]) {
    const allowed = requiredParent[sourceType];
    if (targetParentType === null) {
      return `${sourceType} must be inside ${allowed.join(" or ")}`;
    }
    if (!allowed.includes(targetParentType)) {
      return `${sourceType} can only be inside ${allowed.join(" or ")}, not ${targetParentType}`;
    }
  }

  // Check if target only allows specific children
  if (targetParentType && allowedChildren[targetParentType]) {
    const allowed = allowedChildren[targetParentType];
    if (!allowed.includes(sourceType)) {
      return `${targetParentType} can only contain ${allowed.join(", ")}`;
    }
  }

  // Check if target doesn't allow children
  if (targetParentType && noChildren.includes(targetParentType)) {
    return `${targetParentType} cannot have children`;
  }

  return "Invalid move";
}

/**
 * Check if a component type requires a specific parent
 */
export function requiresParent(type: string): boolean {
  return type in requiredParent;
}

/**
 * Check if a component can be at root level
 */
export function canBeAtRoot(type: string): boolean {
  // If it requires a parent, it cannot be at root
  if (requiredParent[type]) {
    return false;
  }
  // Otherwise check if explicitly allowed at root
  return canBeRoot.includes(type);
}

/**
 * Check if a parent component has restricted children
 */
export function hasRestrictedChildren(type: string): boolean {
  return type in allowedChildren;
}

/**
 * Check if a component can have children
 */
export function canHaveChildren(type: string): boolean {
  return !noChildren.includes(type);
}

/**
 * Get allowed children for a component (empty array if no restrictions)
 */
export function getAllowedChildren(type: string): string[] {
  return allowedChildren[type] ?? [];
}

/**
 * Get required parent for a component (empty array if no requirement)
 */
export function getRequiredParent(type: string): string[] {
  return requiredParent[type] ?? [];
}
