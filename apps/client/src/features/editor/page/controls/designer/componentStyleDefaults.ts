/**
 * Mantine component implicit CSS defaults for style props
 *
 * These are NOT stored as explicit props — they reflect the CSS behavior
 * that each Mantine component applies internally. Used as placeholder text
 * in the designer inspector so users know the effective default values.
 */

/** Style prop placeholder overrides per component type */
export type StylePropDefaults = Partial<Record<string, string>>;

const COMPONENT_STYLE_DEFAULTS: Record<string, StylePropDefaults> = {
  // Layout components
  Stack: { display: "flex", flexDirection: "column", alignItems: "stretch" },
  Group: { display: "flex", flexDirection: "row", flexWrap: "wrap", alignItems: "center" },
  Flex: { display: "flex" },
  Center: { display: "flex", alignItems: "center", justifyContent: "center" },
  Container: { display: "block", w: "100%", mx: "auto" },
  Grid: { display: "flex", flexWrap: "wrap" },
  GridCol: { display: "block" },
  SimpleGrid: { display: "grid" },
  Space: { display: "block" },
  AspectRatio: { display: "block", pos: "relative" },

  // Typography
  Text: { display: "inline" },
  Title: { display: "block", fw: "700" },
  Anchor: { display: "inline", td: "underline" },
  Blockquote: { display: "block" },
  Code: { display: "inline", ff: "monospace" },
  Highlight: { display: "inline" },
  Mark: { display: "inline" },
  Kbd: { display: "inline", ff: "monospace" },
  List: { display: "block" },
  ListItem: { display: "list-item" },

  // Buttons
  Button: { display: "inline-flex", alignItems: "center", justifyContent: "center" },
  ActionIcon: { display: "inline-flex", alignItems: "center", justifyContent: "center" },
  CloseButton: { display: "inline-flex", alignItems: "center", justifyContent: "center" },
  UnstyledButton: { display: "inline-block" },

  // Inputs
  TextInput: { display: "block" },
  Textarea: { display: "block" },
  NumberInput: { display: "block" },
  PasswordInput: { display: "block" },
  Select: { display: "block" },
  MultiSelect: { display: "block" },
  Checkbox: { display: "inline-flex" },
  Switch: { display: "inline-flex" },
  Radio: { display: "inline-flex" },
  Slider: { display: "block" },
  RangeSlider: { display: "block" },
  ColorInput: { display: "block" },
  ColorPicker: { display: "block" },
  FileInput: { display: "block" },
  PinInput: { display: "inline-flex" },
  JsonInput: { display: "block" },
  NativeSelect: { display: "block" },
  SegmentedControl: { display: "inline-flex" },
  Chip: { display: "inline-flex" },
  Rating: { display: "inline-flex" },
  Fieldset: { display: "block" },
  Input: { display: "block" },
  InputWrapper: { display: "block" },

  // Data display
  Accordion: { display: "block" },
  Avatar: { display: "inline-flex", alignItems: "center", justifyContent: "center" },
  Badge: { display: "inline-flex", alignItems: "center" },
  Card: { display: "flex", flexDirection: "column", bg: "var(--mantine-color-body)" },
  ColorSwatch: { display: "inline-flex" },
  Image: { display: "block" },
  BackgroundImage: { display: "block" },
  Indicator: { display: "inline-block", pos: "relative" },
  Spoiler: { display: "block" },
  ThemeIcon: { display: "inline-flex", alignItems: "center", justifyContent: "center" },
  Timeline: { display: "block" },
  Table: { display: "table" },

  // Feedback
  Alert: { display: "block" },
  Loader: { display: "inline-block" },
  Notification: { display: "block" },
  Progress: { display: "block" },
  RingProgress: { display: "inline-flex" },
  Skeleton: { display: "block" },

  // Overlays
  Overlay: { display: "block", pos: "absolute", inset: "0" },
  Modal: { display: "block" },
  Drawer: { display: "block" },
  Tooltip: { display: "inline" },
  Popover: { display: "inline" },
  HoverCard: { display: "inline" },
  Menu: { display: "inline" },
  Dialog: { display: "block", pos: "fixed" },
  Affix: { display: "block", pos: "fixed" },
  LoadingOverlay: { display: "block", pos: "absolute", inset: "0" },

  // Navigation
  NavLink: { display: "block" },
  Breadcrumbs: { display: "flex", alignItems: "center" },
  Tabs: { display: "block" },
  Stepper: { display: "flex" },
  Pagination: { display: "flex" },
  Burger: { display: "inline-flex" },

  // Misc
  Box: { display: "block" },
  Paper: { display: "block", bg: "var(--mantine-color-body)" },
  Divider: { display: "block" },
  ScrollArea: { display: "block" },
  Collapse: { display: "block" },

  // Icons
  TablerIcon: { display: "inline-block" },

  // Pill / Pill group
  Pill: { display: "inline-flex" },
  PillGroup: { display: "flex", flexWrap: "wrap" },
};

/**
 * Get the implicit style defaults for a given component type.
 * Returns an empty object for unknown component types.
 */
export function getComponentStyleDefaults(componentType: string): StylePropDefaults {
  return COMPONENT_STYLE_DEFAULTS[componentType] ?? {};
}

/**
 * Get a specific style prop default for a component type.
 * Used as placeholder text in inspector inputs.
 */
export function getStylePropPlaceholder(componentType: string, propName: string): string | undefined {
  return COMPONENT_STYLE_DEFAULTS[componentType]?.[propName];
}
