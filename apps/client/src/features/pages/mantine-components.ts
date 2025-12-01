/**
 * Mantine Components Map
 * 
 * Maps component type strings to actual Mantine components.
 * Used by the page renderer to dynamically render components from JSON.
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

/**
 * Map of component type strings to Mantine components
 */
export const mantineComponentsMap: Record<string, ElementType> = {
  // Layout
  Box,
  Container,
  Flex,
  Stack,
  Group,
  Grid,
  "Grid.Col": Grid.Col,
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
  "Radio.Group": Radio.Group,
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
  "List.Item": List.Item,
  
  // Feedback
  Alert,
  Badge,
  Loader,
  Progress,
  RingProgress,
  Skeleton,
  Notification,
  
  // Overlays
  Modal,
  Drawer,
  Popover,
  "Popover.Target": Popover.Target,
  "Popover.Dropdown": Popover.Dropdown,
  Tooltip,
  HoverCard,
  "HoverCard.Target": HoverCard.Target,
  "HoverCard.Dropdown": HoverCard.Dropdown,
  Menu,
  "Menu.Target": Menu.Target,
  "Menu.Dropdown": Menu.Dropdown,
  "Menu.Item": Menu.Item,
  "Menu.Label": Menu.Label,
  "Menu.Divider": Menu.Divider,
  
  // Data Display
  Avatar,
  Card,
  "Card.Section": Card.Section,
  Image,
  BackgroundImage,
  ThemeIcon,
  Timeline,
  "Timeline.Item": Timeline.Item,
  Accordion,
  "Accordion.Item": Accordion.Item,
  "Accordion.Control": Accordion.Control,
  "Accordion.Panel": Accordion.Panel,
  Spoiler,
  Table,
  "Table.Thead": Table.Thead,
  "Table.Tbody": Table.Tbody,
  "Table.Tr": Table.Tr,
  "Table.Th": Table.Th,
  "Table.Td": Table.Td,
  
  // Navigation
  Tabs,
  "Tabs.List": Tabs.List,
  "Tabs.Tab": Tabs.Tab,
  "Tabs.Panel": Tabs.Panel,
  Breadcrumbs,
  Pagination,
  Stepper,
  "Stepper.Step": Stepper.Step,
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
};

/**
 * Get component categories for the editor palette
 */
export const componentCategories = {
  Layout: [
    "Box",
    "Container",
    "Flex",
    "Stack",
    "Group",
    "Grid",
    "SimpleGrid",
    "Center",
    "Space",
    "Divider",
  ],
  Inputs: [
    "Button",
    "TextInput",
    "Textarea",
    "NumberInput",
    "PasswordInput",
    "Checkbox",
    "Switch",
    "Select",
    "Slider",
  ],
  Typography: [
    "Title",
    "Text",
    "Anchor",
    "Highlight",
    "Code",
    "Blockquote",
    "List",
  ],
  Feedback: [
    "Alert",
    "Badge",
    "Loader",
    "Progress",
    "Skeleton",
    "Notification",
  ],
  DataDisplay: [
    "Avatar",
    "Card",
    "Image",
    "ThemeIcon",
    "Accordion",
    "Table",
  ],
  Navigation: [
    "Tabs",
    "Breadcrumbs",
    "Pagination",
    "Stepper",
    "NavLink",
  ],
  Misc: [
    "Paper",
    "ScrollArea",
    "ActionIcon",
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
