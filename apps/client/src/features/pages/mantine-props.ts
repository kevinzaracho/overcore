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
  | "color"
  | "spacing"
  | "size"
  | "children";

export interface PropDefinition {
  name: string;
  type: PropType;
  label: string;
  description?: string;
  defaultValue?: unknown;
  options?: { value: string; label: string }[];
  category: "content" | "layout" | "style" | "behavior";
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
    ...baseLayoutProps,
    ...baseStyleProps,
    { name: "size", type: "size", label: "Size", category: "layout", options: sizeOptions },
    { name: "fluid", type: "boolean", label: "Fluid", category: "layout", defaultValue: false },
  ],

  Flex: [
    ...baseLayoutProps,
    ...baseStyleProps,
    { name: "gap", type: "spacing", label: "Gap", category: "layout", options: spacingOptions },
    { name: "rowGap", type: "spacing", label: "Row Gap", category: "layout", options: spacingOptions },
    { name: "columnGap", type: "spacing", label: "Column Gap", category: "layout", options: spacingOptions },
    { name: "direction", type: "select", label: "Direction", category: "layout", options: [
      { value: "row", label: "Row" },
      { value: "column", label: "Column" },
      { value: "row-reverse", label: "Row Reverse" },
      { value: "column-reverse", label: "Column Reverse" },
    ]},
    { name: "wrap", type: "select", label: "Wrap", category: "layout", options: [
      { value: "nowrap", label: "No Wrap" },
      { value: "wrap", label: "Wrap" },
      { value: "wrap-reverse", label: "Wrap Reverse" },
    ]},
    { name: "justify", type: "select", label: "Justify", category: "layout", options: justifyOptions },
    { name: "align", type: "select", label: "Align", category: "layout", options: alignOptions },
  ],

  Stack: [
    ...baseLayoutProps,
    ...baseStyleProps,
    { name: "gap", type: "spacing", label: "Gap", category: "layout", options: spacingOptions },
    { name: "align", type: "select", label: "Align", category: "layout", options: alignOptions },
    { name: "justify", type: "select", label: "Justify", category: "layout", options: justifyOptions },
  ],

  Group: [
    ...baseLayoutProps,
    ...baseStyleProps,
    { name: "gap", type: "spacing", label: "Gap", category: "layout", options: spacingOptions },
    { name: "justify", type: "select", label: "Justify", category: "layout", options: justifyOptions },
    { name: "align", type: "select", label: "Align", category: "layout", options: alignOptions },
    { name: "wrap", type: "select", label: "Wrap", category: "layout", options: [
      { value: "nowrap", label: "No Wrap" },
      { value: "wrap", label: "Wrap" },
    ]},
    { name: "grow", type: "boolean", label: "Grow", category: "layout", defaultValue: false },
    { name: "preventGrowOverflow", type: "boolean", label: "Prevent Grow Overflow", category: "layout", defaultValue: true },
  ],

  Grid: [
    ...baseLayoutProps,
    ...baseStyleProps,
    { name: "gutter", type: "spacing", label: "Gutter", category: "layout", options: spacingOptions },
    { name: "columns", type: "number", label: "Columns", category: "layout", defaultValue: 12 },
    { name: "grow", type: "boolean", label: "Grow", category: "layout", defaultValue: false },
    { name: "justify", type: "select", label: "Justify", category: "layout", options: justifyOptions },
    { name: "align", type: "select", label: "Align", category: "layout", options: alignOptions },
  ],

  GridCol: [
    ...baseLayoutProps,
    ...baseStyleProps,
    { name: "span", type: "number", label: "Span", category: "layout", defaultValue: 1 },
    { name: "offset", type: "number", label: "Offset", category: "layout" },
    { name: "order", type: "number", label: "Order", category: "layout" },
  ],

  SimpleGrid: [
    ...baseLayoutProps,
    ...baseStyleProps,
    { name: "cols", type: "number", label: "Columns", category: "layout", defaultValue: 1 },
    { name: "spacing", type: "spacing", label: "Spacing", category: "layout", options: spacingOptions },
    { name: "verticalSpacing", type: "spacing", label: "Vertical Spacing", category: "layout", options: spacingOptions },
  ],

  Center: [
    ...baseLayoutProps,
    ...baseStyleProps,
    { name: "inline", type: "boolean", label: "Inline", category: "layout", defaultValue: false },
  ],

  Space: [
    { name: "w", type: "spacing", label: "Width", category: "layout", options: spacingOptions },
    { name: "h", type: "spacing", label: "Height", category: "layout", options: spacingOptions },
  ],

  Divider: [
    ...baseLayoutProps,
    { name: "color", type: "color", label: "Color", category: "style", options: colorOptions },
    { name: "size", type: "size", label: "Size", category: "style", options: sizeOptions },
    { name: "orientation", type: "select", label: "Orientation", category: "layout", options: [
      { value: "horizontal", label: "Horizontal" },
      { value: "vertical", label: "Vertical" },
    ]},
    { name: "label", type: "string", label: "Label", category: "content" },
    { name: "labelPosition", type: "select", label: "Label Position", category: "content", options: [
      { value: "left", label: "Left" },
      { value: "center", label: "Center" },
      { value: "right", label: "Right" },
    ]},
  ],

  // Input Components
  Button: [
    ...baseLayoutProps,
    { name: "children", type: "children", label: "Text", category: "content" },
    { name: "variant", type: "select", label: "Variant", category: "style", options: buttonVariantOptions },
    { name: "color", type: "color", label: "Color", category: "style", options: colorOptions },
    { name: "size", type: "size", label: "Size", category: "style", options: sizeOptions },
    { name: "radius", type: "size", label: "Radius", category: "style", options: sizeOptions },
    { name: "fullWidth", type: "boolean", label: "Full Width", category: "layout", defaultValue: false },
    { name: "disabled", type: "boolean", label: "Disabled", category: "behavior", defaultValue: false },
    { name: "loading", type: "boolean", label: "Loading", category: "behavior", defaultValue: false },
    { name: "loaderProps", type: "string", label: "Loader Props", category: "behavior" },
    { name: "justify", type: "select", label: "Justify", category: "layout", options: justifyOptions },
  ],

  ActionIcon: [
    ...baseLayoutProps,
    { name: "variant", type: "select", label: "Variant", category: "style", options: buttonVariantOptions },
    { name: "color", type: "color", label: "Color", category: "style", options: colorOptions },
    { name: "size", type: "size", label: "Size", category: "style", options: sizeOptions },
    { name: "radius", type: "size", label: "Radius", category: "style", options: sizeOptions },
    { name: "disabled", type: "boolean", label: "Disabled", category: "behavior", defaultValue: false },
    { name: "loading", type: "boolean", label: "Loading", category: "behavior", defaultValue: false },
  ],

  TextInput: [
    ...baseLayoutProps,
    { name: "label", type: "string", label: "Label", category: "content" },
    { name: "description", type: "string", label: "Description", category: "content" },
    { name: "placeholder", type: "string", label: "Placeholder", category: "content" },
    { name: "error", type: "string", label: "Error", category: "content" },
    { name: "size", type: "size", label: "Size", category: "style", options: sizeOptions },
    { name: "radius", type: "size", label: "Radius", category: "style", options: sizeOptions },
    { name: "variant", type: "select", label: "Variant", category: "style", options: [
      { value: "default", label: "Default" },
      { value: "filled", label: "Filled" },
      { value: "unstyled", label: "Unstyled" },
    ]},
    { name: "disabled", type: "boolean", label: "Disabled", category: "behavior", defaultValue: false },
    { name: "required", type: "boolean", label: "Required", category: "behavior", defaultValue: false },
    { name: "withAsterisk", type: "boolean", label: "With Asterisk", category: "style", defaultValue: false },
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
    ...baseLayoutProps,
    { name: "label", type: "string", label: "Label", category: "content" },
    { name: "description", type: "string", label: "Description", category: "content" },
    { name: "placeholder", type: "string", label: "Placeholder", category: "content" },
    { name: "error", type: "string", label: "Error", category: "content" },
    { name: "size", type: "size", label: "Size", category: "style", options: sizeOptions },
    { name: "min", type: "number", label: "Min", category: "behavior" },
    { name: "max", type: "number", label: "Max", category: "behavior" },
    { name: "step", type: "number", label: "Step", category: "behavior" },
    { name: "disabled", type: "boolean", label: "Disabled", category: "behavior", defaultValue: false },
    { name: "hideControls", type: "boolean", label: "Hide Controls", category: "style", defaultValue: false },
  ],

  PasswordInput: [
    ...baseLayoutProps,
    { name: "label", type: "string", label: "Label", category: "content" },
    { name: "description", type: "string", label: "Description", category: "content" },
    { name: "placeholder", type: "string", label: "Placeholder", category: "content" },
    { name: "error", type: "string", label: "Error", category: "content" },
    { name: "size", type: "size", label: "Size", category: "style", options: sizeOptions },
    { name: "disabled", type: "boolean", label: "Disabled", category: "behavior", defaultValue: false },
    { name: "visible", type: "boolean", label: "Visible", category: "behavior", defaultValue: false },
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
    ...baseLayoutProps,
    { name: "label", type: "string", label: "Label", category: "content" },
    { name: "description", type: "string", label: "Description", category: "content" },
    { name: "placeholder", type: "string", label: "Placeholder", category: "content" },
    { name: "error", type: "string", label: "Error", category: "content" },
    { name: "size", type: "size", label: "Size", category: "style", options: sizeOptions },
    { name: "radius", type: "size", label: "Radius", category: "style", options: sizeOptions },
    { name: "disabled", type: "boolean", label: "Disabled", category: "behavior", defaultValue: false },
    { name: "clearable", type: "boolean", label: "Clearable", category: "behavior", defaultValue: false },
    { name: "searchable", type: "boolean", label: "Searchable", category: "behavior", defaultValue: false },
    { name: "nothingFoundMessage", type: "string", label: "Nothing Found Message", category: "content" },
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
    ...baseLayoutProps,
    ...baseStyleProps,
    { name: "children", type: "children", label: "Text", category: "content" },
    { name: "order", type: "select", label: "Order", category: "style", options: [
      { value: "1", label: "H1" },
      { value: "2", label: "H2" },
      { value: "3", label: "H3" },
      { value: "4", label: "H4" },
      { value: "5", label: "H5" },
      { value: "6", label: "H6" },
    ]},
    { name: "size", type: "size", label: "Size", category: "style", options: sizeOptions },
    { name: "lineClamp", type: "number", label: "Line Clamp", category: "style" },
  ],

  Text: [
    ...baseLayoutProps,
    ...baseStyleProps,
    { name: "children", type: "children", label: "Text", category: "content" },
    { name: "size", type: "size", label: "Size", category: "style", options: sizeOptions },
    { name: "span", type: "boolean", label: "Span", category: "style", defaultValue: false },
    { name: "lineClamp", type: "number", label: "Line Clamp", category: "style" },
    { name: "truncate", type: "select", label: "Truncate", category: "style", options: [
      { value: "end", label: "End" },
      { value: "start", label: "Start" },
    ]},
    { name: "inherit", type: "boolean", label: "Inherit", category: "style", defaultValue: false },
    { name: "gradient", type: "string", label: "Gradient", category: "style" },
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
    ...baseLayoutProps,
    { name: "children", type: "children", label: "Text", category: "content" },
    { name: "cite", type: "string", label: "Cite", category: "content" },
    { name: "color", type: "color", label: "Color", category: "style", options: colorOptions },
    { name: "radius", type: "size", label: "Radius", category: "style", options: sizeOptions },
    { name: "iconSize", type: "number", label: "Icon Size", category: "style" },
  ],

  // Feedback Components
  Alert: [
    ...baseLayoutProps,
    { name: "children", type: "children", label: "Content", category: "content" },
    { name: "title", type: "string", label: "Title", category: "content" },
    { name: "color", type: "color", label: "Color", category: "style", options: colorOptions },
    { name: "radius", type: "size", label: "Radius", category: "style", options: sizeOptions },
    { name: "variant", type: "select", label: "Variant", category: "style", options: [
      { value: "filled", label: "Filled" },
      { value: "light", label: "Light" },
      { value: "outline", label: "Outline" },
      { value: "default", label: "Default" },
      { value: "transparent", label: "Transparent" },
      { value: "white", label: "White" },
    ]},
    { name: "withCloseButton", type: "boolean", label: "With Close Button", category: "behavior", defaultValue: false },
  ],

  Badge: [
    ...baseLayoutProps,
    { name: "children", type: "children", label: "Text", category: "content" },
    { name: "color", type: "color", label: "Color", category: "style", options: colorOptions },
    { name: "size", type: "size", label: "Size", category: "style", options: sizeOptions },
    { name: "radius", type: "size", label: "Radius", category: "style", options: sizeOptions },
    { name: "variant", type: "select", label: "Variant", category: "style", options: [
      { value: "filled", label: "Filled" },
      { value: "light", label: "Light" },
      { value: "outline", label: "Outline" },
      { value: "dot", label: "Dot" },
      { value: "default", label: "Default" },
      { value: "transparent", label: "Transparent" },
      { value: "white", label: "White" },
      { value: "gradient", label: "Gradient" },
    ]},
    { name: "fullWidth", type: "boolean", label: "Full Width", category: "layout", defaultValue: false },
    { name: "circle", type: "boolean", label: "Circle", category: "style", defaultValue: false },
  ],

  Loader: [
    ...baseLayoutProps,
    { name: "color", type: "color", label: "Color", category: "style", options: colorOptions },
    { name: "size", type: "size", label: "Size", category: "style", options: sizeOptions },
    { name: "type", type: "select", label: "Type", category: "style", options: [
      { value: "oval", label: "Oval" },
      { value: "bars", label: "Bars" },
      { value: "dots", label: "Dots" },
    ]},
  ],

  Progress: [
    ...baseLayoutProps,
    { name: "value", type: "number", label: "Value", category: "content", defaultValue: 0 },
    { name: "color", type: "color", label: "Color", category: "style", options: colorOptions },
    { name: "size", type: "size", label: "Size", category: "style", options: sizeOptions },
    { name: "radius", type: "size", label: "Radius", category: "style", options: sizeOptions },
    { name: "striped", type: "boolean", label: "Striped", category: "style", defaultValue: false },
    { name: "animated", type: "boolean", label: "Animated", category: "behavior", defaultValue: false },
  ],

  Skeleton: [
    ...baseLayoutProps,
    { name: "height", type: "string", label: "Height", category: "layout" },
    { name: "width", type: "string", label: "Width", category: "layout" },
    { name: "radius", type: "size", label: "Radius", category: "style", options: sizeOptions },
    { name: "circle", type: "boolean", label: "Circle", category: "style", defaultValue: false },
    { name: "visible", type: "boolean", label: "Visible", category: "behavior", defaultValue: true },
    { name: "animate", type: "boolean", label: "Animate", category: "behavior", defaultValue: true },
  ],

  // Data Display Components
  Avatar: [
    ...baseLayoutProps,
    { name: "src", type: "string", label: "Source", category: "content" },
    { name: "alt", type: "string", label: "Alt", category: "content" },
    { name: "size", type: "size", label: "Size", category: "style", options: sizeOptions },
    { name: "radius", type: "size", label: "Radius", category: "style", options: sizeOptions },
    { name: "color", type: "color", label: "Color", category: "style", options: colorOptions },
    { name: "variant", type: "select", label: "Variant", category: "style", options: [
      { value: "filled", label: "Filled" },
      { value: "light", label: "Light" },
      { value: "outline", label: "Outline" },
      { value: "default", label: "Default" },
      { value: "transparent", label: "Transparent" },
      { value: "white", label: "White" },
      { value: "gradient", label: "Gradient" },
    ]},
  ],

  Card: [
    ...baseLayoutProps,
    { name: "padding", type: "spacing", label: "Padding", category: "layout", options: spacingOptions },
    { name: "radius", type: "size", label: "Radius", category: "style", options: sizeOptions },
    { name: "shadow", type: "size", label: "Shadow", category: "style", options: sizeOptions },
    { name: "withBorder", type: "boolean", label: "With Border", category: "style", defaultValue: false },
  ],

  CardSection: [
    ...baseLayoutProps,
    { name: "inheritPadding", type: "boolean", label: "Inherit Padding", category: "layout", defaultValue: false },
    { name: "withBorder", type: "boolean", label: "With Border", category: "style", defaultValue: false },
  ],

  Image: [
    ...baseLayoutProps,
    { name: "src", type: "string", label: "Source", category: "content" },
    { name: "alt", type: "string", label: "Alt", category: "content" },
    { name: "radius", type: "size", label: "Radius", category: "style", options: sizeOptions },
    { name: "fit", type: "select", label: "Fit", category: "style", options: [
      { value: "contain", label: "Contain" },
      { value: "cover", label: "Cover" },
      { value: "fill", label: "Fill" },
      { value: "none", label: "None" },
      { value: "scale-down", label: "Scale Down" },
    ]},
    { name: "fallbackSrc", type: "string", label: "Fallback Source", category: "content" },
  ],

  ThemeIcon: [
    ...baseLayoutProps,
    { name: "color", type: "color", label: "Color", category: "style", options: colorOptions },
    { name: "size", type: "size", label: "Size", category: "style", options: sizeOptions },
    { name: "radius", type: "size", label: "Radius", category: "style", options: sizeOptions },
    { name: "variant", type: "select", label: "Variant", category: "style", options: [
      { value: "filled", label: "Filled" },
      { value: "light", label: "Light" },
      { value: "outline", label: "Outline" },
      { value: "default", label: "Default" },
      { value: "transparent", label: "Transparent" },
      { value: "white", label: "White" },
      { value: "gradient", label: "Gradient" },
    ]},
  ],

  // Misc Components
  Paper: [
    ...baseLayoutProps,
    ...baseStyleProps,
    { name: "radius", type: "size", label: "Radius", category: "style", options: sizeOptions },
    { name: "shadow", type: "size", label: "Shadow", category: "style", options: sizeOptions },
    { name: "withBorder", type: "boolean", label: "With Border", category: "style", defaultValue: false },
  ],

  ScrollArea: [
    ...baseLayoutProps,
    { name: "type", type: "select", label: "Type", category: "behavior", options: [
      { value: "hover", label: "Hover" },
      { value: "auto", label: "Auto" },
      { value: "always", label: "Always" },
      { value: "scroll", label: "Scroll" },
      { value: "never", label: "Never" },
    ]},
    { name: "offsetScrollbars", type: "boolean", label: "Offset Scrollbars", category: "style", defaultValue: false },
    { name: "scrollbarSize", type: "number", label: "Scrollbar Size", category: "style" },
  ],

  Indicator: [
    ...baseLayoutProps,
    { name: "color", type: "color", label: "Color", category: "style", options: colorOptions },
    { name: "size", type: "number", label: "Size", category: "style" },
    { name: "radius", type: "size", label: "Radius", category: "style", options: sizeOptions },
    { name: "position", type: "select", label: "Position", category: "layout", options: [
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
    { name: "processing", type: "boolean", label: "Processing", category: "behavior", defaultValue: false },
    { name: "disabled", type: "boolean", label: "Disabled", category: "behavior", defaultValue: false },
    { name: "withBorder", type: "boolean", label: "With Border", category: "style", defaultValue: false },
    { name: "label", type: "string", label: "Label", category: "content" },
  ],

  Pill: [
    ...baseLayoutProps,
    { name: "children", type: "children", label: "Text", category: "content" },
    { name: "size", type: "size", label: "Size", category: "style", options: sizeOptions },
    { name: "radius", type: "size", label: "Radius", category: "style", options: sizeOptions },
    { name: "withRemoveButton", type: "boolean", label: "With Remove Button", category: "behavior", defaultValue: false },
    { name: "disabled", type: "boolean", label: "Disabled", category: "behavior", defaultValue: false },
  ],

  Accordion: [
    ...baseLayoutProps,
    { name: "variant", type: "select", label: "Variant", category: "style", options: [
      { value: "default", label: "Default" },
      { value: "contained", label: "Contained" },
      { value: "filled", label: "Filled" },
      { value: "separated", label: "Separated" },
    ]},
    { name: "radius", type: "size", label: "Radius", category: "style", options: sizeOptions },
    { name: "chevronPosition", type: "select", label: "Chevron Position", category: "layout", options: [
      { value: "left", label: "Left" },
      { value: "right", label: "Right" },
    ]},
    { name: "disableChevronRotation", type: "boolean", label: "Disable Chevron Rotation", category: "behavior", defaultValue: false },
    { name: "multiple", type: "boolean", label: "Multiple", category: "behavior", defaultValue: false },
  ],

  AccordionItem: [
    { name: "value", type: "string", label: "Value", category: "behavior" },
  ],

  AccordionControl: [
    ...baseLayoutProps,
    { name: "children", type: "children", label: "Text", category: "content" },
    { name: "disabled", type: "boolean", label: "Disabled", category: "behavior", defaultValue: false },
  ],

  AccordionPanel: [
    ...baseLayoutProps,
  ],

  Tabs: [
    ...baseLayoutProps,
    { name: "variant", type: "select", label: "Variant", category: "style", options: [
      { value: "default", label: "Default" },
      { value: "outline", label: "Outline" },
      { value: "pills", label: "Pills" },
    ]},
    { name: "radius", type: "size", label: "Radius", category: "style", options: sizeOptions },
    { name: "color", type: "color", label: "Color", category: "style", options: colorOptions },
    { name: "orientation", type: "select", label: "Orientation", category: "layout", options: [
      { value: "horizontal", label: "Horizontal" },
      { value: "vertical", label: "Vertical" },
    ]},
    { name: "placement", type: "select", label: "Placement", category: "layout", options: [
      { value: "left", label: "Left" },
      { value: "right", label: "Right" },
    ]},
    { name: "grow", type: "boolean", label: "Grow", category: "layout", defaultValue: false },
    { name: "inverted", type: "boolean", label: "Inverted", category: "style", defaultValue: false },
    { name: "keepMounted", type: "boolean", label: "Keep Mounted", category: "behavior", defaultValue: true },
  ],

  TabsList: [
    ...baseLayoutProps,
    { name: "grow", type: "boolean", label: "Grow", category: "layout", defaultValue: false },
    { name: "justify", type: "select", label: "Justify", category: "layout", options: justifyOptions },
  ],

  TabsTab: [
    ...baseLayoutProps,
    { name: "children", type: "children", label: "Text", category: "content" },
    { name: "value", type: "string", label: "Value", category: "behavior" },
    { name: "color", type: "color", label: "Color", category: "style", options: colorOptions },
    { name: "disabled", type: "boolean", label: "Disabled", category: "behavior", defaultValue: false },
  ],

  TabsPanel: [
    ...baseLayoutProps,
    { name: "value", type: "string", label: "Value", category: "behavior" },
    { name: "keepMounted", type: "boolean", label: "Keep Mounted", category: "behavior", defaultValue: true },
  ],

  List: [
    ...baseLayoutProps,
    { name: "type", type: "select", label: "Type", category: "style", options: [
      { value: "unordered", label: "Unordered" },
      { value: "ordered", label: "Ordered" },
    ]},
    { name: "size", type: "size", label: "Size", category: "style", options: sizeOptions },
    { name: "spacing", type: "spacing", label: "Spacing", category: "layout", options: spacingOptions },
    { name: "center", type: "boolean", label: "Center", category: "layout", defaultValue: false },
    { name: "withPadding", type: "boolean", label: "With Padding", category: "layout", defaultValue: false },
  ],

  ListItem: [
    ...baseLayoutProps,
    { name: "children", type: "children", label: "Text", category: "content" },
  ],

  AspectRatio: [
    ...baseLayoutProps,
    { name: "ratio", type: "number", label: "Ratio", category: "layout", defaultValue: 1 },
  ],

  BackgroundImage: [
    ...baseLayoutProps,
    { name: "src", type: "string", label: "Source", category: "content" },
    { name: "radius", type: "size", label: "Radius", category: "style", options: sizeOptions },
  ],

  NavLink: [
    ...baseLayoutProps,
    { name: "label", type: "string", label: "Label", category: "content" },
    { name: "description", type: "string", label: "Description", category: "content" },
    { name: "active", type: "boolean", label: "Active", category: "behavior", defaultValue: false },
    { name: "disabled", type: "boolean", label: "Disabled", category: "behavior", defaultValue: false },
    { name: "variant", type: "select", label: "Variant", category: "style", options: [
      { value: "filled", label: "Filled" },
      { value: "light", label: "Light" },
      { value: "subtle", label: "Subtle" },
    ]},
    { name: "color", type: "color", label: "Color", category: "style", options: colorOptions },
    { name: "noWrap", type: "boolean", label: "No Wrap", category: "style", defaultValue: false },
  ],

  Notification: [
    ...baseLayoutProps,
    { name: "title", type: "string", label: "Title", category: "content" },
    { name: "children", type: "children", label: "Message", category: "content" },
    { name: "color", type: "color", label: "Color", category: "style", options: colorOptions },
    { name: "radius", type: "size", label: "Radius", category: "style", options: sizeOptions },
    { name: "loading", type: "boolean", label: "Loading", category: "behavior", defaultValue: false },
    { name: "withCloseButton", type: "boolean", label: "With Close Button", category: "behavior", defaultValue: true },
    { name: "withBorder", type: "boolean", label: "With Border", category: "style", defaultValue: false },
  ],

  Pagination: [
    ...baseLayoutProps,
    { name: "total", type: "number", label: "Total", category: "content", defaultValue: 10 },
    { name: "siblings", type: "number", label: "Siblings", category: "layout", defaultValue: 1 },
    { name: "boundaries", type: "number", label: "Boundaries", category: "layout", defaultValue: 1 },
    { name: "size", type: "size", label: "Size", category: "style", options: sizeOptions },
    { name: "radius", type: "size", label: "Radius", category: "style", options: sizeOptions },
    { name: "color", type: "color", label: "Color", category: "style", options: colorOptions },
    { name: "withControls", type: "boolean", label: "With Controls", category: "behavior", defaultValue: true },
    { name: "withEdges", type: "boolean", label: "With Edges", category: "behavior", defaultValue: false },
    { name: "disabled", type: "boolean", label: "Disabled", category: "behavior", defaultValue: false },
  ],

  Stepper: [
    ...baseLayoutProps,
    { name: "active", type: "number", label: "Active", category: "behavior", defaultValue: 0 },
    { name: "size", type: "size", label: "Size", category: "style", options: sizeOptions },
    { name: "color", type: "color", label: "Color", category: "style", options: colorOptions },
    { name: "radius", type: "size", label: "Radius", category: "style", options: sizeOptions },
    { name: "orientation", type: "select", label: "Orientation", category: "layout", options: [
      { value: "horizontal", label: "Horizontal" },
      { value: "vertical", label: "Vertical" },
    ]},
    { name: "iconPosition", type: "select", label: "Icon Position", category: "layout", options: [
      { value: "left", label: "Left" },
      { value: "right", label: "Right" },
    ]},
    { name: "allowNextStepsSelect", type: "boolean", label: "Allow Next Steps Select", category: "behavior", defaultValue: true },
  ],

  StepperStep: [
    ...baseLayoutProps,
    { name: "label", type: "string", label: "Label", category: "content" },
    { name: "description", type: "string", label: "Description", category: "content" },
    { name: "loading", type: "boolean", label: "Loading", category: "behavior", defaultValue: false },
    { name: "allowStepClick", type: "boolean", label: "Allow Step Click", category: "behavior", defaultValue: true },
    { name: "allowStepSelect", type: "boolean", label: "Allow Step Select", category: "behavior", defaultValue: true },
    { name: "color", type: "color", label: "Color", category: "style", options: colorOptions },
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
    ...baseLayoutProps,
    { name: "children", type: "children", label: "Text", category: "content" },
    { name: "color", type: "color", label: "Color", category: "style", options: colorOptions },
    { name: "disabled", type: "boolean", label: "Disabled", category: "behavior", defaultValue: false },
  ],

  MenuLabel: [
    ...baseLayoutProps,
    { name: "children", type: "children", label: "Text", category: "content" },
  ],

  MenuDivider: [
    ...baseLayoutProps,
  ],

  // Data display compound components
  TimelineItem: [
    ...baseLayoutProps,
    { name: "title", type: "string", label: "Title", category: "content" },
    { name: "bullet", type: "string", label: "Bullet", category: "content" },
    { name: "lineVariant", type: "select", label: "Line Variant", category: "style", options: [
      { value: "solid", label: "Solid" },
      { value: "dashed", label: "Dashed" },
      { value: "dotted", label: "Dotted" },
    ]},
  ],

  // Table compound components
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
    ...baseLayoutProps,
    { name: "children", type: "children", label: "Text", category: "content" },
  ],

  TableTd: [
    ...baseLayoutProps,
    { name: "children", type: "children", label: "Text", category: "content" },
  ],

  // Input compound components  
  RadioGroup: [
    ...baseLayoutProps,
    { name: "label", type: "string", label: "Label", category: "content" },
    { name: "description", type: "string", label: "Description", category: "content" },
    { name: "error", type: "string", label: "Error", category: "content" },
    { name: "size", type: "size", label: "Size", category: "style", options: sizeOptions },
  ],
};

/**
 * Get props definitions for a component type
 */
export function getComponentProps(type: string): PropDefinition[] {
  return componentPropsMap[type] ?? [];
}

/**
 * Get props by category for a component type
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

  return categories;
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
