/**
 * Mantine Component Props Definitions
 * 
 * Defines available props for each Mantine component for the visual editor.
 * Props are categorized by type for proper UI rendering.
 */

export type PropType = 
  | "string"
  | "number"
  | "boolean"
  | "select"
  | "numberSelect"
  | "color"
  | "spacing"
  | "size"
  | "children"
  | "fontFamily"
  | "icon"
  | "iconSize"
  | "slot";

export interface PropDefinition {
  name: string;
  type: PropType;
  label: string;
  description?: string;
  defaultValue?: unknown;
  options?: { value: string; label: string }[];
  /** Options with numeric values for numberSelect type */
  numberOptions?: { value: number; label: string }[];
  category: "content" | "layout" | "style" | "behavior";
  /** Priority for sorting: higher values appear first. Component-specific props should have higher priority. */
  priority?: number;
}

// Common spacing options
const spacingOptions = [
  { value: "0", label: "0" },
  { value: "xs", label: "xs" },
  { value: "sm", label: "sm" },
  { value: "md", label: "md" },
  { value: "lg", label: "lg" },
  { value: "xl", label: "xl" },
];

// Common size options
const sizeOptions = [
  { value: "xs", label: "xs" },
  { value: "sm", label: "sm" },
  { value: "md", label: "md" },
  { value: "lg", label: "lg" },
  { value: "xl", label: "xl" },
];

// Common color options
const colorOptions = [
  { value: "blue", label: "Blue" },
  { value: "red", label: "Red" },
  { value: "green", label: "Green" },
  { value: "yellow", label: "Yellow" },
  { value: "orange", label: "Orange" },
  { value: "teal", label: "Teal" },
  { value: "cyan", label: "Cyan" },
  { value: "grape", label: "Grape" },
  { value: "pink", label: "Pink" },
  { value: "violet", label: "Violet" },
  { value: "indigo", label: "Indigo" },
  { value: "gray", label: "Gray" },
  { value: "dark", label: "Dark" },
];

// Button variant options
const buttonVariantOptions = [
  { value: "filled", label: "Filled" },
  { value: "light", label: "Light" },
  { value: "outline", label: "Outline" },
  { value: "subtle", label: "Subtle" },
  { value: "default", label: "Default" },
  { value: "transparent", label: "Transparent" },
  { value: "white", label: "White" },
  { value: "gradient", label: "Gradient" },
];

// Flex justify options
const justifyOptions = [
  { value: "flex-start", label: "Start" },
  { value: "center", label: "Center" },
  { value: "flex-end", label: "End" },
  { value: "space-between", label: "Space Between" },
  { value: "space-around", label: "Space Around" },
  { value: "space-evenly", label: "Space Evenly" },
];

// Flex align options
const alignOptions = [
  { value: "stretch", label: "Stretch" },
  { value: "flex-start", label: "Start" },
  { value: "center", label: "Center" },
  { value: "flex-end", label: "End" },
  { value: "baseline", label: "Baseline" },
];

// Text align options
const textAlignOptions = [
  { value: "left", label: "Left" },
  { value: "center", label: "Center" },
  { value: "right", label: "Right" },
  { value: "justify", label: "Justify" },
];

// Common base props (Box props) available to most components
const baseLayoutProps: PropDefinition[] = [
  { name: "p", type: "spacing", label: "Padding", category: "layout", options: spacingOptions },
  { name: "pt", type: "spacing", label: "Padding Top", category: "layout", options: spacingOptions },
  { name: "pb", type: "spacing", label: "Padding Bottom", category: "layout", options: spacingOptions },
  { name: "pl", type: "spacing", label: "Padding Left", category: "layout", options: spacingOptions },
  { name: "pr", type: "spacing", label: "Padding Right", category: "layout", options: spacingOptions },
  { name: "px", type: "spacing", label: "Padding X", category: "layout", options: spacingOptions },
  { name: "py", type: "spacing", label: "Padding Y", category: "layout", options: spacingOptions },
  { name: "m", type: "spacing", label: "Margin", category: "layout", options: spacingOptions },
  { name: "mt", type: "spacing", label: "Margin Top", category: "layout", options: spacingOptions },
  { name: "mb", type: "spacing", label: "Margin Bottom", category: "layout", options: spacingOptions },
  { name: "ml", type: "spacing", label: "Margin Left", category: "layout", options: spacingOptions },
  { name: "mr", type: "spacing", label: "Margin Right", category: "layout", options: spacingOptions },
  { name: "mx", type: "spacing", label: "Margin X", category: "layout", options: spacingOptions },
  { name: "my", type: "spacing", label: "Margin Y", category: "layout", options: spacingOptions },
  { name: "w", type: "string", label: "Width", category: "layout" },
  { name: "h", type: "string", label: "Height", category: "layout" },
  { name: "maw", type: "string", label: "Max Width", category: "layout" },
  { name: "mah", type: "string", label: "Max Height", category: "layout" },
  { name: "miw", type: "string", label: "Min Width", category: "layout" },
  { name: "mih", type: "string", label: "Min Height", category: "layout" },
];

const baseStyleProps: PropDefinition[] = [
  { name: "bg", type: "string", label: "Background", category: "style" },
  { name: "c", type: "string", label: "Color", category: "style" },
  { name: "opacity", type: "number", label: "Opacity", category: "style" },
  { name: "ta", type: "select", label: "Text Align", category: "style", options: textAlignOptions },
  { name: "fw", type: "select", label: "Font Weight", category: "style", options: [
    { value: "400", label: "Normal" },
    { value: "500", label: "Medium" },
    { value: "600", label: "Semi Bold" },
    { value: "700", label: "Bold" },
  ]},
  { name: "fz", type: "size", label: "Font Size", category: "style", options: sizeOptions },
  { name: "ff", type: "string", label: "Font Family", category: "style" },
  { name: "lh", type: "string", label: "Line Height", category: "style" },
  { name: "td", type: "select", label: "Text Decoration", category: "style", options: [
    { value: "none", label: "None" },
    { value: "underline", label: "Underline" },
    { value: "line-through", label: "Line Through" },
  ]},
  { name: "tt", type: "select", label: "Text Transform", category: "style", options: [
    { value: "none", label: "None" },
    { value: "capitalize", label: "Capitalize" },
    { value: "uppercase", label: "Uppercase" },
    { value: "lowercase", label: "Lowercase" },
  ]},
];

/**
 * Component-specific props definitions
 */
export const componentPropsMap: Record<string, PropDefinition[]> = {
  // Layout Components
  Box: [
    ...baseLayoutProps,
    ...baseStyleProps,
  ],

  Container: [
    { name: "size", type: "size", label: "Size", category: "layout", description: "Max-width of the container", priority: 90, options: sizeOptions },
    { name: "fluid", type: "boolean", label: "Fluid", category: "layout", description: "Takes 100% width, ignores size prop", defaultValue: false, priority: 80 },
    ...baseLayoutProps,
    ...baseStyleProps,
  ],

  Flex: [
    { name: "gap", type: "spacing", label: "Gap", category: "layout", description: "Gap between children", priority: 100, options: spacingOptions },
    { name: "direction", type: "select", label: "Direction", category: "layout", description: "Flex direction", priority: 90, options: [
      { value: "row", label: "Row" },
      { value: "column", label: "Column" },
      { value: "row-reverse", label: "Row Reverse" },
      { value: "column-reverse", label: "Column Reverse" },
    ]},
    { name: "wrap", type: "select", label: "Wrap", category: "layout", description: "Flex wrap", priority: 80, options: [
      { value: "nowrap", label: "No Wrap" },
      { value: "wrap", label: "Wrap" },
      { value: "wrap-reverse", label: "Wrap Reverse" },
    ]},
    { name: "justify", type: "select", label: "Justify", category: "layout", description: "Justify content", priority: 70, options: justifyOptions },
    { name: "align", type: "select", label: "Align", category: "layout", description: "Align items", priority: 60, options: alignOptions },
    { name: "rowGap", type: "spacing", label: "Row Gap", category: "layout", priority: 50, options: spacingOptions },
    { name: "columnGap", type: "spacing", label: "Column Gap", category: "layout", priority: 40, options: spacingOptions },
    ...baseLayoutProps,
    ...baseStyleProps,
  ],

  Stack: [
    { name: "gap", type: "spacing", label: "Gap", category: "layout", description: "Gap between children", priority: 100, options: spacingOptions },
    { name: "align", type: "select", label: "Align", category: "layout", description: "Controls align-items CSS property", priority: 90, options: alignOptions },
    { name: "justify", type: "select", label: "Justify", category: "layout", description: "Controls justify-content CSS property", priority: 80, options: justifyOptions },
    ...baseLayoutProps,
    ...baseStyleProps,
  ],

  Group: [
    { name: "gap", type: "spacing", label: "Gap", category: "layout", description: "Gap between children", priority: 100, options: spacingOptions },
    { name: "justify", type: "select", label: "Justify", category: "layout", description: "Justify content", priority: 90, options: justifyOptions },
    { name: "align", type: "select", label: "Align", category: "layout", description: "Align items", priority: 80, options: alignOptions },
    { name: "wrap", type: "select", label: "Wrap", category: "layout", description: "Flex wrap", priority: 70, options: [
      { value: "nowrap", label: "No Wrap" },
      { value: "wrap", label: "Wrap" },
    ]},
    { name: "grow", type: "boolean", label: "Grow", category: "layout", description: "Each child has flex-grow: 1", defaultValue: false, priority: 60 },
    { name: "preventGrowOverflow", type: "boolean", label: "Prevent Grow Overflow", category: "layout", description: "Children take only dedicated space", defaultValue: true, priority: 50 },
    ...baseLayoutProps,
    ...baseStyleProps,
  ],

  Grid: [
    { name: "gutter", type: "spacing", label: "Gutter", category: "layout", description: "Gutter between columns", priority: 100, options: spacingOptions },
    { name: "columns", type: "number", label: "Columns", category: "layout", description: "Number of columns in each row", defaultValue: 12, priority: 90 },
    { name: "grow", type: "boolean", label: "Grow", category: "layout", description: "Columns expand to fill space", defaultValue: false, priority: 80 },
    { name: "justify", type: "select", label: "Justify", category: "layout", priority: 70, options: justifyOptions },
    { name: "align", type: "select", label: "Align", category: "layout", priority: 60, options: alignOptions },
    ...baseLayoutProps,
    ...baseStyleProps,
  ],

  GridCol: [
    { name: "span", type: "number", label: "Span", category: "layout", description: "Column span", defaultValue: 1, priority: 100 },
    { name: "offset", type: "number", label: "Offset", category: "layout", description: "Column offset", priority: 90 },
    { name: "order", type: "number", label: "Order", category: "layout", description: "Column order", priority: 80 },
    ...baseLayoutProps,
    ...baseStyleProps,
  ],

  SimpleGrid: [
    { name: "cols", type: "number", label: "Columns", category: "layout", description: "Number of columns", defaultValue: 1, priority: 100 },
    { name: "spacing", type: "spacing", label: "Spacing", category: "layout", description: "Spacing between columns", priority: 90, options: spacingOptions },
    { name: "verticalSpacing", type: "spacing", label: "Vertical Spacing", category: "layout", description: "Spacing between rows", priority: 80, options: spacingOptions },
    ...baseLayoutProps,
    ...baseStyleProps,
  ],

  Center: [
    { name: "inline", type: "boolean", label: "Inline", category: "layout", description: "Uses inline-flex instead of flex", defaultValue: false, priority: 90 },
    ...baseLayoutProps,
    ...baseStyleProps,
  ],

  Space: [
    { name: "w", type: "spacing", label: "Width", category: "layout", priority: 100, options: spacingOptions },
    { name: "h", type: "spacing", label: "Height", category: "layout", priority: 90, options: spacingOptions },
  ],

  Divider: [
    { name: "label", type: "string", label: "Label", category: "content", description: "Divider label (horizontal only)", priority: 100 },
    { name: "labelPosition", type: "select", label: "Label Position", category: "content", description: "Label position", priority: 90, options: [
      { value: "left", label: "Left" },
      { value: "center", label: "Center" },
      { value: "right", label: "Right" },
    ]},
    { name: "orientation", type: "select", label: "Orientation", category: "layout", description: "Divider orientation", priority: 80, options: [
      { value: "horizontal", label: "Horizontal" },
      { value: "vertical", label: "Vertical" },
    ]},
    { name: "color", type: "color", label: "Color", category: "style", description: "Divider color", priority: 70, options: colorOptions },
    { name: "size", type: "size", label: "Size", category: "style", description: "Width/height depending on orientation", priority: 60, options: sizeOptions },
    ...baseLayoutProps,
  ],

  // Input Components
  Button: [
    { name: "children", type: "children", label: "Text", category: "content", priority: 100 },
    { name: "leftSection", type: "slot", label: "Left Section", category: "content", description: "Icon or element on the left", priority: 95 },
    { name: "rightSection", type: "slot", label: "Right Section", category: "content", description: "Icon or element on the right", priority: 94 },
    { name: "variant", type: "select", label: "Variant", category: "style", description: "Button variant style", priority: 90, options: buttonVariantOptions },
    { name: "color", type: "color", label: "Color", category: "style", description: "Key of theme.colors", priority: 85, options: colorOptions },
    { name: "size", type: "size", label: "Size", category: "style", description: "Controls height, font-size and padding", priority: 80, options: sizeOptions },
    { name: "radius", type: "size", label: "Radius", category: "style", description: "Border radius", priority: 75, options: sizeOptions },
    { name: "fullWidth", type: "boolean", label: "Full Width", category: "layout", description: "Takes 100% width of parent container", defaultValue: false, priority: 70 },
    { name: "disabled", type: "boolean", label: "Disabled", category: "behavior", description: "Sets disabled attribute", defaultValue: false, priority: 60 },
    { name: "loading", type: "boolean", label: "Loading", category: "behavior", description: "Shows Loader component over the button", defaultValue: false, priority: 50 },
    { name: "justify", type: "select", label: "Justify", category: "layout", description: "Sets justify-content of inner element", priority: 40, options: justifyOptions },
    { name: "autoContrast", type: "boolean", label: "Auto Contrast", category: "style", description: "Adjusts text color based on background", defaultValue: false, priority: 30 },
    ...baseLayoutProps,
  ],

  ActionIcon: [
    { name: "children", type: "slot", label: "Icon", category: "content", description: "Icon inside the button", priority: 100 },
    { name: "variant", type: "select", label: "Variant", category: "style", options: buttonVariantOptions, priority: 90 },
    { name: "color", type: "color", label: "Color", category: "style", options: colorOptions, priority: 85 },
    { name: "size", type: "size", label: "Size", category: "style", options: sizeOptions, priority: 80 },
    { name: "radius", type: "size", label: "Radius", category: "style", options: sizeOptions, priority: 75 },
    { name: "disabled", type: "boolean", label: "Disabled", category: "behavior", defaultValue: false, priority: 60 },
    { name: "loading", type: "boolean", label: "Loading", category: "behavior", defaultValue: false, priority: 50 },
    ...baseLayoutProps,
  ],

  TextInput: [
    { name: "label", type: "string", label: "Label", category: "content", priority: 100 },
    { name: "description", type: "string", label: "Description", category: "content", priority: 95 },
    { name: "placeholder", type: "string", label: "Placeholder", category: "content", priority: 90 },
    { name: "leftSection", type: "slot", label: "Left Section", category: "content", description: "Icon or element on the left", priority: 85 },
    { name: "rightSection", type: "slot", label: "Right Section", category: "content", description: "Icon or element on the right", priority: 84 },
    { name: "error", type: "string", label: "Error", category: "content", priority: 80 },
    { name: "size", type: "size", label: "Size", category: "style", options: sizeOptions, priority: 70 },
    { name: "radius", type: "size", label: "Radius", category: "style", options: sizeOptions, priority: 65 },
    { name: "variant", type: "select", label: "Variant", category: "style", options: [
      { value: "default", label: "Default" },
      { value: "filled", label: "Filled" },
      { value: "unstyled", label: "Unstyled" },
    ], priority: 60 },
    { name: "disabled", type: "boolean", label: "Disabled", category: "behavior", defaultValue: false, priority: 50 },
    { name: "required", type: "boolean", label: "Required", category: "behavior", defaultValue: false, priority: 45 },
    { name: "withAsterisk", type: "boolean", label: "With Asterisk", category: "style", defaultValue: false, priority: 40 },
    ...baseLayoutProps,
  ],

  Textarea: [
    ...baseLayoutProps,
    { name: "label", type: "string", label: "Label", category: "content" },
    { name: "description", type: "string", label: "Description", category: "content" },
    { name: "placeholder", type: "string", label: "Placeholder", category: "content" },
    { name: "error", type: "string", label: "Error", category: "content" },
    { name: "size", type: "size", label: "Size", category: "style", options: sizeOptions },
    { name: "radius", type: "size", label: "Radius", category: "style", options: sizeOptions },
    { name: "minRows", type: "number", label: "Min Rows", category: "layout" },
    { name: "maxRows", type: "number", label: "Max Rows", category: "layout" },
    { name: "autosize", type: "boolean", label: "Autosize", category: "behavior", defaultValue: false },
    { name: "disabled", type: "boolean", label: "Disabled", category: "behavior", defaultValue: false },
    { name: "required", type: "boolean", label: "Required", category: "behavior", defaultValue: false },
  ],

  NumberInput: [
    { name: "label", type: "string", label: "Label", category: "content", priority: 100 },
    { name: "description", type: "string", label: "Description", category: "content", priority: 95 },
    { name: "placeholder", type: "string", label: "Placeholder", category: "content", priority: 90 },
    { name: "leftSection", type: "slot", label: "Left Section", category: "content", description: "Icon or element on the left", priority: 85 },
    { name: "error", type: "string", label: "Error", category: "content", priority: 80 },
    { name: "size", type: "size", label: "Size", category: "style", options: sizeOptions, priority: 70 },
    { name: "min", type: "number", label: "Min", category: "behavior", priority: 60 },
    { name: "max", type: "number", label: "Max", category: "behavior", priority: 55 },
    { name: "step", type: "number", label: "Step", category: "behavior", priority: 50 },
    { name: "disabled", type: "boolean", label: "Disabled", category: "behavior", defaultValue: false, priority: 40 },
    { name: "hideControls", type: "boolean", label: "Hide Controls", category: "style", defaultValue: false, priority: 35 },
    ...baseLayoutProps,
  ],

  PasswordInput: [
    { name: "label", type: "string", label: "Label", category: "content", priority: 100 },
    { name: "description", type: "string", label: "Description", category: "content", priority: 95 },
    { name: "placeholder", type: "string", label: "Placeholder", category: "content", priority: 90 },
    { name: "leftSection", type: "slot", label: "Left Section", category: "content", description: "Icon or element on the left", priority: 85 },
    { name: "error", type: "string", label: "Error", category: "content", priority: 80 },
    { name: "size", type: "size", label: "Size", category: "style", options: sizeOptions, priority: 70 },
    { name: "disabled", type: "boolean", label: "Disabled", category: "behavior", defaultValue: false, priority: 60 },
    { name: "visible", type: "boolean", label: "Visible", category: "behavior", defaultValue: false, priority: 50 },
    ...baseLayoutProps,
  ],

  Checkbox: [
    ...baseLayoutProps,
    { name: "label", type: "string", label: "Label", category: "content" },
    { name: "description", type: "string", label: "Description", category: "content" },
    { name: "error", type: "string", label: "Error", category: "content" },
    { name: "size", type: "size", label: "Size", category: "style", options: sizeOptions },
    { name: "radius", type: "size", label: "Radius", category: "style", options: sizeOptions },
    { name: "color", type: "color", label: "Color", category: "style", options: colorOptions },
    { name: "disabled", type: "boolean", label: "Disabled", category: "behavior", defaultValue: false },
    { name: "checked", type: "boolean", label: "Checked", category: "behavior", defaultValue: false },
    { name: "indeterminate", type: "boolean", label: "Indeterminate", category: "behavior", defaultValue: false },
  ],

  Switch: [
    ...baseLayoutProps,
    { name: "label", type: "string", label: "Label", category: "content" },
    { name: "description", type: "string", label: "Description", category: "content" },
    { name: "error", type: "string", label: "Error", category: "content" },
    { name: "size", type: "size", label: "Size", category: "style", options: sizeOptions },
    { name: "radius", type: "size", label: "Radius", category: "style", options: sizeOptions },
    { name: "color", type: "color", label: "Color", category: "style", options: colorOptions },
    { name: "disabled", type: "boolean", label: "Disabled", category: "behavior", defaultValue: false },
    { name: "checked", type: "boolean", label: "Checked", category: "behavior", defaultValue: false },
    { name: "onLabel", type: "string", label: "On Label", category: "content" },
    { name: "offLabel", type: "string", label: "Off Label", category: "content" },
  ],

  Select: [
    { name: "label", type: "string", label: "Label", category: "content", priority: 100 },
    { name: "description", type: "string", label: "Description", category: "content", priority: 95 },
    { name: "placeholder", type: "string", label: "Placeholder", category: "content", priority: 90 },
    { name: "leftSection", type: "slot", label: "Left Section", category: "content", description: "Icon or element on the left", priority: 85 },
    { name: "rightSection", type: "slot", label: "Right Section", category: "content", description: "Icon or element on the right", priority: 84 },
    { name: "error", type: "string", label: "Error", category: "content", priority: 80 },
    { name: "size", type: "size", label: "Size", category: "style", options: sizeOptions, priority: 70 },
    { name: "radius", type: "size", label: "Radius", category: "style", options: sizeOptions, priority: 65 },
    { name: "disabled", type: "boolean", label: "Disabled", category: "behavior", defaultValue: false, priority: 60 },
    { name: "clearable", type: "boolean", label: "Clearable", category: "behavior", defaultValue: false, priority: 55 },
    { name: "searchable", type: "boolean", label: "Searchable", category: "behavior", defaultValue: false, priority: 50 },
    { name: "nothingFoundMessage", type: "string", label: "Nothing Found Message", category: "content" },
    ...baseLayoutProps,
  ],

  Slider: [
    ...baseLayoutProps,
    { name: "size", type: "size", label: "Size", category: "style", options: sizeOptions },
    { name: "radius", type: "size", label: "Radius", category: "style", options: sizeOptions },
    { name: "color", type: "color", label: "Color", category: "style", options: colorOptions },
    { name: "min", type: "number", label: "Min", category: "behavior", defaultValue: 0 },
    { name: "max", type: "number", label: "Max", category: "behavior", defaultValue: 100 },
    { name: "step", type: "number", label: "Step", category: "behavior", defaultValue: 1 },
    { name: "disabled", type: "boolean", label: "Disabled", category: "behavior", defaultValue: false },
    { name: "showLabelOnHover", type: "boolean", label: "Show Label on Hover", category: "behavior", defaultValue: true },
  ],

  // Typography Components
  Title: [
    { name: "children", type: "children", label: "Text", category: "content", priority: 100 },
    { name: "order", type: "numberSelect", label: "Order", category: "style", description: "Heading order (1-6), controls font-size", defaultValue: 1, priority: 90, numberOptions: [
      { value: 1, label: "H1" },
      { value: 2, label: "H2" },
      { value: 3, label: "H3" },
      { value: 4, label: "H4" },
      { value: 5, label: "H5" },
      { value: 6, label: "H6" },
    ]},
    { name: "size", type: "size", label: "Size", category: "style", description: "Changes title size, overrides order", priority: 80, options: sizeOptions },
    { name: "lineClamp", type: "number", label: "Line Clamp", category: "style", description: "Number of lines after which text will be truncated", priority: 70 },
    { name: "textWrap", type: "select", label: "Text Wrap", category: "style", description: "Heading text-wrap CSS property", defaultValue: "wrap", priority: 60, options: [
      { value: "wrap", label: "Wrap" },
      { value: "nowrap", label: "No Wrap" },
      { value: "balance", label: "Balance" },
      { value: "pretty", label: "Pretty" },
      { value: "stable", label: "Stable" },
    ]},
    ...baseLayoutProps,
    ...baseStyleProps,
  ],

  Text: [
    { name: "children", type: "children", label: "Text", category: "content", priority: 100 },
    { name: "size", type: "size", label: "Size", category: "style", description: "Controls font-size and line-height", priority: 90, options: sizeOptions },
    { name: "span", type: "boolean", label: "Span", category: "style", description: "Sets line-height to 1 for centering", defaultValue: false, priority: 80 },
    { name: "lineClamp", type: "number", label: "Line Clamp", category: "style", description: "Number of lines after which text will be truncated", priority: 70 },
    { name: "truncate", type: "select", label: "Truncate", category: "style", description: "Side on which text must be truncated", priority: 60, options: [
      { value: "end", label: "End" },
      { value: "start", label: "Start" },
    ]},
    { name: "inherit", type: "boolean", label: "Inherit", category: "style", description: "Font properties inherited from parent", defaultValue: false, priority: 50 },
    { name: "variant", type: "select", label: "Variant", category: "style", description: "Text variant", priority: 40, options: [
      { value: "text", label: "Text" },
      { value: "gradient", label: "Gradient" },
    ]},
    ...baseLayoutProps,
    ...baseStyleProps,
  ],

  Anchor: [
    ...baseLayoutProps,
    ...baseStyleProps,
    { name: "children", type: "children", label: "Text", category: "content" },
    { name: "href", type: "string", label: "Href", category: "behavior" },
    { name: "target", type: "select", label: "Target", category: "behavior", options: [
      { value: "_self", label: "Self" },
      { value: "_blank", label: "Blank" },
      { value: "_parent", label: "Parent" },
      { value: "_top", label: "Top" },
    ]},
    { name: "underline", type: "select", label: "Underline", category: "style", options: [
      { value: "always", label: "Always" },
      { value: "hover", label: "Hover" },
      { value: "never", label: "Never" },
    ]},
  ],

  Highlight: [
    ...baseLayoutProps,
    ...baseStyleProps,
    { name: "children", type: "children", label: "Text", category: "content" },
    { name: "highlight", type: "string", label: "Highlight", category: "content" },
    { name: "highlightStyles", type: "string", label: "Highlight Styles", category: "style" },
    { name: "color", type: "color", label: "Color", category: "style", options: colorOptions },
  ],

  Code: [
    ...baseLayoutProps,
    { name: "children", type: "children", label: "Code", category: "content" },
    { name: "color", type: "color", label: "Color", category: "style", options: colorOptions },
    { name: "block", type: "boolean", label: "Block", category: "style", defaultValue: false },
  ],

  Blockquote: [
    { name: "children", type: "children", label: "Text", category: "content", priority: 100 },
    { name: "cite", type: "string", label: "Cite", category: "content", description: "Reference to a cited quote", priority: 90 },
    { name: "color", type: "color", label: "Color", category: "style", description: "Color key", priority: 80, options: colorOptions },
    { name: "radius", type: "size", label: "Radius", category: "style", description: "Border radius", priority: 70, options: sizeOptions },
    { name: "iconSize", type: "number", label: "Icon Size", category: "style", description: "Icon width and height", priority: 60 },
    ...baseLayoutProps,
  ],

  // Feedback Components
  Alert: [
    { name: "title", type: "string", label: "Title", category: "content", description: "Alert title", priority: 100 },
    { name: "children", type: "children", label: "Content", category: "content", priority: 95 },
    { name: "icon", type: "slot", label: "Icon", category: "content", description: "Alert icon", priority: 90 },
    { name: "variant", type: "select", label: "Variant", category: "style", description: "Alert variant", priority: 85, options: [
      { value: "filled", label: "Filled" },
      { value: "light", label: "Light" },
      { value: "outline", label: "Outline" },
      { value: "default", label: "Default" },
      { value: "transparent", label: "Transparent" },
      { value: "white", label: "White" },
    ]},
    { name: "color", type: "color", label: "Color", category: "style", description: "Alert color", priority: 80, options: colorOptions },
    { name: "radius", type: "size", label: "Radius", category: "style", description: "Border radius", priority: 70, options: sizeOptions },
    { name: "withCloseButton", type: "boolean", label: "With Close Button", category: "behavior", description: "Display close button", defaultValue: false, priority: 60 },
    ...baseLayoutProps,
  ],

  Badge: [
    { name: "children", type: "children", label: "Text", category: "content", priority: 100 },
    { name: "variant", type: "select", label: "Variant", category: "style", description: "Badge variant", priority: 90, options: [
      { value: "filled", label: "Filled" },
      { value: "light", label: "Light" },
      { value: "outline", label: "Outline" },
      { value: "dot", label: "Dot" },
      { value: "default", label: "Default" },
      { value: "transparent", label: "Transparent" },
      { value: "white", label: "White" },
      { value: "gradient", label: "Gradient" },
    ]},
    { name: "color", type: "color", label: "Color", category: "style", description: "Badge color", priority: 85, options: colorOptions },
    { name: "size", type: "size", label: "Size", category: "style", description: "Controls font-size, height and padding", priority: 80, options: sizeOptions },
    { name: "radius", type: "size", label: "Radius", category: "style", description: "Border radius", priority: 75, options: sizeOptions },
    { name: "fullWidth", type: "boolean", label: "Full Width", category: "layout", description: "Takes 100% of parent width", defaultValue: false, priority: 70 },
    { name: "circle", type: "boolean", label: "Circle", category: "style", description: "Min-width equals height, no horizontal padding", defaultValue: false, priority: 60 },
    ...baseLayoutProps,
  ],

  Loader: [
    { name: "type", type: "select", label: "Type", category: "style", description: "Loader type", priority: 100, options: [
      { value: "oval", label: "Oval" },
      { value: "bars", label: "Bars" },
      { value: "dots", label: "Dots" },
    ]},
    { name: "size", type: "size", label: "Size", category: "style", description: "Width and height", priority: 90, options: sizeOptions },
    { name: "color", type: "color", label: "Color", category: "style", description: "Loader color", priority: 80, options: colorOptions },
    ...baseLayoutProps,
  ],

  Progress: [
    { name: "value", type: "number", label: "Value", category: "content", description: "Value of the progress", defaultValue: 0, priority: 100 },
    { name: "color", type: "color", label: "Color", category: "style", description: "Progress color", priority: 90, options: colorOptions },
    { name: "size", type: "size", label: "Size", category: "style", description: "Track height", priority: 80, options: sizeOptions },
    { name: "radius", type: "size", label: "Radius", category: "style", description: "Border radius", priority: 70, options: sizeOptions },
    { name: "striped", type: "boolean", label: "Striped", category: "style", description: "Section has stripes", defaultValue: false, priority: 60 },
    { name: "animated", type: "boolean", label: "Animated", category: "behavior", description: "Stripes are animated", defaultValue: false, priority: 50 },
    ...baseLayoutProps,
  ],

  Skeleton: [
    { name: "visible", type: "boolean", label: "Visible", category: "behavior", description: "Skeleton overlay is displayed", defaultValue: true, priority: 100 },
    { name: "height", type: "string", label: "Height", category: "layout", description: "Skeleton height", priority: 90 },
    { name: "width", type: "string", label: "Width", category: "layout", description: "Skeleton width", priority: 80 },
    { name: "circle", type: "boolean", label: "Circle", category: "style", description: "Width and border-radius equal to height", defaultValue: false, priority: 70 },
    { name: "radius", type: "size", label: "Radius", category: "style", description: "Border radius", priority: 60, options: sizeOptions },
    { name: "animate", type: "boolean", label: "Animate", category: "behavior", description: "Enables animation", defaultValue: true, priority: 50 },
    ...baseLayoutProps,
  ],

  // Data Display Components
  Avatar: [
    { name: "src", type: "string", label: "Source", category: "content", description: "Image URL", priority: 100 },
    { name: "alt", type: "string", label: "Alt", category: "content", description: "Image alt attribute", priority: 95 },
    { name: "name", type: "string", label: "Name", category: "content", description: "Used for initials when src is not set", priority: 90 },
    { name: "size", type: "size", label: "Size", category: "style", description: "Width and height", priority: 85, options: sizeOptions },
    { name: "radius", type: "size", label: "Radius", category: "style", description: "Border radius", priority: 80, options: sizeOptions },
    { name: "color", type: "color", label: "Color", category: "style", description: "Background color", priority: 75, options: colorOptions },
    { name: "variant", type: "select", label: "Variant", category: "style", description: "Avatar variant", priority: 70, options: [
      { value: "filled", label: "Filled" },
      { value: "light", label: "Light" },
      { value: "outline", label: "Outline" },
      { value: "default", label: "Default" },
      { value: "transparent", label: "Transparent" },
      { value: "white", label: "White" },
      { value: "gradient", label: "Gradient" },
    ]},
    ...baseLayoutProps,
  ],

  Card: [
    { name: "shadow", type: "size", label: "Shadow", category: "style", description: "Key of theme.shadows", priority: 100, options: sizeOptions },
    { name: "radius", type: "size", label: "Radius", category: "style", description: "Border radius", priority: 95, options: sizeOptions },
    { name: "padding", type: "spacing", label: "Padding", category: "layout", description: "Card padding", priority: 90, options: spacingOptions },
    { name: "withBorder", type: "boolean", label: "With Border", category: "style", description: "Adds border", priority: 85, defaultValue: false },
    ...baseLayoutProps,
    ...baseStyleProps,
  ],

  CardSection: [
    { name: "inheritPadding", type: "boolean", label: "Inherit Padding", category: "layout", description: "Inherit Card padding", priority: 100, defaultValue: false },
    { name: "withBorder", type: "boolean", label: "With Border", category: "style", description: "Adds border", priority: 90, defaultValue: false },
    ...baseLayoutProps,
  ],

  Image: [
    { name: "src", type: "string", label: "Source", category: "content", description: "Image URL", priority: 100 },
    { name: "alt", type: "string", label: "Alt", category: "content", description: "Alt text for accessibility", priority: 95 },
    { name: "fit", type: "select", label: "Fit", category: "style", description: "Object-fit CSS property", priority: 90, options: [
      { value: "contain", label: "Contain" },
      { value: "cover", label: "Cover" },
      { value: "fill", label: "Fill" },
      { value: "none", label: "None" },
      { value: "scale-down", label: "Scale Down" },
    ]},
    { name: "radius", type: "size", label: "Radius", category: "style", description: "Border radius", priority: 85, options: sizeOptions },
    { name: "fallbackSrc", type: "string", label: "Fallback Source", category: "content", description: "Fallback image URL if main fails", priority: 80 },
    { name: "w", type: "spacing", label: "Width", category: "layout", description: "Image width", priority: 75, options: spacingOptions },
    { name: "h", type: "spacing", label: "Height", category: "layout", description: "Image height", priority: 70, options: spacingOptions },
    ...baseLayoutProps,
  ],

  ThemeIcon: [
    { name: "children", type: "slot", label: "Icon", category: "content", description: "Icon inside the container", priority: 105 },
    { name: "variant", type: "select", label: "Variant", category: "style", description: "Icon container style", priority: 100, options: [
      { value: "filled", label: "Filled" },
      { value: "light", label: "Light" },
      { value: "outline", label: "Outline" },
      { value: "default", label: "Default" },
      { value: "transparent", label: "Transparent" },
      { value: "white", label: "White" },
      { value: "gradient", label: "Gradient" },
    ]},
    { name: "color", type: "color", label: "Color", category: "style", description: "Icon color", priority: 95, options: colorOptions },
    { name: "size", type: "size", label: "Size", category: "style", description: "Icon container size", priority: 90, options: sizeOptions },
    { name: "radius", type: "size", label: "Radius", category: "style", description: "Border radius", priority: 85, options: sizeOptions },
    ...baseLayoutProps,
  ],

  // Misc Components
  Paper: [
    { name: "shadow", type: "size", label: "Shadow", category: "style", description: "Key of theme.shadows or any CSS box-shadow value", priority: 100, options: sizeOptions },
    { name: "radius", type: "size", label: "Radius", category: "style", description: "Border radius", priority: 90, options: sizeOptions },
    { name: "withBorder", type: "boolean", label: "With Border", category: "style", description: "Adds border to the root element", defaultValue: false, priority: 80 },
    ...baseLayoutProps,
    ...baseStyleProps,
  ],

  ScrollArea: [
    { name: "type", type: "select", label: "Type", category: "behavior", description: "Scrollbar behavior", priority: 100, options: [
      { value: "hover", label: "Hover" },
      { value: "auto", label: "Auto" },
      { value: "always", label: "Always" },
      { value: "scroll", label: "Scroll" },
      { value: "never", label: "Never" },
    ]},
    { name: "offsetScrollbars", type: "boolean", label: "Offset Scrollbars", category: "style", description: "Offset scrollbars to avoid content overlap", priority: 90, defaultValue: false },
    { name: "scrollbarSize", type: "number", label: "Scrollbar Size", category: "style", description: "Scrollbar width in pixels", priority: 80 },
    ...baseLayoutProps,
  ],

  Indicator: [
    { name: "color", type: "color", label: "Color", category: "style", description: "Indicator color", priority: 100, options: colorOptions },
    { name: "size", type: "number", label: "Size", category: "style", description: "Indicator size in pixels", priority: 95 },
    { name: "position", type: "select", label: "Position", category: "layout", description: "Indicator position", priority: 90, options: [
      { value: "top-start", label: "Top Start" },
      { value: "top-center", label: "Top Center" },
      { value: "top-end", label: "Top End" },
      { value: "middle-start", label: "Middle Start" },
      { value: "middle-center", label: "Middle Center" },
      { value: "middle-end", label: "Middle End" },
      { value: "bottom-start", label: "Bottom Start" },
      { value: "bottom-center", label: "Bottom Center" },
      { value: "bottom-end", label: "Bottom End" },
    ]},
    { name: "label", type: "string", label: "Label", category: "content", description: "Text inside indicator", priority: 85 },
    { name: "radius", type: "size", label: "Radius", category: "style", description: "Border radius", priority: 80, options: sizeOptions },
    { name: "processing", type: "boolean", label: "Processing", category: "behavior", description: "Show processing animation", priority: 75, defaultValue: false },
    { name: "disabled", type: "boolean", label: "Disabled", category: "behavior", description: "Hide indicator", priority: 70, defaultValue: false },
    { name: "withBorder", type: "boolean", label: "With Border", category: "style", description: "Show border", priority: 65, defaultValue: false },
    ...baseLayoutProps,
  ],

  Pill: [
    { name: "children", type: "children", label: "Text", category: "content", description: "Pill content", priority: 100 },
    { name: "size", type: "size", label: "Size", category: "style", description: "Pill size", priority: 90, options: sizeOptions },
    { name: "radius", type: "size", label: "Radius", category: "style", description: "Border radius", priority: 85, options: sizeOptions },
    { name: "withRemoveButton", type: "boolean", label: "With Remove Button", category: "behavior", description: "Show remove button", priority: 80, defaultValue: false },
    { name: "disabled", type: "boolean", label: "Disabled", category: "behavior", description: "Disable pill", priority: 75, defaultValue: false },
    ...baseLayoutProps,
  ],

  Accordion: [
    { name: "variant", type: "select", label: "Variant", category: "style", description: "Accordion visual style", priority: 100, options: [
      { value: "default", label: "Default" },
      { value: "contained", label: "Contained" },
      { value: "filled", label: "Filled" },
      { value: "separated", label: "Separated" },
    ]},
    { name: "radius", type: "size", label: "Radius", category: "style", description: "Border radius", priority: 90, options: sizeOptions },
    { name: "chevronPosition", type: "select", label: "Chevron Position", category: "layout", description: "Chevron icon position", priority: 85, options: [
      { value: "left", label: "Left" },
      { value: "right", label: "Right" },
    ]},
    { name: "multiple", type: "boolean", label: "Multiple", category: "behavior", description: "Allow multiple items open", priority: 80, defaultValue: false },
    { name: "disableChevronRotation", type: "boolean", label: "Disable Chevron Rotation", category: "behavior", description: "Disable chevron rotation animation", priority: 75, defaultValue: false },
    ...baseLayoutProps,
  ],

  AccordionItem: [
    { name: "value", type: "string", label: "Value", category: "behavior", description: "Unique item identifier", priority: 100 },
  ],

  AccordionControl: [
    { name: "children", type: "children", label: "Text", category: "content", description: "Control content", priority: 100 },
    { name: "disabled", type: "boolean", label: "Disabled", category: "behavior", description: "Disable control", priority: 90, defaultValue: false },
    ...baseLayoutProps,
  ],

  AccordionPanel: [
    ...baseLayoutProps,
  ],

  Tabs: [
    { name: "variant", type: "select", label: "Variant", category: "style", description: "Tabs visual style", priority: 100, options: [
      { value: "default", label: "Default" },
      { value: "outline", label: "Outline" },
      { value: "pills", label: "Pills" },
    ]},
    { name: "color", type: "color", label: "Color", category: "style", description: "Active tab color", priority: 95, options: colorOptions },
    { name: "radius", type: "size", label: "Radius", category: "style", description: "Border radius", priority: 90, options: sizeOptions },
    { name: "orientation", type: "select", label: "Orientation", category: "layout", description: "Tabs direction", priority: 85, options: [
      { value: "horizontal", label: "Horizontal" },
      { value: "vertical", label: "Vertical" },
    ]},
    { name: "placement", type: "select", label: "Placement", category: "layout", description: "Tab list placement for vertical tabs", priority: 80, options: [
      { value: "left", label: "Left" },
      { value: "right", label: "Right" },
    ]},
    { name: "grow", type: "boolean", label: "Grow", category: "layout", description: "Tabs take full width", priority: 75, defaultValue: false },
    { name: "inverted", type: "boolean", label: "Inverted", category: "style", description: "Invert tabs position", priority: 70, defaultValue: false },
    { name: "keepMounted", type: "boolean", label: "Keep Mounted", category: "behavior", description: "Keep panels mounted when not active", priority: 65, defaultValue: true },
    ...baseLayoutProps,
  ],

  TabsList: [
    { name: "grow", type: "boolean", label: "Grow", category: "layout", description: "Tabs take full width", priority: 100, defaultValue: false },
    { name: "justify", type: "select", label: "Justify", category: "layout", description: "Tabs alignment", priority: 90, options: justifyOptions },
    ...baseLayoutProps,
  ],

  TabsTab: [
    { name: "children", type: "children", label: "Text", category: "content", description: "Tab label", priority: 100 },
    { name: "value", type: "string", label: "Value", category: "behavior", description: "Unique tab identifier", priority: 95 },
    { name: "color", type: "color", label: "Color", category: "style", description: "Tab color override", priority: 90, options: colorOptions },
    { name: "disabled", type: "boolean", label: "Disabled", category: "behavior", description: "Disable tab", priority: 85, defaultValue: false },
    ...baseLayoutProps,
  ],

  TabsPanel: [
    { name: "value", type: "string", label: "Value", category: "behavior", description: "Corresponding tab value", priority: 100 },
    { name: "keepMounted", type: "boolean", label: "Keep Mounted", category: "behavior", description: "Keep panel mounted when not active", priority: 90, defaultValue: true },
    ...baseLayoutProps,
  ],

  List: [
    { name: "type", type: "select", label: "Type", category: "style", description: "List type", priority: 100, options: [
      { value: "unordered", label: "Unordered" },
      { value: "ordered", label: "Ordered" },
    ]},
    { name: "size", type: "size", label: "Size", category: "style", description: "Font size", priority: 95, options: sizeOptions },
    { name: "spacing", type: "spacing", label: "Spacing", category: "layout", description: "Item spacing", priority: 90, options: spacingOptions },
    { name: "center", type: "boolean", label: "Center", category: "layout", description: "Center items with icon", priority: 85, defaultValue: false },
    { name: "withPadding", type: "boolean", label: "With Padding", category: "layout", description: "Add left padding", priority: 80, defaultValue: false },
    ...baseLayoutProps,
  ],

  ListItem: [
    { name: "children", type: "children", label: "Text", category: "content", description: "List item content", priority: 100 },
    ...baseLayoutProps,
  ],

  AspectRatio: [
    { name: "ratio", type: "number", label: "Ratio", category: "layout", description: "Width/height ratio", priority: 100, defaultValue: 1 },
    ...baseLayoutProps,
  ],

  BackgroundImage: [
    { name: "src", type: "string", label: "Source", category: "content", description: "Image URL", priority: 100 },
    { name: "radius", type: "size", label: "Radius", category: "style", description: "Border radius", priority: 90, options: sizeOptions },
    ...baseLayoutProps,
  ],

  NavLink: [
    { name: "label", type: "string", label: "Label", category: "content", description: "Main text", priority: 100 },
    { name: "description", type: "string", label: "Description", category: "content", description: "Secondary text", priority: 95 },
    { name: "variant", type: "select", label: "Variant", category: "style", description: "Visual style", priority: 90, options: [
      { value: "filled", label: "Filled" },
      { value: "light", label: "Light" },
      { value: "subtle", label: "Subtle" },
    ]},
    { name: "color", type: "color", label: "Color", category: "style", description: "Link color", priority: 85, options: colorOptions },
    { name: "active", type: "boolean", label: "Active", category: "behavior", description: "Active state", priority: 80, defaultValue: false },
    { name: "disabled", type: "boolean", label: "Disabled", category: "behavior", description: "Disable link", priority: 75, defaultValue: false },
    { name: "noWrap", type: "boolean", label: "No Wrap", category: "style", description: "Prevent text wrap", priority: 70, defaultValue: false },
    ...baseLayoutProps,
  ],

  Notification: [
    { name: "title", type: "string", label: "Title", category: "content", description: "Notification title", priority: 100 },
    { name: "children", type: "children", label: "Message", category: "content", description: "Notification message", priority: 95 },
    { name: "color", type: "color", label: "Color", category: "style", description: "Notification color", priority: 90, options: colorOptions },
    { name: "radius", type: "size", label: "Radius", category: "style", description: "Border radius", priority: 85, options: sizeOptions },
    { name: "loading", type: "boolean", label: "Loading", category: "behavior", description: "Show loading state", priority: 80, defaultValue: false },
    { name: "withCloseButton", type: "boolean", label: "With Close Button", category: "behavior", description: "Show close button", priority: 75, defaultValue: true },
    { name: "withBorder", type: "boolean", label: "With Border", category: "style", description: "Show border", priority: 70, defaultValue: false },
    ...baseLayoutProps,
  ],

  Pagination: [
    { name: "total", type: "number", label: "Total", category: "content", description: "Total number of pages", priority: 100, defaultValue: 10 },
    { name: "size", type: "size", label: "Size", category: "style", description: "Button size", priority: 95, options: sizeOptions },
    { name: "radius", type: "size", label: "Radius", category: "style", description: "Border radius", priority: 90, options: sizeOptions },
    { name: "color", type: "color", label: "Color", category: "style", description: "Active button color", priority: 85, options: colorOptions },
    { name: "siblings", type: "number", label: "Siblings", category: "layout", description: "Buttons shown around current page", priority: 80, defaultValue: 1 },
    { name: "boundaries", type: "number", label: "Boundaries", category: "layout", description: "Buttons shown at edges", priority: 75, defaultValue: 1 },
    { name: "withControls", type: "boolean", label: "With Controls", category: "behavior", description: "Show prev/next buttons", priority: 70, defaultValue: true },
    { name: "withEdges", type: "boolean", label: "With Edges", category: "behavior", description: "Show first/last buttons", priority: 65, defaultValue: false },
    { name: "disabled", type: "boolean", label: "Disabled", category: "behavior", description: "Disable pagination", priority: 60, defaultValue: false },
    ...baseLayoutProps,
  ],

  Stepper: [
    { name: "active", type: "number", label: "Active", category: "behavior", description: "Active step index", priority: 100, defaultValue: 0 },
    { name: "size", type: "size", label: "Size", category: "style", description: "Stepper size", priority: 95, options: sizeOptions },
    { name: "color", type: "color", label: "Color", category: "style", description: "Completed step color", priority: 90, options: colorOptions },
    { name: "radius", type: "size", label: "Radius", category: "style", description: "Border radius", priority: 85, options: sizeOptions },
    { name: "orientation", type: "select", label: "Orientation", category: "layout", description: "Stepper direction", priority: 80, options: [
      { value: "horizontal", label: "Horizontal" },
      { value: "vertical", label: "Vertical" },
    ]},
    { name: "iconPosition", type: "select", label: "Icon Position", category: "layout", description: "Step icon position", priority: 75, options: [
      { value: "left", label: "Left" },
      { value: "right", label: "Right" },
    ]},
    { name: "allowNextStepsSelect", type: "boolean", label: "Allow Next Steps Select", category: "behavior", description: "Allow selecting future steps", priority: 70, defaultValue: true },
    ...baseLayoutProps,
  ],

  StepperStep: [
    { name: "label", type: "string", label: "Label", category: "content", description: "Step title", priority: 100 },
    { name: "description", type: "string", label: "Description", category: "content", description: "Step description", priority: 95 },
    { name: "color", type: "color", label: "Color", category: "style", description: "Step color override", priority: 90, options: colorOptions },
    { name: "loading", type: "boolean", label: "Loading", category: "behavior", description: "Show loading state", priority: 85, defaultValue: false },
    { name: "allowStepClick", type: "boolean", label: "Allow Step Click", category: "behavior", description: "Allow clicking step", priority: 80, defaultValue: true },
    { name: "allowStepSelect", type: "boolean", label: "Allow Step Select", category: "behavior", description: "Allow selecting step", priority: 75, defaultValue: true },
    ...baseLayoutProps,
  ],

  // Overlay compound components
  PopoverTarget: [
    ...baseLayoutProps,
  ],

  PopoverDropdown: [
    ...baseLayoutProps,
  ],

  HoverCardTarget: [
    ...baseLayoutProps,
  ],

  HoverCardDropdown: [
    ...baseLayoutProps,
  ],

  MenuTarget: [
    ...baseLayoutProps,
  ],

  MenuDropdown: [
    ...baseLayoutProps,
  ],

  MenuItem: [
    { name: "children", type: "children", label: "Text", category: "content", description: "Menu item label", priority: 100 },
    { name: "color", type: "color", label: "Color", category: "style", description: "Item color", priority: 90, options: colorOptions },
    { name: "disabled", type: "boolean", label: "Disabled", category: "behavior", description: "Disable item", priority: 80, defaultValue: false },
    ...baseLayoutProps,
  ],

  MenuLabel: [
    { name: "children", type: "children", label: "Text", category: "content", description: "Label text", priority: 100 },
    ...baseLayoutProps,
  ],

  MenuDivider: [
    ...baseLayoutProps,
  ],

  // Data display components
  Timeline: [
    { name: "active", type: "number", label: "Active", category: "behavior", description: "Index of active element", priority: 100 },
    { name: "color", type: "color", label: "Color", category: "style", description: "Active item color", priority: 95, options: colorOptions },
    { name: "radius", type: "size", label: "Radius", category: "style", description: "Bullet border radius", priority: 90, options: sizeOptions },
    { name: "bulletSize", type: "number", label: "Bullet Size", category: "style", description: "Size of the bullet", priority: 85 },
    { name: "lineWidth", type: "number", label: "Line Width", category: "style", description: "Width of the line", priority: 80 },
    { name: "align", type: "select", label: "Align", category: "layout", description: "Content position relative to bullet", priority: 75, options: [
      { value: "left", label: "Left" },
      { value: "right", label: "Right" },
    ]},
    { name: "reverseActive", type: "boolean", label: "Reverse Active", category: "behavior", description: "Reverse active direction", priority: 70, defaultValue: false },
    ...baseLayoutProps,
  ],

  TimelineItem: [
    { name: "title", type: "string", label: "Title", category: "content", description: "Item title", priority: 100 },
    { name: "bullet", type: "string", label: "Bullet", category: "content", description: "Custom bullet content", priority: 90 },
    { name: "lineVariant", type: "select", label: "Line Variant", category: "style", description: "Line style", priority: 80, options: [
      { value: "solid", label: "Solid" },
      { value: "dashed", label: "Dashed" },
      { value: "dotted", label: "Dotted" },
    ]},
    ...baseLayoutProps,
  ],

  // Table components
  Table: [
    { name: "striped", type: "select", label: "Striped", category: "style", description: "Striped rows", priority: 100, options: [
      { value: "odd", label: "Odd" },
      { value: "even", label: "Even" },
    ]},
    { name: "highlightOnHover", type: "boolean", label: "Highlight on Hover", category: "style", description: "Highlight rows on hover", priority: 95, defaultValue: false },
    { name: "withTableBorder", type: "boolean", label: "With Table Border", category: "style", description: "Outer border", priority: 90, defaultValue: false },
    { name: "withColumnBorders", type: "boolean", label: "With Column Borders", category: "style", description: "Column borders", priority: 85, defaultValue: false },
    { name: "withRowBorders", type: "boolean", label: "With Row Borders", category: "style", description: "Row borders", priority: 80, defaultValue: true },
    { name: "horizontalSpacing", type: "spacing", label: "Horizontal Spacing", category: "layout", description: "Cell horizontal padding", priority: 75, options: spacingOptions },
    { name: "verticalSpacing", type: "spacing", label: "Vertical Spacing", category: "layout", description: "Cell vertical padding", priority: 70, options: spacingOptions },
    { name: "captionSide", type: "select", label: "Caption Side", category: "layout", description: "Caption position", priority: 65, options: [
      { value: "top", label: "Top" },
      { value: "bottom", label: "Bottom" },
    ]},
    { name: "stickyHeader", type: "boolean", label: "Sticky Header", category: "behavior", description: "Make header sticky", priority: 60, defaultValue: false },
    ...baseLayoutProps,
  ],

  TableThead: [
    ...baseLayoutProps,
  ],

  TableTbody: [
    ...baseLayoutProps,
  ],

  TableTr: [
    ...baseLayoutProps,
  ],

  TableTh: [
    { name: "children", type: "children", label: "Text", category: "content", description: "Header cell content", priority: 100 },
    ...baseLayoutProps,
  ],

  TableTd: [
    { name: "children", type: "children", label: "Text", category: "content", description: "Cell content", priority: 100 },
    ...baseLayoutProps,
  ],

  // Input compound components
  Radio: [
    { name: "label", type: "string", label: "Label", category: "content", description: "Radio label", priority: 100 },
    { name: "description", type: "string", label: "Description", category: "content", description: "Description below label", priority: 95 },
    { name: "error", type: "string", label: "Error", category: "content", description: "Error message", priority: 90 },
    { name: "size", type: "size", label: "Size", category: "style", description: "Radio size", priority: 85, options: sizeOptions },
    { name: "color", type: "color", label: "Color", category: "style", description: "Radio color when checked", priority: 80, options: colorOptions },
    { name: "radius", type: "size", label: "Radius", category: "style", description: "Border radius", priority: 75, options: sizeOptions },
    { name: "labelPosition", type: "select", label: "Label Position", category: "layout", description: "Label position", priority: 70, options: [
      { value: "left", label: "Left" },
      { value: "right", label: "Right" },
    ]},
    { name: "disabled", type: "boolean", label: "Disabled", category: "behavior", description: "Disable radio", priority: 65, defaultValue: false },
    ...baseLayoutProps,
  ],

  RadioGroup: [
    { name: "label", type: "string", label: "Label", category: "content", description: "Group label", priority: 100 },
    { name: "description", type: "string", label: "Description", category: "content", description: "Group description", priority: 95 },
    { name: "error", type: "string", label: "Error", category: "content", description: "Error message", priority: 90 },
    { name: "size", type: "size", label: "Size", category: "style", description: "Radio size", priority: 85, options: sizeOptions },
    ...baseLayoutProps,
  ],

  // Custom Components (not part of Mantine)
  TablerIcon: [
    { name: "icon", type: "icon", label: "Icon", category: "content", description: "Select an icon from Tabler Icons", priority: 100 },
    { name: "color", type: "string", label: "Color", category: "style", description: "Icon color (CSS color value)", priority: 90 },
    { name: "size", type: "iconSize", label: "Size", category: "style", description: "Icon size", priority: 80, options: [
      { value: "0.8rem", label: "0.8rem" },
      { value: "1rem", label: "1rem" },
      { value: "1.25rem", label: "1.25rem" },
      { value: "1.5rem", label: "1.5rem" },
    ]},
    { name: "strokeWidth", type: "number", label: "Stroke Width", category: "style", description: "Icon stroke width", priority: 70 },
  ],
};

/**
 * Get props definitions for a component type
 */
export function getComponentProps(type: string): PropDefinition[] {
  return componentPropsMap[type] ?? [];
}

/**
 * Get props by category for a component type, sorted by priority
 */
export function getComponentPropsByCategory(type: string): Record<string, PropDefinition[]> {
  const props = getComponentProps(type);
  const categories: Record<string, PropDefinition[]> = {
    content: [],
    layout: [],
    style: [],
    behavior: [],
  };

  for (const prop of props) {
    categories[prop.category].push(prop);
  }

  // Sort each category by priority (higher first)
  for (const category of Object.keys(categories)) {
    categories[category].sort((a, b) => (b.priority ?? 0) - (a.priority ?? 0));
  }

  return categories;
}

/**
 * Get component-specific props (high priority props that are specific to the component)
 */
export function getComponentSpecificProps(type: string): PropDefinition[] {
  const props = getComponentProps(type);
  // Props with priority >= 30 are considered component-specific
  return props.filter(p => (p.priority ?? 0) >= 30).sort((a, b) => (b.priority ?? 0) - (a.priority ?? 0));
}

/**
 * Get box/base props (low priority props inherited from Box)
 */
export function getBoxProps(type: string): PropDefinition[] {
  const props = getComponentProps(type);
  // Props without priority or low priority are box props
  return props.filter(p => (p.priority ?? 0) < 30);
}

/**
 * Get available props that haven't been set yet
 */
export function getAvailableProps(type: string, currentProps: Record<string, unknown>): PropDefinition[] {
  const allProps = getComponentProps(type);
  return allProps.filter(prop => !(prop.name in currentProps));
}

/**
 * Check if a component type has children prop
 */
export function supportsChildren(type: string): boolean {
  const props = getComponentProps(type);
  return props.some(p => p.name === "children");
}
