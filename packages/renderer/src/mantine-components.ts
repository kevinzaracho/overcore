/**
 * Mantine Components Map
 * 
 * Maps component type strings to actual Mantine components.
 * Used by the page renderer to dynamically render components from JSON.
 * 
 * IMPORTANT: Compound components use camelCase without dots (e.g., TabsList not Tabs.List)
 */

import {
  // Layout
  Box,
  Container,
  Flex,
  Stack,
  Group,
  Grid,
  SimpleGrid,
  Center,
  Space,
  Divider,
  AspectRatio,
  
  // Inputs
  Button,
  TextInput,
  Textarea,
  NumberInput,
  PasswordInput,
  Checkbox,
  Switch,
  Radio,
  Select,
  MultiSelect,
  Slider,
  RangeSlider,
  FileInput,
  ColorInput,
  
  // Typography
  Title,
  Text,
  Anchor,
  Highlight,
  Mark,
  Code,
  Kbd,
  Blockquote,
  List,
  
  // Feedback
  Alert,
  Badge,
  Loader,
  Progress,
  Rating,
  RingProgress,
  Skeleton,
  Notification,
  
  // Overlays
  Modal,
  Drawer,
  Popover,
  Tooltip,
  HoverCard,
  Menu,
  
  // Data Display
  Avatar,
  Card,
  Image,
  BackgroundImage,
  ThemeIcon,
  Timeline,
  Accordion,
  Spoiler,
  Table,
  
  // Navigation
  Tabs,
  Breadcrumbs,
  Pagination,
  Stepper,
  NavLink,
  
  // Misc
  Paper,
  ScrollArea,
  Collapse,
  ActionIcon,
  CloseButton,
  CopyButton,
  Indicator,
  Pill,
} from "@mantine/core";

import type { ElementType } from "react";

// Import custom components
import { TablerIcon } from "./components/TablerIcon";

/**
 * Map of component type strings to Mantine components
 * Compound components use camelCase (TabsList, not Tabs.List)
 */
export const mantineComponentsMap: Record<string, ElementType> = {
  // Custom components (not part of Mantine)
  TablerIcon,

  // Layout
  Box,
  Container,
  Flex,
  Stack,
  Group,
  Grid,
  GridCol: Grid.Col,
  SimpleGrid,
  Center,
  Space,
  Divider,
  AspectRatio,
  
  // Inputs
  Button,
  ActionIcon,
  TextInput,
  Textarea,
  NumberInput,
  PasswordInput,
  Checkbox,
  Switch,
  Radio,
  RadioGroup: Radio.Group,
  Select,
  MultiSelect,
  Slider,
  RangeSlider,
  FileInput,
  ColorInput,
  
  // Typography
  Title,
  Text,
  Anchor,
  Highlight,
  Mark,
  Code,
  Kbd,
  Blockquote,
  List,
  ListItem: List.Item,
  
  // Feedback
  Alert,
  Badge,
  Loader,
  Progress,
  Rating,
  RingProgress,
  Skeleton,
  Notification,
  
  // Overlays
  Modal,
  Drawer,
  Popover,
  PopoverTarget: Popover.Target,
  PopoverDropdown: Popover.Dropdown,
  Tooltip,
  HoverCard,
  HoverCardTarget: HoverCard.Target,
  HoverCardDropdown: HoverCard.Dropdown,
  Menu,
  MenuTarget: Menu.Target,
  MenuDropdown: Menu.Dropdown,
  MenuItem: Menu.Item,
  MenuLabel: Menu.Label,
  MenuDivider: Menu.Divider,
  
  // Data Display
  Avatar,
  Card,
  CardSection: Card.Section,
  Image,
  BackgroundImage,
  ThemeIcon,
  Timeline,
  TimelineItem: Timeline.Item,
  Accordion,
  AccordionItem: Accordion.Item,
  AccordionControl: Accordion.Control,
  AccordionPanel: Accordion.Panel,
  Spoiler,
  Table,
  TableThead: Table.Thead,
  TableTbody: Table.Tbody,
  TableTr: Table.Tr,
  TableTh: Table.Th,
  TableTd: Table.Td,
  
  // Navigation
  Tabs,
  TabsList: Tabs.List,
  TabsTab: Tabs.Tab,
  TabsPanel: Tabs.Panel,
  Breadcrumbs,
  Pagination,
  Stepper,
  StepperStep: Stepper.Step,
  NavLink,
  
  // Misc
  Paper,
  ScrollArea,
  Collapse,
  CloseButton,
  CopyButton,
  Indicator,
  Pill,
};

/**
 * Get component categories for the editor palette
 * Includes all compound components for easy access
 */
export const componentCategories = {
  Custom: [
    "TablerIcon",
  ],
  Layout: [
    "Box",
    "Container",
    "Flex",
    "Stack",
    "Group",
    "Grid",
    "GridCol",
    "SimpleGrid",
    "Center",
    "Space",
    "Divider",
    "AspectRatio",
  ],
  Inputs: [
    "Button",
    "ActionIcon",
    "TextInput",
    "Textarea",
    "NumberInput",
    "PasswordInput",
    "Checkbox",
    "Switch",
    "Radio",
    "RadioGroup",
    "Select",
    "MultiSelect",
    "Slider",
    "RangeSlider",
    "FileInput",
    "ColorInput",
  ],
  Typography: [
    "Title",
    "Text",
    "Anchor",
    "Highlight",
    "Mark",
    "Code",
    "Kbd",
    "Blockquote",
    "List",
    "ListItem",
  ],
  Feedback: [
    "Alert",
    "Badge",
    "Loader",
    "Progress",
    "Rating",
    "RingProgress",
    "Skeleton",
    "Notification",
  ],
  Overlays: [
    "Modal",
    "Drawer",
    "Popover",
    "PopoverTarget",
    "PopoverDropdown",
    "Tooltip",
    "HoverCard",
    "HoverCardTarget",
    "HoverCardDropdown",
    "Menu",
    "MenuTarget",
    "MenuDropdown",
    "MenuItem",
    "MenuLabel",
    "MenuDivider",
  ],
  DataDisplay: [
    "Avatar",
    "Card",
    "CardSection",
    "Image",
    "BackgroundImage",
    "ThemeIcon",
    "Timeline",
    "TimelineItem",
    "Accordion",
    "AccordionItem",
    "AccordionControl",
    "AccordionPanel",
    "Spoiler",
    "Table",
    "TableThead",
    "TableTbody",
    "TableTr",
    "TableTh",
    "TableTd",
  ],
  Navigation: [
    "Tabs",
    "TabsList",
    "TabsTab",
    "TabsPanel",
    "Breadcrumbs",
    "Pagination",
    "Stepper",
    "StepperStep",
    "NavLink",
  ],
  Misc: [
    "Paper",
    "ScrollArea",
    "Collapse",
    "CloseButton",
    "CopyButton",
    "Indicator",
    "Pill",
  ],
} as const;

/**
 * Check if a component type is valid
 */
export function isValidComponentType(type: string): boolean {
  return type in mantineComponentsMap;
}

/**
 * Get a Mantine component by type string
 */
export function getComponent(type: string): ElementType | undefined {
  return mantineComponentsMap[type];
}
