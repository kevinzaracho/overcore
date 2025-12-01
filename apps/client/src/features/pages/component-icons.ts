/**
 * Component Category Icons
 * 
 * Maps component categories and types to Tabler icons
 */

import {
  IconLayoutDistributeHorizontal,
  IconForms,
  IconTypography,
  IconBell,
  IconTable,
  IconMenu2,
  IconSettings,
  IconBox,
  IconStack2,
  IconLayoutColumns,
  IconLayoutGrid,
  IconSquare,
  IconMinus,
  IconSquareRoundedLetterA,
  IconCursorText,
  IconTextResize,
  IconNumber,
  IconLock,
  IconCheckbox,
  IconToggleLeft,
  IconListDetails,
  IconAdjustmentsAlt,
  IconAlertCircle,
  IconBadge,
  IconLoader,
  IconChartBar,
  IconUser,
  IconPhoto,
  IconPalette,
  IconLayoutSidebar,
  IconNote,
  IconListTree,
  IconDots,
  IconArticle,
  IconLink,
  IconCode,
  IconQuote,
  IconClick,
  IconPoint,
  IconPill,
  IconLayersIntersect,
  IconStepInto,
  IconLayoutList,
  type Icon,
} from "@tabler/icons-react";

// Category icons
export const categoryIcons: Record<string, Icon> = {
  Layout: IconLayoutDistributeHorizontal,
  Inputs: IconForms,
  Typography: IconTypography,
  Feedback: IconBell,
  DataDisplay: IconTable,
  Navigation: IconMenu2,
  Misc: IconSettings,
};

// Component-specific icons
export const componentIcons: Record<string, Icon> = {
  // Layout
  Box: IconBox,
  Container: IconBox,
  Flex: IconLayoutDistributeHorizontal,
  Stack: IconStack2,
  Group: IconLayoutColumns,
  Grid: IconLayoutGrid,
  "Grid.Col": IconLayoutGrid,
  SimpleGrid: IconLayoutGrid,
  Center: IconSquare,
  Space: IconMinus,
  Divider: IconMinus,
  AspectRatio: IconSquare,

  // Inputs
  Button: IconSquareRoundedLetterA,
  ActionIcon: IconClick,
  TextInput: IconCursorText,
  Textarea: IconTextResize,
  NumberInput: IconNumber,
  PasswordInput: IconLock,
  Checkbox: IconCheckbox,
  Switch: IconToggleLeft,
  Radio: IconPoint,
  "Radio.Group": IconPoint,
  Select: IconListDetails,
  MultiSelect: IconListDetails,
  Slider: IconAdjustmentsAlt,
  RangeSlider: IconAdjustmentsAlt,
  FileInput: IconNote,
  ColorInput: IconPalette,

  // Typography
  Title: IconTypography,
  Text: IconArticle,
  Anchor: IconLink,
  Highlight: IconArticle,
  Mark: IconArticle,
  Code: IconCode,
  Kbd: IconCode,
  Blockquote: IconQuote,
  List: IconListTree,
  "List.Item": IconListTree,

  // Feedback
  Alert: IconAlertCircle,
  Badge: IconBadge,
  Loader: IconLoader,
  Progress: IconChartBar,
  RingProgress: IconChartBar,
  Skeleton: IconBox,
  Notification: IconBell,

  // Data Display
  Avatar: IconUser,
  Card: IconNote,
  "Card.Section": IconNote,
  Image: IconPhoto,
  BackgroundImage: IconPhoto,
  ThemeIcon: IconPalette,
  Timeline: IconStepInto,
  "Timeline.Item": IconStepInto,
  Accordion: IconListTree,
  "Accordion.Item": IconListTree,
  "Accordion.Control": IconListTree,
  "Accordion.Panel": IconListTree,
  Spoiler: IconArticle,
  Table: IconTable,
  "Table.Thead": IconTable,
  "Table.Tbody": IconTable,
  "Table.Tr": IconTable,
  "Table.Th": IconTable,
  "Table.Td": IconTable,

  // Navigation
  Tabs: IconLayoutSidebar,
  "Tabs.List": IconLayoutSidebar,
  "Tabs.Tab": IconLayoutSidebar,
  "Tabs.Panel": IconLayoutSidebar,
  Breadcrumbs: IconMenu2,
  Pagination: IconDots,
  Stepper: IconStepInto,
  "Stepper.Step": IconStepInto,
  NavLink: IconLink,

  // Overlays
  Modal: IconLayersIntersect,
  Drawer: IconLayoutSidebar,
  Popover: IconLayersIntersect,
  "Popover.Target": IconLayersIntersect,
  "Popover.Dropdown": IconLayersIntersect,
  Tooltip: IconLayersIntersect,
  HoverCard: IconLayersIntersect,
  "HoverCard.Target": IconLayersIntersect,
  "HoverCard.Dropdown": IconLayersIntersect,
  Menu: IconMenu2,
  "Menu.Target": IconMenu2,
  "Menu.Dropdown": IconMenu2,
  "Menu.Item": IconMenu2,
  "Menu.Label": IconMenu2,
  "Menu.Divider": IconMenu2,

  // Misc
  Paper: IconNote,
  ScrollArea: IconLayoutList,
  Collapse: IconLayersIntersect,
  CloseButton: IconClick,
  CopyButton: IconClick,
  Indicator: IconPoint,
  Pill: IconPill,
};

/**
 * Get icon for a component type
 */
export function getComponentIcon(type: string): Icon {
  return componentIcons[type] ?? IconBox;
}

/**
 * Get icon for a component category
 */
export function getCategoryIcon(category: string): Icon {
  return categoryIcons[category] ?? IconSettings;
}

/**
 * Get category for a component type
 */
export function getComponentCategory(type: string): string {
  // Layout
  if (["Box", "Container", "Flex", "Stack", "Group", "Grid", "Grid.Col", "SimpleGrid", "Center", "Space", "Divider", "AspectRatio"].includes(type)) {
    return "Layout";
  }
  
  // Inputs
  if (["Button", "ActionIcon", "TextInput", "Textarea", "NumberInput", "PasswordInput", "Checkbox", "Switch", "Radio", "Radio.Group", "Select", "MultiSelect", "Slider", "RangeSlider", "FileInput", "ColorInput"].includes(type)) {
    return "Inputs";
  }
  
  // Typography
  if (["Title", "Text", "Anchor", "Highlight", "Mark", "Code", "Kbd", "Blockquote", "List", "List.Item"].includes(type)) {
    return "Typography";
  }
  
  // Feedback
  if (["Alert", "Badge", "Loader", "Progress", "RingProgress", "Skeleton", "Notification"].includes(type)) {
    return "Feedback";
  }
  
  // Data Display
  if (["Avatar", "Card", "Card.Section", "Image", "BackgroundImage", "ThemeIcon", "Timeline", "Timeline.Item", "Accordion", "Accordion.Item", "Accordion.Control", "Accordion.Panel", "Spoiler", "Table", "Table.Thead", "Table.Tbody", "Table.Tr", "Table.Th", "Table.Td"].includes(type)) {
    return "DataDisplay";
  }
  
  // Navigation
  if (["Tabs", "Tabs.List", "Tabs.Tab", "Tabs.Panel", "Breadcrumbs", "Pagination", "Stepper", "Stepper.Step", "NavLink"].includes(type)) {
    return "Navigation";
  }
  
  return "Misc";
}
