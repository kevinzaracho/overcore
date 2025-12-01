/**
 * Component Category Icons
 * 
 * Maps component categories and types to Tabler icons
 * Uses camelCase for compound components (TabsList not Tabs.List)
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
  IconCircleOff,
  IconStar,
  IconSparkles,
  type Icon,
} from "@tabler/icons-react";

// Category icons
export const categoryIcons: Record<string, Icon> = {
  Custom: IconSparkles,
  Layout: IconLayoutDistributeHorizontal,
  Inputs: IconForms,
  Typography: IconTypography,
  Feedback: IconBell,
  Overlays: IconLayersIntersect,
  DataDisplay: IconTable,
  Navigation: IconMenu2,
  Misc: IconSettings,
};

// Component-specific icons (using camelCase for compound components)
export const componentIcons: Record<string, Icon> = {
  // Custom components (not part of Mantine)
  TablerIcon: IconStar,

  // Layout
  Box: IconBox,
  Container: IconBox,
  Flex: IconLayoutDistributeHorizontal,
  Stack: IconStack2,
  Group: IconLayoutColumns,
  Grid: IconLayoutGrid,
  GridCol: IconLayoutGrid,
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
  RadioGroup: IconPoint,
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
  ListItem: IconListTree,

  // Feedback
  Alert: IconAlertCircle,
  Badge: IconBadge,
  Loader: IconLoader,
  Progress: IconChartBar,
  RingProgress: IconChartBar,
  Skeleton: IconBox,
  Notification: IconBell,

  // Overlays
  Modal: IconLayersIntersect,
  Drawer: IconLayoutSidebar,
  Popover: IconLayersIntersect,
  PopoverTarget: IconLayersIntersect,
  PopoverDropdown: IconLayersIntersect,
  Tooltip: IconLayersIntersect,
  HoverCard: IconLayersIntersect,
  HoverCardTarget: IconLayersIntersect,
  HoverCardDropdown: IconLayersIntersect,
  Menu: IconMenu2,
  MenuTarget: IconMenu2,
  MenuDropdown: IconMenu2,
  MenuItem: IconMenu2,
  MenuLabel: IconMenu2,
  MenuDivider: IconMinus,

  // Data Display
  Avatar: IconUser,
  Card: IconNote,
  CardSection: IconNote,
  Image: IconPhoto,
  BackgroundImage: IconPhoto,
  ThemeIcon: IconPalette,
  Timeline: IconStepInto,
  TimelineItem: IconStepInto,
  Accordion: IconListTree,
  AccordionItem: IconListTree,
  AccordionControl: IconListTree,
  AccordionPanel: IconListTree,
  Spoiler: IconArticle,
  Table: IconTable,
  TableThead: IconTable,
  TableTbody: IconTable,
  TableTr: IconTable,
  TableTh: IconTable,
  TableTd: IconTable,

  // Navigation
  Tabs: IconLayoutSidebar,
  TabsList: IconLayoutSidebar,
  TabsTab: IconLayoutSidebar,
  TabsPanel: IconLayoutSidebar,
  Breadcrumbs: IconMenu2,
  Pagination: IconDots,
  Stepper: IconStepInto,
  StepperStep: IconStepInto,
  NavLink: IconLink,

  // Misc
  Paper: IconNote,
  ScrollArea: IconLayoutList,
  Collapse: IconLayersIntersect,
  CloseButton: IconCircleOff,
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
  // Custom
  if (["TablerIcon"].includes(type)) {
    return "Custom";
  }

  // Layout
  if (["Box", "Container", "Flex", "Stack", "Group", "Grid", "GridCol", "SimpleGrid", "Center", "Space", "Divider", "AspectRatio"].includes(type)) {
    return "Layout";
  }
  
  // Inputs
  if (["Button", "ActionIcon", "TextInput", "Textarea", "NumberInput", "PasswordInput", "Checkbox", "Switch", "Radio", "RadioGroup", "Select", "MultiSelect", "Slider", "RangeSlider", "FileInput", "ColorInput"].includes(type)) {
    return "Inputs";
  }
  
  // Typography
  if (["Title", "Text", "Anchor", "Highlight", "Mark", "Code", "Kbd", "Blockquote", "List", "ListItem"].includes(type)) {
    return "Typography";
  }
  
  // Feedback
  if (["Alert", "Badge", "Loader", "Progress", "RingProgress", "Skeleton", "Notification"].includes(type)) {
    return "Feedback";
  }
  
  // Overlays
  if (["Modal", "Drawer", "Popover", "PopoverTarget", "PopoverDropdown", "Tooltip", "HoverCard", "HoverCardTarget", "HoverCardDropdown", "Menu", "MenuTarget", "MenuDropdown", "MenuItem", "MenuLabel", "MenuDivider"].includes(type)) {
    return "Overlays";
  }
  
  // Data Display
  if (["Avatar", "Card", "CardSection", "Image", "BackgroundImage", "ThemeIcon", "Timeline", "TimelineItem", "Accordion", "AccordionItem", "AccordionControl", "AccordionPanel", "Spoiler", "Table", "TableThead", "TableTbody", "TableTr", "TableTh", "TableTd"].includes(type)) {
    return "DataDisplay";
  }
  
  // Navigation
  if (["Tabs", "TabsList", "TabsTab", "TabsPanel", "Breadcrumbs", "Pagination", "Stepper", "StepperStep", "NavLink"].includes(type)) {
    return "Navigation";
  }
  
  return "Misc";
}
