/**
 * Default Props for Mantine Components
 * 
 * Provides sensible default props when adding new components
 */

export function getDefaultPropsForType(type: string): Record<string, unknown> {
  switch (type) {
    // Layout
    case "Box":
      return { p: "md" };
    case "Container":
      return { size: "md" };
    case "Flex":
      return { gap: "md" };
    case "Stack":
      return { gap: "md" };
    case "Group":
      return { gap: "md" };
    case "Grid":
      return { gutter: "md" };
    case "Grid.Col":
      return { span: 6 };
    case "SimpleGrid":
      return { cols: 2, spacing: "md" };
    case "Center":
      return {};
    case "Space":
      return { h: "md" };
    case "Divider":
      return {};
    case "AspectRatio":
      return { ratio: 16 / 9 };

    // Inputs
    case "Button":
      return { children: "Button", variant: "filled" };
    case "ActionIcon":
      return { variant: "filled" };
    case "TextInput":
      return { placeholder: "Enter text...", label: "Label" };
    case "Textarea":
      return { placeholder: "Enter text...", label: "Label" };
    case "NumberInput":
      return { placeholder: "Enter number...", label: "Label" };
    case "PasswordInput":
      return { placeholder: "Enter password...", label: "Password" };
    case "Checkbox":
      return { label: "Checkbox" };
    case "Switch":
      return { label: "Switch" };
    case "Radio":
      return { label: "Radio" };
    case "Select":
      return { placeholder: "Select...", label: "Label", data: [] };
    case "MultiSelect":
      return { placeholder: "Select...", label: "Label", data: [] };
    case "Slider":
      return { defaultValue: 50 };
    case "RangeSlider":
      return { defaultValue: [20, 80] };
    case "FileInput":
      return { placeholder: "Pick file", label: "File" };
    case "ColorInput":
      return { placeholder: "Pick color", label: "Color" };

    // Typography
    case "Title":
      return { children: "Title", order: 2 };
    case "Text":
      return { children: "Text content" };
    case "Anchor":
      return { children: "Link", href: "#" };
    case "Highlight":
      return { children: "Highlight this text", highlight: "Highlight" };
    case "Mark":
      return { children: "Marked" };
    case "Code":
      return { children: "const x = 1;" };
    case "Kbd":
      return { children: "Ctrl + K" };
    case "Blockquote":
      return { children: "A wise quote", cite: "Author" };
    case "List":
      return {};
    case "List.Item":
      return { children: "List item" };

    // Feedback
    case "Alert":
      return { children: "Alert message", title: "Alert", color: "blue" };
    case "Badge":
      return { children: "Badge" };
    case "Loader":
      return { size: "md" };
    case "Progress":
      return { value: 50 };
    case "RingProgress":
      return { sections: [{ value: 40, color: "blue" }] };
    case "Skeleton":
      return { height: 50, visible: true };
    case "Notification":
      return { title: "Notification", children: "Message" };

    // Data Display
    case "Avatar":
      return { radius: "xl", size: "md" };
    case "Card":
      return { padding: "md", withBorder: true };
    case "Card.Section":
      return { inheritPadding: true };
    case "Image":
      return { src: "https://placehold.co/400x300", alt: "Image" };
    case "BackgroundImage":
      return { src: "https://placehold.co/400x300" };
    case "ThemeIcon":
      return { size: "lg", variant: "light" };
    case "Timeline":
      return { active: 1, bulletSize: 24 };
    case "Timeline.Item":
      return { title: "Timeline Item" };
    case "Accordion":
      return { variant: "separated" };
    case "Accordion.Item":
      return { value: "item-1" };
    case "Accordion.Control":
      return { children: "Accordion Item" };
    case "Accordion.Panel":
      return { children: "Panel content" };
    case "Spoiler":
      return { maxHeight: 100, showLabel: "Show more", hideLabel: "Hide" };
    case "Table":
      return {};
    case "Table.Thead":
      return {};
    case "Table.Tbody":
      return {};
    case "Table.Tr":
      return {};
    case "Table.Th":
      return { children: "Header" };
    case "Table.Td":
      return { children: "Cell" };

    // Navigation
    case "Tabs":
      return { defaultValue: "tab-1" };
    case "Tabs.List":
      return {};
    case "Tabs.Tab":
      return { value: "tab-1", children: "Tab" };
    case "Tabs.Panel":
      return { value: "tab-1", children: "Panel content" };
    case "Breadcrumbs":
      return {};
    case "Pagination":
      return { total: 10 };
    case "Stepper":
      return { active: 1 };
    case "Stepper.Step":
      return { label: "Step", description: "Description" };
    case "NavLink":
      return { label: "Nav Link" };

    // Overlays
    case "Modal":
      return { title: "Modal", opened: false };
    case "Drawer":
      return { title: "Drawer", opened: false };
    case "Popover":
      return {};
    case "Popover.Target":
      return {};
    case "Popover.Dropdown":
      return { children: "Dropdown content" };
    case "Tooltip":
      return { label: "Tooltip" };
    case "HoverCard":
      return {};
    case "HoverCard.Target":
      return {};
    case "HoverCard.Dropdown":
      return { children: "Hover card content" };
    case "Menu":
      return {};
    case "Menu.Target":
      return {};
    case "Menu.Dropdown":
      return {};
    case "Menu.Item":
      return { children: "Menu Item" };
    case "Menu.Label":
      return { children: "Label" };
    case "Menu.Divider":
      return {};

    // Misc
    case "Paper":
      return { p: "md", withBorder: true };
    case "ScrollArea":
      return { h: 200 };
    case "Collapse":
      return { in: true };
    case "CloseButton":
      return {};
    case "CopyButton":
      return { value: "Copy this" };
    case "Indicator":
      return { label: "1" };
    case "Pill":
      return { children: "Pill" };

    default:
      return {};
  }
}
