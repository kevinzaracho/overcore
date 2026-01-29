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
  | "sizing"
  | "position"
  | "fontSize"
  | "flex"
  | "children"
  | "fontFamily"
  | "icon"
  | "iconSize"
  | "slot"
  | "breakpoint"
  | "opacity"
  | "border"
  | "gradient";

/** Condition for showing/hiding a prop based on another prop's value */
export interface PropShowCondition {
  /** The prop name to check */
  prop: string;
  /** The value(s) that must match for this prop to be shown */
  equals: string | string[];
}

export interface PropDefinition {
  name: string;
  type: PropType;
  label: string;
  description?: string;
  /** The CSS property this prop maps to (for style props) */
  cssProperty?: string;
  defaultValue?: unknown;
  options?: { value: string; label: string }[];
  /** Options with numeric values for numberSelect type */
  numberOptions?: { value: number; label: string }[];
  category: "content" | "layout" | "style" | "behavior" | "responsive";
  /** Priority for sorting: higher values appear first. Component-specific props should have higher priority. */
  priority?: number;
  /** Condition for when this prop should be visible. If not set, prop is always visible. */
  showWhen?: PropShowCondition;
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

// Breakpoint options for responsive props
const breakpointOptions = [
  { value: "xs", label: "xs (36em)" },
  { value: "sm", label: "sm (48em)" },
  { value: "md", label: "md (62em)" },
  { value: "lg", label: "lg (75em)" },
  { value: "xl", label: "xl (88em)" },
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
// const textAlignOptions = [
//   { value: "left", label: "Left" },
//   { value: "center", label: "Center" },
//   { value: "right", label: "Right" },
//   { value: "justify", label: "Justify" },
// ];

// Responsive/visibility props (BoxProps)
const responsiveProps: PropDefinition[] = [
  { name: "hiddenFrom", type: "breakpoint", label: "Hidden From", category: "responsive", description: "Breakpoint above which the component is hidden", options: breakpointOptions },
  { name: "visibleFrom", type: "breakpoint", label: "Visible From", category: "responsive", description: "Breakpoint above which the component is visible", options: breakpointOptions },
  { name: "lightHidden", type: "boolean", label: "Light Hidden", category: "responsive", description: "Hide in light color scheme", defaultValue: false },
  { name: "darkHidden", type: "boolean", label: "Dark Hidden", category: "responsive", description: "Hide in dark color scheme", defaultValue: false },
];

// Common base props (Box props) available to most components - Layout
// Ordered according to Mantine documentation: https://mantine.dev/styles/style-props/
const baseLayoutProps: PropDefinition[] = [
  // Margin (m, mt, mb, ml, mr, ms, me, mx, my)
  { name: "m", type: "spacing", label: "Margin", cssProperty: "margin", category: "layout", options: spacingOptions },
  { name: "mt", type: "spacing", label: "Margin Top", cssProperty: "margin-top", category: "layout", options: spacingOptions },
  { name: "mb", type: "spacing", label: "Margin Bottom", cssProperty: "margin-bottom", category: "layout", options: spacingOptions },
  { name: "ml", type: "spacing", label: "Margin Left", cssProperty: "margin-left", category: "layout", options: spacingOptions },
  { name: "mr", type: "spacing", label: "Margin Right", cssProperty: "margin-right", category: "layout", options: spacingOptions },
  { name: "ms", type: "spacing", label: "Margin Start", cssProperty: "margin-inline-start", category: "layout", options: spacingOptions },
  { name: "me", type: "spacing", label: "Margin End", cssProperty: "margin-inline-end", category: "layout", options: spacingOptions },
  { name: "mx", type: "spacing", label: "Margin X", cssProperty: "margin-inline", category: "layout", options: spacingOptions },
  { name: "my", type: "spacing", label: "Margin Y", cssProperty: "margin-block", category: "layout", options: spacingOptions },
  // Padding (p, pt, pb, pl, pr, ps, pe, px, py)
  { name: "p", type: "spacing", label: "Padding", cssProperty: "padding", category: "layout", options: spacingOptions },
  { name: "pt", type: "spacing", label: "Padding Top", cssProperty: "padding-top", category: "layout", options: spacingOptions },
  { name: "pb", type: "spacing", label: "Padding Bottom", cssProperty: "padding-bottom", category: "layout", options: spacingOptions },
  { name: "pl", type: "spacing", label: "Padding Left", cssProperty: "padding-left", category: "layout", options: spacingOptions },
  { name: "pr", type: "spacing", label: "Padding Right", cssProperty: "padding-right", category: "layout", options: spacingOptions },
  { name: "ps", type: "spacing", label: "Padding Start", cssProperty: "padding-inline-start", category: "layout", options: spacingOptions },
  { name: "pe", type: "spacing", label: "Padding End", cssProperty: "padding-inline-end", category: "layout", options: spacingOptions },
  { name: "px", type: "spacing", label: "Padding X", cssProperty: "padding-inline", category: "layout", options: spacingOptions },
  { name: "py", type: "spacing", label: "Padding Y", cssProperty: "padding-block", category: "layout", options: spacingOptions },
  // Border (bd, bdrs)
  { name: "bd", type: "border", label: "Border", cssProperty: "border", category: "layout" },
  { name: "bdrs", type: "spacing", label: "Border Radius", cssProperty: "border-radius", category: "layout", options: spacingOptions },
  // Sizing (w, miw, maw, h, mih, mah)
  { name: "w", type: "sizing", label: "Width", cssProperty: "width", category: "layout" },
  { name: "miw", type: "sizing", label: "Min Width", cssProperty: "min-width", category: "layout" },
  { name: "maw", type: "sizing", label: "Max Width", cssProperty: "max-width", category: "layout" },
  { name: "h", type: "sizing", label: "Height", cssProperty: "height", category: "layout" },
  { name: "mih", type: "sizing", label: "Min Height", cssProperty: "min-height", category: "layout" },
  { name: "mah", type: "sizing", label: "Max Height", cssProperty: "max-height", category: "layout" },
  // Position (pos, top, left, bottom, right, inset)
  { name: "pos", type: "select", label: "Position", cssProperty: "position", category: "layout", options: [
    { value: "static", label: "Static" },
    { value: "relative", label: "Relative" },
    { value: "absolute", label: "Absolute" },
    { value: "fixed", label: "Fixed" },
    { value: "sticky", label: "Sticky" },
  ]},
  { name: "top", type: "position", label: "Top", cssProperty: "top", category: "layout" },
  { name: "left", type: "position", label: "Left", cssProperty: "left", category: "layout" },
  { name: "bottom", type: "position", label: "Bottom", cssProperty: "bottom", category: "layout" },
  { name: "right", type: "position", label: "Right", cssProperty: "right", category: "layout" },
  { name: "inset", type: "position", label: "Inset", cssProperty: "inset", category: "layout" },
  // Display & Flex (display, flex)
  { name: "display", type: "select", label: "Display", cssProperty: "display", category: "layout", options: [
    { value: "block", label: "Block" },
    { value: "inline", label: "Inline" },
    { value: "inline-block", label: "Inline Block" },
    { value: "flex", label: "Flex" },
    { value: "inline-flex", label: "Inline Flex" },
    { value: "grid", label: "Grid" },
    { value: "none", label: "None" },
  ]},
  { name: "flex", type: "flex", label: "Flex", cssProperty: "flex", category: "layout" },
];

const baseStyleProps: PropDefinition[] = [
  // Colors (bg, c, opacity)
  { name: "bg", type: "color", label: "Background", cssProperty: "background", category: "style", options: colorOptions },
  { name: "c", type: "color", label: "Color", cssProperty: "color", category: "style", options: colorOptions },
  { name: "opacity", type: "opacity", label: "Opacity", cssProperty: "opacity", category: "style" },
  // Typography (ff, fz, fw, lts, ta, lh, fs, tt, td)
  { name: "ff", type: "fontFamily", label: "Font Family", cssProperty: "font-family", category: "style" },
  { name: "fz", type: "fontSize", label: "Font Size", cssProperty: "font-size", category: "style" },
  { name: "fw", type: "select", label: "Font Weight", cssProperty: "font-weight", category: "style", options: [
    { value: "400", label: "Normal (400)" },
    { value: "500", label: "Medium (500)" },
    { value: "600", label: "Semi Bold (600)" },
    { value: "700", label: "Bold (700)" },
  ]},
  { name: "lts", type: "string", label: "Letter Spacing", cssProperty: "letter-spacing", category: "style" },
  { name: "ta", type: "select", label: "Text Align", cssProperty: "text-align", category: "style", options: [
    { value: "left", label: "Left" },
    { value: "center", label: "Center" },
    { value: "right", label: "Right" },
    { value: "justify", label: "Justify" },
  ]},
  { name: "lh", type: "string", label: "Line Height", cssProperty: "line-height", category: "style" },
  { name: "fs", type: "select", label: "Font Style", cssProperty: "font-style", category: "style", options: [
    { value: "normal", label: "Normal" },
    { value: "italic", label: "Italic" },
  ]},
  { name: "tt", type: "select", label: "Text Transform", cssProperty: "text-transform", category: "style", options: [
    { value: "none", label: "None" },
    { value: "capitalize", label: "Capitalize" },
    { value: "uppercase", label: "Uppercase" },
    { value: "lowercase", label: "Lowercase" },
  ]},
  { name: "td", type: "select", label: "Text Decoration", cssProperty: "text-decoration", category: "style", options: [
    { value: "none", label: "None" },
    { value: "underline", label: "Underline" },
    { value: "line-through", label: "Line Through" },
  ]},
  // Background
  { name: "bgsz", type: "string", label: "Background Size", cssProperty: "background-size", category: "style" },
  { name: "bgp", type: "string", label: "Background Position", cssProperty: "background-position", category: "style" },
  { name: "bgr", type: "select", label: "Background Repeat", cssProperty: "background-repeat", category: "style", options: [
    { value: "repeat", label: "Repeat" },
    { value: "no-repeat", label: "No Repeat" },
    { value: "repeat-x", label: "Repeat X" },
    { value: "repeat-y", label: "Repeat Y" },
  ]},
  { name: "bga", type: "select", label: "Background Attachment", cssProperty: "background-attachment", category: "style", options: [
    { value: "scroll", label: "Scroll" },
    { value: "fixed", label: "Fixed" },
    { value: "local", label: "Local" },
  ]},
];

// All Box props combined (responsive + layout + style)
const baseBoxProps: PropDefinition[] = [
  ...responsiveProps,
  ...baseLayoutProps,
  ...baseStyleProps,
];

/**
 * Component-specific props definitions
 */
export const componentPropsMap: Record<string, PropDefinition[]> = {
  // Layout Components
  Box: [
    ...baseBoxProps,
  ],

  Container: [
    { name: "size", type: "size", label: "Size", category: "layout", description: "Max-width of the container", priority: 90, options: sizeOptions },
    { name: "fluid", type: "boolean", label: "Fluid", category: "layout", description: "Takes 100% width, ignores size prop", defaultValue: false, priority: 80 },
    ...baseBoxProps,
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
    ...baseBoxProps,
  ],

  Stack: [
    { name: "gap", type: "spacing", label: "Gap", category: "layout", description: "Gap between children", priority: 100, options: spacingOptions },
    { name: "align", type: "select", label: "Align", category: "layout", description: "Controls align-items CSS property", priority: 90, options: alignOptions },
    { name: "justify", type: "select", label: "Justify", category: "layout", description: "Controls justify-content CSS property", priority: 80, options: justifyOptions },
    ...baseBoxProps,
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
    ...baseBoxProps,
  ],

  Grid: [
    { name: "gutter", type: "spacing", label: "Gutter", category: "layout", description: "Gutter between columns", priority: 100, options: spacingOptions },
    { name: "columns", type: "number", label: "Columns", category: "layout", description: "Number of columns in each row", defaultValue: 12, priority: 90 },
    { name: "grow", type: "boolean", label: "Grow", category: "layout", description: "Columns expand to fill space", defaultValue: false, priority: 80 },
    { name: "justify", type: "select", label: "Justify", category: "layout", priority: 70, options: justifyOptions },
    { name: "align", type: "select", label: "Align", category: "layout", priority: 60, options: alignOptions },
    ...baseBoxProps,
  ],

  GridCol: [
    { name: "span", type: "number", label: "Span", category: "layout", description: "Column span", defaultValue: 1, priority: 100 },
    { name: "offset", type: "number", label: "Offset", category: "layout", description: "Column offset", priority: 90 },
    { name: "order", type: "number", label: "Order", category: "layout", description: "Column order", priority: 80 },
    ...baseBoxProps,
  ],

  SimpleGrid: [
    { name: "cols", type: "number", label: "Columns", category: "layout", description: "Number of columns", defaultValue: 1, priority: 100 },
    { name: "spacing", type: "spacing", label: "Spacing", category: "layout", description: "Spacing between columns", priority: 90, options: spacingOptions },
    { name: "verticalSpacing", type: "spacing", label: "Vertical Spacing", category: "layout", description: "Spacing between rows", priority: 80, options: spacingOptions },
    ...baseBoxProps,
  ],

  Center: [
    { name: "inline", type: "boolean", label: "Inline", category: "layout", description: "Uses inline-flex instead of flex", defaultValue: false, priority: 90 },
    ...baseBoxProps,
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
    ...baseBoxProps,
  ],

  // Input Components
  Button: [
    { name: "children", type: "children", label: "Text", category: "content", priority: 100 },
    { name: "leftSection", type: "slot", label: "Left Section", category: "content", description: "Icon or element on the left", priority: 95 },
    { name: "rightSection", type: "slot", label: "Right Section", category: "content", description: "Icon or element on the right", priority: 94 },
    { name: "variant", type: "select", label: "Variant", category: "style", description: "Button variant style", priority: 90, options: buttonVariantOptions },
    { name: "gradient", type: "gradient", label: "Gradient", category: "style", description: "Gradient configuration for gradient variant", priority: 89, showWhen: { prop: "variant", equals: "gradient" } },
    { name: "color", type: "color", label: "Color", category: "style", description: "Key of theme.colors", priority: 85, options: colorOptions },
    { name: "size", type: "size", label: "Size", category: "style", description: "Controls height, font-size and padding", priority: 80, options: sizeOptions },
    { name: "radius", type: "size", label: "Radius", category: "style", description: "Border radius", priority: 75, options: sizeOptions },
    { name: "fullWidth", type: "boolean", label: "Full Width", category: "layout", description: "Takes 100% width of parent container", defaultValue: false, priority: 70 },
    { name: "disabled", type: "boolean", label: "Disabled", category: "behavior", description: "Sets disabled attribute", defaultValue: false, priority: 60 },
    { name: "loading", type: "boolean", label: "Loading", category: "behavior", description: "Shows Loader component over the button", defaultValue: false, priority: 50 },
    { name: "justify", type: "select", label: "Justify", category: "layout", description: "Sets justify-content of inner element", priority: 40, options: justifyOptions },
    { name: "autoContrast", type: "boolean", label: "Auto Contrast", category: "style", description: "Adjusts text color based on background for filled variant", defaultValue: false, priority: 30 },
    ...baseBoxProps,
  ],

  ActionIcon: [
    { name: "children", type: "slot", label: "Icon", category: "content", description: "Icon inside the button", priority: 100 },
    { name: "variant", type: "select", label: "Variant", category: "style", options: buttonVariantOptions, priority: 90 },
    { name: "gradient", type: "gradient", label: "Gradient", category: "style", description: "Gradient configuration for gradient variant", priority: 89, showWhen: { prop: "variant", equals: "gradient" } },
    { name: "color", type: "color", label: "Color", category: "style", options: colorOptions, priority: 85 },
    { name: "size", type: "size", label: "Size", category: "style", options: sizeOptions, priority: 80 },
    { name: "radius", type: "size", label: "Radius", category: "style", options: sizeOptions, priority: 75 },
    { name: "disabled", type: "boolean", label: "Disabled", category: "behavior", defaultValue: false, priority: 60 },
    { name: "loading", type: "boolean", label: "Loading", category: "behavior", defaultValue: false, priority: 50 },
    { name: "autoContrast", type: "boolean", label: "Auto Contrast", category: "style", description: "Adjusts text color based on background for filled variant", defaultValue: false, priority: 30 },
    ...baseBoxProps,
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
    ...baseBoxProps,
  ],

  Textarea: [
    { name: "label", type: "string", label: "Label", category: "content", priority: 100 },
    { name: "description", type: "string", label: "Description", category: "content", priority: 95 },
    { name: "placeholder", type: "string", label: "Placeholder", category: "content", priority: 90 },
    { name: "error", type: "string", label: "Error", category: "content", priority: 85 },
    { name: "size", type: "size", label: "Size", category: "style", options: sizeOptions, priority: 80 },
    { name: "radius", type: "size", label: "Radius", category: "style", options: sizeOptions, priority: 75 },
    { name: "variant", type: "select", label: "Variant", category: "style", priority: 70, options: [
      { value: "default", label: "Default" },
      { value: "filled", label: "Filled" },
      { value: "unstyled", label: "Unstyled" },
    ]},
    { name: "autosize", type: "boolean", label: "Autosize", category: "behavior", defaultValue: false, priority: 65, description: "Textarea height grows with content" },
    { name: "minRows", type: "number", label: "Min Rows", category: "layout", priority: 60, description: "Minimum rows for autosize" },
    { name: "maxRows", type: "number", label: "Max Rows", category: "layout", priority: 55, description: "Maximum rows for autosize" },
    { name: "disabled", type: "boolean", label: "Disabled", category: "behavior", defaultValue: false, priority: 50 },
    { name: "required", type: "boolean", label: "Required", category: "behavior", defaultValue: false, priority: 45 },
    { name: "withAsterisk", type: "boolean", label: "With Asterisk", category: "style", defaultValue: false, priority: 40 },
    ...baseBoxProps,
  ],

  NumberInput: [
    { name: "label", type: "string", label: "Label", category: "content", priority: 100 },
    { name: "description", type: "string", label: "Description", category: "content", priority: 95 },
    { name: "placeholder", type: "string", label: "Placeholder", category: "content", priority: 90 },
    { name: "leftSection", type: "slot", label: "Left Section", category: "content", description: "Icon or element on the left", priority: 85 },
    { name: "rightSection", type: "slot", label: "Right Section", category: "content", description: "Icon or element on the right", priority: 84 },
    { name: "error", type: "string", label: "Error", category: "content", priority: 80 },
    { name: "size", type: "size", label: "Size", category: "style", options: sizeOptions, priority: 75 },
    { name: "radius", type: "size", label: "Radius", category: "style", options: sizeOptions, priority: 70, description: "Border radius" },
    { name: "variant", type: "select", label: "Variant", category: "style", priority: 65, options: [
      { value: "default", label: "Default" },
      { value: "filled", label: "Filled" },
      { value: "unstyled", label: "Unstyled" },
    ]},
    { name: "min", type: "number", label: "Min", category: "behavior", priority: 60, description: "Minimum possible value" },
    { name: "max", type: "number", label: "Max", category: "behavior", priority: 55, description: "Maximum possible value" },
    { name: "step", type: "number", label: "Step", category: "behavior", priority: 50, description: "Increment/decrement step" },
    { name: "hideControls", type: "boolean", label: "Hide Controls", category: "style", defaultValue: false, priority: 45, description: "Hide up/down controls" },
    { name: "disabled", type: "boolean", label: "Disabled", category: "behavior", defaultValue: false, priority: 40 },
    { name: "required", type: "boolean", label: "Required", category: "behavior", defaultValue: false, priority: 35 },
    { name: "withAsterisk", type: "boolean", label: "With Asterisk", category: "style", defaultValue: false, priority: 30 },
    ...baseBoxProps,
  ],

  PasswordInput: [
    { name: "label", type: "string", label: "Label", category: "content", priority: 100 },
    { name: "description", type: "string", label: "Description", category: "content", priority: 95 },
    { name: "placeholder", type: "string", label: "Placeholder", category: "content", priority: 90 },
    { name: "leftSection", type: "slot", label: "Left Section", category: "content", description: "Icon or element on the left", priority: 85 },
    { name: "error", type: "string", label: "Error", category: "content", priority: 80 },
    { name: "size", type: "size", label: "Size", category: "style", options: sizeOptions, priority: 75 },
    { name: "radius", type: "size", label: "Radius", category: "style", options: sizeOptions, priority: 70, description: "Border radius" },
    { name: "variant", type: "select", label: "Variant", category: "style", priority: 65, options: [
      { value: "default", label: "Default" },
      { value: "filled", label: "Filled" },
      { value: "unstyled", label: "Unstyled" },
    ]},
    { name: "visible", type: "boolean", label: "Visible", category: "behavior", defaultValue: false, priority: 60, description: "Password visibility state" },
    { name: "disabled", type: "boolean", label: "Disabled", category: "behavior", defaultValue: false, priority: 55 },
    { name: "required", type: "boolean", label: "Required", category: "behavior", defaultValue: false, priority: 50 },
    { name: "withAsterisk", type: "boolean", label: "With Asterisk", category: "style", defaultValue: false, priority: 45 },
    ...baseBoxProps,
  ],

  Checkbox: [
    { name: "label", type: "string", label: "Label", category: "content", priority: 100, description: "Label associated with the checkbox" },
    { name: "description", type: "string", label: "Description", category: "content", priority: 95, description: "Description below the label" },
    { name: "error", type: "string", label: "Error", category: "content", priority: 90, description: "Error message below the label" },
    { name: "variant", type: "select", label: "Variant", category: "style", priority: 85, options: [
      { value: "filled", label: "Filled" },
      { value: "outline", label: "Outline" },
    ]},
    { name: "size", type: "size", label: "Size", category: "style", options: sizeOptions, priority: 80, description: "Controls size of the component" },
    { name: "radius", type: "size", label: "Radius", category: "style", options: sizeOptions, priority: 75, description: "Border radius" },
    { name: "color", type: "color", label: "Color", category: "style", options: colorOptions, priority: 70, description: "Background color when checked" },
    { name: "labelPosition", type: "select", label: "Label Position", category: "layout", priority: 65, options: [
      { value: "left", label: "Left" },
      { value: "right", label: "Right" },
    ], description: "Position of the label relative to the input" },
    { name: "checked", type: "boolean", label: "Checked", category: "behavior", defaultValue: false, priority: 60 },
    { name: "indeterminate", type: "boolean", label: "Indeterminate", category: "behavior", defaultValue: false, priority: 55, description: "Indeterminate state, ignores checked prop" },
    { name: "disabled", type: "boolean", label: "Disabled", category: "behavior", defaultValue: false, priority: 50 },
    ...baseBoxProps,
  ],

  Switch: [
    { name: "label", type: "string", label: "Label", category: "content", priority: 100, description: "Content of the label" },
    { name: "description", type: "string", label: "Description", category: "content", priority: 95, description: "Description below the label" },
    { name: "error", type: "string", label: "Error", category: "content", priority: 90, description: "Error displayed below the label" },
    { name: "onLabel", type: "string", label: "On Label", category: "content", priority: 85, description: "Inner label when checked" },
    { name: "offLabel", type: "string", label: "Off Label", category: "content", priority: 80, description: "Inner label when unchecked" },
    { name: "size", type: "size", label: "Size", category: "style", options: sizeOptions, priority: 75, description: "Controls size of all elements" },
    { name: "radius", type: "size", label: "Radius", category: "style", options: sizeOptions, priority: 70, description: "Border radius" },
    { name: "color", type: "color", label: "Color", category: "style", options: colorOptions, priority: 65, description: "Color when checked" },
    { name: "labelPosition", type: "select", label: "Label Position", category: "layout", priority: 60, options: [
      { value: "left", label: "Left" },
      { value: "right", label: "Right" },
    ]},
    { name: "checked", type: "boolean", label: "Checked", category: "behavior", defaultValue: false, priority: 55 },
    { name: "disabled", type: "boolean", label: "Disabled", category: "behavior", defaultValue: false, priority: 50 },
    ...baseBoxProps,
  ],

  Select: [
    { name: "label", type: "string", label: "Label", category: "content", priority: 100 },
    { name: "description", type: "string", label: "Description", category: "content", priority: 95 },
    { name: "placeholder", type: "string", label: "Placeholder", category: "content", priority: 90 },
    { name: "leftSection", type: "slot", label: "Left Section", category: "content", description: "Icon or element on the left", priority: 85 },
    { name: "rightSection", type: "slot", label: "Right Section", category: "content", description: "Icon or element on the right", priority: 84 },
    { name: "error", type: "string", label: "Error", category: "content", priority: 80 },
    { name: "size", type: "size", label: "Size", category: "style", options: sizeOptions, priority: 75 },
    { name: "radius", type: "size", label: "Radius", category: "style", options: sizeOptions, priority: 70 },
    { name: "variant", type: "select", label: "Variant", category: "style", priority: 65, options: [
      { value: "default", label: "Default" },
      { value: "filled", label: "Filled" },
      { value: "unstyled", label: "Unstyled" },
    ]},
    { name: "clearable", type: "boolean", label: "Clearable", category: "behavior", defaultValue: false, priority: 60 },
    { name: "searchable", type: "boolean", label: "Searchable", category: "behavior", defaultValue: false, priority: 55 },
    { name: "nothingFoundMessage", type: "string", label: "Nothing Found Message", category: "content", priority: 50, description: "Message shown when no options match search" },
    { name: "disabled", type: "boolean", label: "Disabled", category: "behavior", defaultValue: false, priority: 45 },
    { name: "required", type: "boolean", label: "Required", category: "behavior", defaultValue: false, priority: 40 },
    { name: "withAsterisk", type: "boolean", label: "With Asterisk", category: "style", defaultValue: false, priority: 35 },
    ...baseBoxProps,
  ],

  Slider: [
    { name: "color", type: "color", label: "Color", category: "style", options: colorOptions, priority: 100, description: "Color of track and thumb" },
    { name: "size", type: "size", label: "Size", category: "style", options: sizeOptions, priority: 95, description: "Controls size of the track" },
    { name: "radius", type: "size", label: "Radius", category: "style", options: sizeOptions, priority: 90, description: "Border radius" },
    { name: "min", type: "number", label: "Min", category: "behavior", defaultValue: 0, priority: 85, description: "Minimal possible value" },
    { name: "max", type: "number", label: "Max", category: "behavior", defaultValue: 100, priority: 80, description: "Maximum possible value" },
    { name: "step", type: "number", label: "Step", category: "behavior", defaultValue: 1, priority: 75, description: "Increment/decrement step" },
    { name: "precision", type: "number", label: "Precision", category: "behavior", priority: 70, description: "Decimal digits after point" },
    { name: "showLabelOnHover", type: "boolean", label: "Show Label on Hover", category: "behavior", defaultValue: true, priority: 65, description: "Display label on hover" },
    { name: "labelAlwaysOn", type: "boolean", label: "Label Always On", category: "behavior", defaultValue: false, priority: 60, description: "Label visible when not dragging" },
    { name: "inverted", type: "boolean", label: "Inverted", category: "style", defaultValue: false, priority: 55, description: "Invert track value representation" },
    { name: "disabled", type: "boolean", label: "Disabled", category: "behavior", defaultValue: false, priority: 50, description: "Disable slider" },
    ...baseBoxProps,
  ],

  RangeSlider: [
    { name: "color", type: "color", label: "Color", category: "style", options: colorOptions, priority: 100, description: "Color of track and thumb" },
    { name: "size", type: "size", label: "Size", category: "style", options: sizeOptions, priority: 95, description: "Controls size of the track" },
    { name: "radius", type: "size", label: "Radius", category: "style", options: sizeOptions, priority: 90, description: "Border radius" },
    { name: "min", type: "number", label: "Min", category: "behavior", defaultValue: 0, priority: 85, description: "Minimal possible value" },
    { name: "max", type: "number", label: "Max", category: "behavior", defaultValue: 100, priority: 80, description: "Maximum possible value" },
    { name: "step", type: "number", label: "Step", category: "behavior", defaultValue: 1, priority: 75, description: "Increment/decrement step" },
    { name: "minRange", type: "number", label: "Min Range", category: "behavior", defaultValue: 10, priority: 70, description: "Minimal range interval" },
    { name: "maxRange", type: "number", label: "Max Range", category: "behavior", priority: 65, description: "Maximum range interval" },
    { name: "precision", type: "number", label: "Precision", category: "behavior", priority: 60, description: "Decimal digits after point" },
    { name: "showLabelOnHover", type: "boolean", label: "Show Label on Hover", category: "behavior", defaultValue: true, priority: 55, description: "Display label on hover" },
    { name: "labelAlwaysOn", type: "boolean", label: "Label Always On", category: "behavior", defaultValue: false, priority: 50, description: "Label visible when not dragging" },
    { name: "inverted", type: "boolean", label: "Inverted", category: "style", defaultValue: false, priority: 45, description: "Invert track value representation" },
    { name: "disabled", type: "boolean", label: "Disabled", category: "behavior", defaultValue: false, priority: 40, description: "Disable slider" },
    ...baseBoxProps,
  ],

  MultiSelect: [
    { name: "label", type: "string", label: "Label", category: "content", priority: 100 },
    { name: "description", type: "string", label: "Description", category: "content", priority: 95 },
    { name: "placeholder", type: "string", label: "Placeholder", category: "content", priority: 90 },
    { name: "leftSection", type: "slot", label: "Left Section", category: "content", description: "Icon or element on the left", priority: 85 },
    { name: "rightSection", type: "slot", label: "Right Section", category: "content", description: "Icon or element on the right", priority: 84 },
    { name: "error", type: "string", label: "Error", category: "content", priority: 80 },
    { name: "size", type: "size", label: "Size", category: "style", options: sizeOptions, priority: 75 },
    { name: "radius", type: "size", label: "Radius", category: "style", options: sizeOptions, priority: 70 },
    { name: "variant", type: "select", label: "Variant", category: "style", priority: 65, options: [
      { value: "default", label: "Default" },
      { value: "filled", label: "Filled" },
      { value: "unstyled", label: "Unstyled" },
    ]},
    { name: "disabled", type: "boolean", label: "Disabled", category: "behavior", defaultValue: false, priority: 60 },
    { name: "clearable", type: "boolean", label: "Clearable", category: "behavior", defaultValue: false, priority: 55 },
    { name: "searchable", type: "boolean", label: "Searchable", category: "behavior", defaultValue: false, priority: 50 },
    { name: "nothingFoundMessage", type: "string", label: "Nothing Found Message", category: "content", priority: 48, description: "Message shown when no options match search" },
    { name: "hidePickedOptions", type: "boolean", label: "Hide Picked Options", category: "behavior", defaultValue: false, priority: 45 },
    { name: "maxValues", type: "number", label: "Max Values", category: "behavior", description: "Maximum number of values", priority: 40 },
    { name: "required", type: "boolean", label: "Required", category: "behavior", defaultValue: false, priority: 38 },
    { name: "withAsterisk", type: "boolean", label: "With Asterisk", category: "style", defaultValue: false, priority: 35 },
    ...baseBoxProps,
  ],

  FileInput: [
    { name: "label", type: "string", label: "Label", category: "content", priority: 100 },
    { name: "description", type: "string", label: "Description", category: "content", priority: 95 },
    { name: "placeholder", type: "string", label: "Placeholder", category: "content", priority: 90 },
    { name: "leftSection", type: "slot", label: "Left Section", category: "content", description: "Icon or element on the left", priority: 85 },
    { name: "rightSection", type: "slot", label: "Right Section", category: "content", description: "Icon or element on the right", priority: 84 },
    { name: "error", type: "string", label: "Error", category: "content", priority: 80 },
    { name: "size", type: "size", label: "Size", category: "style", options: sizeOptions, priority: 75 },
    { name: "radius", type: "size", label: "Radius", category: "style", options: sizeOptions, priority: 70 },
    { name: "variant", type: "select", label: "Variant", category: "style", priority: 65, options: [
      { value: "default", label: "Default" },
      { value: "filled", label: "Filled" },
      { value: "unstyled", label: "Unstyled" },
    ]},
    { name: "disabled", type: "boolean", label: "Disabled", category: "behavior", defaultValue: false, priority: 60 },
    { name: "clearable", type: "boolean", label: "Clearable", category: "behavior", defaultValue: false, priority: 55 },
    { name: "multiple", type: "boolean", label: "Multiple", category: "behavior", defaultValue: false, priority: 50 },
    { name: "accept", type: "string", label: "Accept", category: "behavior", description: "Accepted file types (e.g., image/png,image/jpeg)", priority: 45 },
    { name: "required", type: "boolean", label: "Required", category: "behavior", defaultValue: false, priority: 40 },
    { name: "withAsterisk", type: "boolean", label: "With Asterisk", category: "style", defaultValue: false, priority: 35 },
    ...baseBoxProps,
  ],

  ColorInput: [
    { name: "label", type: "string", label: "Label", category: "content", priority: 100 },
    { name: "description", type: "string", label: "Description", category: "content", priority: 95 },
    { name: "placeholder", type: "string", label: "Placeholder", category: "content", priority: 90 },
    { name: "leftSection", type: "slot", label: "Left Section", category: "content", description: "Icon or element on the left", priority: 85 },
    { name: "rightSection", type: "slot", label: "Right Section", category: "content", description: "Icon or element on the right", priority: 84 },
    { name: "error", type: "string", label: "Error", category: "content", priority: 80 },
    { name: "size", type: "size", label: "Size", category: "style", options: sizeOptions, priority: 75 },
    { name: "radius", type: "size", label: "Radius", category: "style", options: sizeOptions, priority: 70 },
    { name: "variant", type: "select", label: "Variant", category: "style", priority: 65, options: [
      { value: "default", label: "Default" },
      { value: "filled", label: "Filled" },
      { value: "unstyled", label: "Unstyled" },
    ]},
    { name: "format", type: "select", label: "Format", category: "behavior", priority: 60, options: [
      { value: "hex", label: "Hex" },
      { value: "rgb", label: "RGB" },
      { value: "rgba", label: "RGBA" },
      { value: "hsl", label: "HSL" },
      { value: "hsla", label: "HSLA" },
    ]},
    { name: "disabled", type: "boolean", label: "Disabled", category: "behavior", defaultValue: false, priority: 55 },
    { name: "disallowInput", type: "boolean", label: "Disallow Input", category: "behavior", defaultValue: false, priority: 50, description: "Disable text input" },
    { name: "withEyeDropper", type: "boolean", label: "With Eye Dropper", category: "behavior", defaultValue: true, priority: 45 },
    { name: "closeOnColorSwatchClick", type: "boolean", label: "Close on Swatch Click", category: "behavior", defaultValue: false, priority: 40 },
    { name: "required", type: "boolean", label: "Required", category: "behavior", defaultValue: false, priority: 38 },
    { name: "withAsterisk", type: "boolean", label: "With Asterisk", category: "style", defaultValue: false, priority: 35 },
    ...baseBoxProps,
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
    ...baseBoxProps,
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
    { name: "gradient", type: "gradient", label: "Gradient", category: "style", description: "Gradient configuration for gradient variant", priority: 39, showWhen: { prop: "variant", equals: "gradient" } },
    ...baseBoxProps,
  ],

  Anchor: [
    { name: "children", type: "children", label: "Text", category: "content", priority: 100 },
    { name: "href", type: "string", label: "Href", category: "behavior", priority: 95 },
    { name: "target", type: "select", label: "Target", category: "behavior", priority: 90, options: [
      { value: "_self", label: "Self" },
      { value: "_blank", label: "Blank" },
      { value: "_parent", label: "Parent" },
      { value: "_top", label: "Top" },
    ]},
    { name: "underline", type: "select", label: "Underline", category: "style", priority: 85, options: [
      { value: "always", label: "Always" },
      { value: "hover", label: "Hover" },
      { value: "never", label: "Never" },
      { value: "not-hover", label: "Not Hover" },
    ]},
    { name: "size", type: "size", label: "Size", category: "style", description: "Controls font-size and line-height", priority: 80, options: sizeOptions },
    { name: "lineClamp", type: "number", label: "Line Clamp", category: "style", description: "Number of lines after which text will be truncated", priority: 70 },
    { name: "truncate", type: "select", label: "Truncate", category: "style", description: "Side on which text must be truncated", priority: 60, options: [
      { value: "end", label: "End" },
      { value: "start", label: "Start" },
    ]},
    { name: "inherit", type: "boolean", label: "Inherit", category: "style", description: "Inherit font properties from parent", defaultValue: false, priority: 50 },
    { name: "variant", type: "select", label: "Variant", category: "style", description: "Text variant", priority: 40, options: [
      { value: "text", label: "Text" },
      { value: "gradient", label: "Gradient" },
    ]},
    { name: "gradient", type: "gradient", label: "Gradient", category: "style", description: "Gradient configuration for gradient variant", priority: 39, showWhen: { prop: "variant", equals: "gradient" } },
    ...baseBoxProps,
  ],

  Highlight: [
    { name: "children", type: "children", label: "Text", category: "content", priority: 100, description: "Text to highlight" },
    { name: "highlight", type: "string", label: "Highlight", category: "content", priority: 95, description: "Substring to highlight" },
    { name: "color", type: "color", label: "Color", category: "style", options: colorOptions, priority: 90, description: "Highlight background color" },
    { name: "size", type: "size", label: "Size", category: "style", priority: 85, options: sizeOptions, description: "Controls font-size and line-height" },
    { name: "inherit", type: "boolean", label: "Inherit", category: "style", defaultValue: false, priority: 80, description: "Inherit font properties from parent" },
    ...baseBoxProps,
  ],

  Mark: [
    { name: "children", type: "children", label: "Text", category: "content", priority: 100 },
    { name: "color", type: "color", label: "Color", category: "style", description: "Mark background color", priority: 90, options: colorOptions },
    ...baseBoxProps,
  ],

  Code: [
    { name: "children", type: "children", label: "Code", category: "content", priority: 100, description: "Code content" },
    { name: "color", type: "color", label: "Color", category: "style", options: colorOptions, priority: 90, description: "Code background color" },
    { name: "block", type: "boolean", label: "Block", category: "style", defaultValue: false, priority: 80, description: "Display as block element" },
    ...baseBoxProps,
  ],

  Kbd: [
    { name: "children", type: "children", label: "Text", category: "content", priority: 100 },
    { name: "size", type: "size", label: "Size", category: "style", description: "Keyboard size", priority: 90, options: sizeOptions },
    ...baseBoxProps,
  ],

  Blockquote: [
    { name: "children", type: "children", label: "Text", category: "content", priority: 100 },
    { name: "cite", type: "string", label: "Cite", category: "content", description: "Reference to a cited quote", priority: 90 },
    { name: "color", type: "color", label: "Color", category: "style", description: "Color key", priority: 80, options: colorOptions },
    { name: "radius", type: "size", label: "Radius", category: "style", description: "Border radius", priority: 70, options: sizeOptions },
    { name: "iconSize", type: "number", label: "Icon Size", category: "style", description: "Icon width and height", priority: 60 },
    ...baseBoxProps,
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
    ...baseBoxProps,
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
    { name: "gradient", type: "gradient", label: "Gradient", category: "style", description: "Gradient configuration for gradient variant", priority: 89, showWhen: { prop: "variant", equals: "gradient" } },
    { name: "color", type: "color", label: "Color", category: "style", description: "Badge color", priority: 85, options: colorOptions },
    { name: "size", type: "size", label: "Size", category: "style", description: "Controls font-size, height and padding", priority: 80, options: sizeOptions },
    { name: "radius", type: "size", label: "Radius", category: "style", description: "Border radius", priority: 75, options: sizeOptions },
    { name: "fullWidth", type: "boolean", label: "Full Width", category: "layout", description: "Takes 100% of parent width", defaultValue: false, priority: 70 },
    { name: "circle", type: "boolean", label: "Circle", category: "style", description: "Min-width equals height, no horizontal padding", defaultValue: false, priority: 60 },
    { name: "autoContrast", type: "boolean", label: "Auto Contrast", category: "style", description: "Adjusts text color based on background for filled variant", defaultValue: false, priority: 30 },
    ...baseBoxProps,
  ],

  Loader: [
    { name: "type", type: "select", label: "Type", category: "style", description: "Loader type", priority: 100, options: [
      { value: "oval", label: "Oval" },
      { value: "bars", label: "Bars" },
      { value: "dots", label: "Dots" },
    ]},
    { name: "size", type: "size", label: "Size", category: "style", description: "Width and height", priority: 90, options: sizeOptions },
    { name: "color", type: "color", label: "Color", category: "style", description: "Loader color", priority: 80, options: colorOptions },
    ...baseBoxProps,
  ],

  Progress: [
    { name: "value", type: "number", label: "Value", category: "content", description: "Value of the progress", defaultValue: 0, priority: 100 },
    { name: "color", type: "color", label: "Color", category: "style", description: "Progress color", priority: 90, options: colorOptions },
    { name: "size", type: "size", label: "Size", category: "style", description: "Track height", priority: 80, options: sizeOptions },
    { name: "radius", type: "size", label: "Radius", category: "style", description: "Border radius", priority: 70, options: sizeOptions },
    { name: "striped", type: "boolean", label: "Striped", category: "style", description: "Section has stripes", defaultValue: false, priority: 60 },
    { name: "animated", type: "boolean", label: "Animated", category: "behavior", description: "Stripes are animated", defaultValue: false, priority: 50 },
    ...baseBoxProps,
  ],

  RingProgress: [
    { name: "size", type: "number", label: "Size", category: "style", description: "Width and height in px", priority: 100 },
    { name: "thickness", type: "number", label: "Thickness", category: "style", description: "Ring thickness in px", priority: 95 },
    { name: "roundCaps", type: "boolean", label: "Round Caps", category: "style", description: "Ring ends are rounded", defaultValue: false, priority: 90 },
    { name: "rootColor", type: "color", label: "Root Color", category: "style", description: "Background ring color", priority: 85, options: colorOptions },
    ...baseBoxProps,
  ],

  Skeleton: [
    { name: "visible", type: "boolean", label: "Visible", category: "behavior", description: "Skeleton overlay is displayed", defaultValue: true, priority: 100 },
    { name: "height", type: "string", label: "Height", category: "layout", description: "Skeleton height", priority: 90 },
    { name: "width", type: "string", label: "Width", category: "layout", description: "Skeleton width", priority: 80 },
    { name: "circle", type: "boolean", label: "Circle", category: "style", description: "Width and border-radius equal to height", defaultValue: false, priority: 70 },
    { name: "radius", type: "size", label: "Radius", category: "style", description: "Border radius", priority: 60, options: sizeOptions },
    { name: "animate", type: "boolean", label: "Animate", category: "behavior", description: "Enables animation", defaultValue: true, priority: 50 },
    ...baseBoxProps,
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
    { name: "gradient", type: "gradient", label: "Gradient", category: "style", description: "Gradient configuration for gradient variant", priority: 69, showWhen: { prop: "variant", equals: "gradient" } },
    { name: "autoContrast", type: "boolean", label: "Auto Contrast", category: "style", description: "Adjusts text color based on background for filled variant", defaultValue: false, priority: 30 },
    ...baseBoxProps,
  ],

  Card: [
    { name: "shadow", type: "size", label: "Shadow", category: "style", description: "Key of theme.shadows", priority: 100, options: sizeOptions },
    { name: "radius", type: "size", label: "Radius", category: "style", description: "Border radius", priority: 95, options: sizeOptions },
    { name: "padding", type: "spacing", label: "Padding", category: "layout", description: "Card padding", priority: 90, options: spacingOptions },
    { name: "withBorder", type: "boolean", label: "With Border", category: "style", description: "Adds border", priority: 85, defaultValue: false },
    ...baseBoxProps,
  ],

  CardSection: [
    { name: "inheritPadding", type: "boolean", label: "Inherit Padding", category: "layout", description: "Inherit Card padding", priority: 100, defaultValue: false },
    { name: "withBorder", type: "boolean", label: "With Border", category: "style", description: "Adds border", priority: 90, defaultValue: false },
    ...baseBoxProps,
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
    ...baseBoxProps,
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
    { name: "gradient", type: "gradient", label: "Gradient", category: "style", description: "Gradient configuration for gradient variant", priority: 99, showWhen: { prop: "variant", equals: "gradient" } },
    { name: "color", type: "color", label: "Color", category: "style", description: "Icon color", priority: 95, options: colorOptions },
    { name: "size", type: "size", label: "Size", category: "style", description: "Icon container size", priority: 90, options: sizeOptions },
    { name: "radius", type: "size", label: "Radius", category: "style", description: "Border radius", priority: 85, options: sizeOptions },
    { name: "autoContrast", type: "boolean", label: "Auto Contrast", category: "style", description: "Adjusts text color based on background for filled variant", defaultValue: false, priority: 30 },
    ...baseBoxProps,
  ],

  // Misc Components
  Paper: [
    { name: "shadow", type: "size", label: "Shadow", category: "style", description: "Key of theme.shadows or any CSS box-shadow value", priority: 100, options: sizeOptions },
    { name: "radius", type: "size", label: "Radius", category: "style", description: "Border radius", priority: 90, options: sizeOptions },
    { name: "withBorder", type: "boolean", label: "With Border", category: "style", description: "Adds border to the root element", defaultValue: false, priority: 80 },
    ...baseBoxProps,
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
    ...baseBoxProps,
  ],

  Collapse: [
    { name: "in", type: "boolean", label: "In", category: "behavior", description: "Controls open/closed state", priority: 100, defaultValue: true },
    { name: "transitionDuration", type: "number", label: "Transition Duration", category: "behavior", description: "Animation duration (ms)", priority: 90 },
    { name: "transitionTimingFunction", type: "string", label: "Timing Function", category: "behavior", description: "CSS timing function", priority: 85 },
    { name: "animateOpacity", type: "boolean", label: "Animate Opacity", category: "behavior", description: "Also animate opacity", priority: 80, defaultValue: true },
    ...baseBoxProps,
  ],

  CloseButton: [
    { name: "size", type: "size", label: "Size", category: "style", description: "Button size", priority: 100, options: sizeOptions },
    { name: "radius", type: "size", label: "Radius", category: "style", description: "Border radius", priority: 95, options: sizeOptions },
    { name: "variant", type: "select", label: "Variant", category: "style", description: "Button style", priority: 90, options: buttonVariantOptions },
    { name: "disabled", type: "boolean", label: "Disabled", category: "behavior", description: "Disable button", priority: 85, defaultValue: false },
    ...baseBoxProps,
  ],

  CopyButton: [
    { name: "value", type: "string", label: "Value", category: "content", description: "Value to copy", priority: 100 },
    { name: "timeout", type: "number", label: "Timeout", category: "behavior", description: "Time before resetting copied state (ms)", priority: 90 },
    ...baseBoxProps,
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
    ...baseBoxProps,
  ],

  Pill: [
    { name: "children", type: "children", label: "Text", category: "content", description: "Pill content", priority: 100 },
    { name: "size", type: "size", label: "Size", category: "style", description: "Pill size", priority: 90, options: sizeOptions },
    { name: "radius", type: "size", label: "Radius", category: "style", description: "Border radius", priority: 85, options: sizeOptions },
    { name: "withRemoveButton", type: "boolean", label: "With Remove Button", category: "behavior", description: "Show remove button", priority: 80, defaultValue: false },
    { name: "disabled", type: "boolean", label: "Disabled", category: "behavior", description: "Disable pill", priority: 75, defaultValue: false },
    ...baseBoxProps,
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
    ...baseBoxProps,
  ],

  AccordionItem: [
    { name: "value", type: "string", label: "Value", category: "behavior", description: "Unique item identifier", priority: 100 },
  ],

  AccordionControl: [
    { name: "children", type: "children", label: "Text", category: "content", description: "Control content", priority: 100 },
    { name: "disabled", type: "boolean", label: "Disabled", category: "behavior", description: "Disable control", priority: 90, defaultValue: false },
    ...baseBoxProps,
  ],

  AccordionPanel: [
    ...baseBoxProps,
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
    ...baseBoxProps,
  ],

  TabsList: [
    { name: "grow", type: "boolean", label: "Grow", category: "layout", description: "Tabs take full width", priority: 100, defaultValue: false },
    { name: "justify", type: "select", label: "Justify", category: "layout", description: "Tabs alignment", priority: 90, options: justifyOptions },
    ...baseBoxProps,
  ],

  TabsTab: [
    { name: "children", type: "children", label: "Text", category: "content", description: "Tab label", priority: 100 },
    { name: "value", type: "string", label: "Value", category: "behavior", description: "Unique tab identifier", priority: 95 },
    { name: "color", type: "color", label: "Color", category: "style", description: "Tab color override", priority: 90, options: colorOptions },
    { name: "disabled", type: "boolean", label: "Disabled", category: "behavior", description: "Disable tab", priority: 85, defaultValue: false },
    ...baseBoxProps,
  ],

  TabsPanel: [
    { name: "value", type: "string", label: "Value", category: "behavior", description: "Corresponding tab value", priority: 100 },
    { name: "keepMounted", type: "boolean", label: "Keep Mounted", category: "behavior", description: "Keep panel mounted when not active", priority: 90, defaultValue: true },
    ...baseBoxProps,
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
    ...baseBoxProps,
  ],

  ListItem: [
    { name: "children", type: "children", label: "Text", category: "content", description: "List item content", priority: 100 },
    ...baseBoxProps,
  ],

  AspectRatio: [
    { name: "ratio", type: "number", label: "Ratio", category: "layout", description: "Width/height ratio", priority: 100, defaultValue: 1 },
    ...baseBoxProps,
  ],

  BackgroundImage: [
    { name: "src", type: "string", label: "Source", category: "content", description: "Image URL", priority: 100 },
    { name: "radius", type: "size", label: "Radius", category: "style", description: "Border radius", priority: 90, options: sizeOptions },
    ...baseBoxProps,
  ],

  Spoiler: [
    { name: "maxHeight", type: "number", label: "Max Height", category: "layout", description: "Max height when collapsed", priority: 100 },
    { name: "showLabel", type: "string", label: "Show Label", category: "content", description: "Label for expand button", priority: 95 },
    { name: "hideLabel", type: "string", label: "Hide Label", category: "content", description: "Label for collapse button", priority: 90 },
    { name: "transitionDuration", type: "number", label: "Transition Duration", category: "behavior", description: "Animation duration (ms)", priority: 85 },
    ...baseBoxProps,
  ],

  Breadcrumbs: [
    { name: "separator", type: "string", label: "Separator", category: "content", description: "Separator between items", priority: 100 },
    { name: "separatorMargin", type: "spacing", label: "Separator Margin", category: "layout", description: "Margin around separator", priority: 90, options: spacingOptions },
    ...baseBoxProps,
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
    ...baseBoxProps,
  ],

  Notification: [
    { name: "title", type: "string", label: "Title", category: "content", description: "Notification title", priority: 100 },
    { name: "children", type: "children", label: "Message", category: "content", description: "Notification message", priority: 95 },
    { name: "color", type: "color", label: "Color", category: "style", description: "Notification color", priority: 90, options: colorOptions },
    { name: "radius", type: "size", label: "Radius", category: "style", description: "Border radius", priority: 85, options: sizeOptions },
    { name: "loading", type: "boolean", label: "Loading", category: "behavior", description: "Show loading state", priority: 80, defaultValue: false },
    { name: "withCloseButton", type: "boolean", label: "With Close Button", category: "behavior", description: "Show close button", priority: 75, defaultValue: true },
    { name: "withBorder", type: "boolean", label: "With Border", category: "style", description: "Show border", priority: 70, defaultValue: false },
    ...baseBoxProps,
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
    ...baseBoxProps,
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
    ...baseBoxProps,
  ],

  StepperStep: [
    { name: "label", type: "string", label: "Label", category: "content", description: "Step title", priority: 100 },
    { name: "description", type: "string", label: "Description", category: "content", description: "Step description", priority: 95 },
    { name: "color", type: "color", label: "Color", category: "style", description: "Step color override", priority: 90, options: colorOptions },
    { name: "loading", type: "boolean", label: "Loading", category: "behavior", description: "Show loading state", priority: 85, defaultValue: false },
    { name: "allowStepClick", type: "boolean", label: "Allow Step Click", category: "behavior", description: "Allow clicking step", priority: 80, defaultValue: true },
    { name: "allowStepSelect", type: "boolean", label: "Allow Step Select", category: "behavior", description: "Allow selecting step", priority: 75, defaultValue: true },
    ...baseBoxProps,
  ],

  // Overlay components
  Modal: [
    { name: "title", type: "string", label: "Title", category: "content", description: "Modal title", priority: 100 },
    { name: "size", type: "size", label: "Size", category: "style", description: "Modal width", priority: 95, options: sizeOptions },
    { name: "radius", type: "size", label: "Radius", category: "style", description: "Border radius", priority: 90, options: sizeOptions },
    { name: "centered", type: "boolean", label: "Centered", category: "layout", description: "Center modal vertically", priority: 85, defaultValue: false },
    { name: "fullScreen", type: "boolean", label: "Full Screen", category: "layout", description: "Modal takes full screen", priority: 80, defaultValue: false },
    { name: "withCloseButton", type: "boolean", label: "With Close Button", category: "behavior", description: "Show close button", priority: 75, defaultValue: true },
    { name: "closeOnClickOutside", type: "boolean", label: "Close on Click Outside", category: "behavior", description: "Close when clicking outside", priority: 70, defaultValue: true },
    { name: "closeOnEscape", type: "boolean", label: "Close on Escape", category: "behavior", description: "Close on escape key", priority: 65, defaultValue: true },
    { name: "overlayProps", type: "string", label: "Overlay Props", category: "style", description: "Props for overlay", priority: 60 },
    ...baseBoxProps,
  ],

  Drawer: [
    { name: "title", type: "string", label: "Title", category: "content", description: "Drawer title", priority: 100 },
    { name: "position", type: "select", label: "Position", category: "layout", description: "Drawer position", priority: 95, options: [
      { value: "left", label: "Left" },
      { value: "right", label: "Right" },
      { value: "top", label: "Top" },
      { value: "bottom", label: "Bottom" },
    ]},
    { name: "size", type: "size", label: "Size", category: "style", description: "Drawer width/height", priority: 90, options: sizeOptions },
    { name: "radius", type: "size", label: "Radius", category: "style", description: "Border radius", priority: 85, options: sizeOptions },
    { name: "withCloseButton", type: "boolean", label: "With Close Button", category: "behavior", description: "Show close button", priority: 80, defaultValue: true },
    { name: "closeOnClickOutside", type: "boolean", label: "Close on Click Outside", category: "behavior", description: "Close when clicking outside", priority: 75, defaultValue: true },
    { name: "closeOnEscape", type: "boolean", label: "Close on Escape", category: "behavior", description: "Close on escape key", priority: 70, defaultValue: true },
    ...baseBoxProps,
  ],

  Popover: [
    { name: "position", type: "select", label: "Position", category: "layout", description: "Dropdown position", priority: 100, options: [
      { value: "top", label: "Top" },
      { value: "bottom", label: "Bottom" },
      { value: "left", label: "Left" },
      { value: "right", label: "Right" },
      { value: "top-start", label: "Top Start" },
      { value: "top-end", label: "Top End" },
      { value: "bottom-start", label: "Bottom Start" },
      { value: "bottom-end", label: "Bottom End" },
      { value: "left-start", label: "Left Start" },
      { value: "left-end", label: "Left End" },
      { value: "right-start", label: "Right Start" },
      { value: "right-end", label: "Right End" },
    ]},
    { name: "width", type: "string", label: "Width", category: "layout", description: "Dropdown width", priority: 95 },
    { name: "radius", type: "size", label: "Radius", category: "style", description: "Border radius", priority: 90, options: sizeOptions },
    { name: "shadow", type: "size", label: "Shadow", category: "style", description: "Box shadow", priority: 85, options: sizeOptions },
    { name: "withArrow", type: "boolean", label: "With Arrow", category: "style", description: "Show arrow", priority: 80, defaultValue: false },
    { name: "arrowSize", type: "number", label: "Arrow Size", category: "style", description: "Arrow size in px", priority: 75 },
    { name: "offset", type: "number", label: "Offset", category: "layout", description: "Distance from target", priority: 70 },
    { name: "closeOnClickOutside", type: "boolean", label: "Close on Click Outside", category: "behavior", description: "Close when clicking outside", priority: 65, defaultValue: true },
    { name: "closeOnEscape", type: "boolean", label: "Close on Escape", category: "behavior", description: "Close on escape key", priority: 60, defaultValue: true },
    { name: "trapFocus", type: "boolean", label: "Trap Focus", category: "behavior", description: "Trap focus inside", priority: 55, defaultValue: false },
    ...baseBoxProps,
  ],

  Tooltip: [
    { name: "label", type: "string", label: "Label", category: "content", description: "Tooltip content", priority: 100 },
    { name: "position", type: "select", label: "Position", category: "layout", description: "Tooltip position", priority: 95, options: [
      { value: "top", label: "Top" },
      { value: "bottom", label: "Bottom" },
      { value: "left", label: "Left" },
      { value: "right", label: "Right" },
      { value: "top-start", label: "Top Start" },
      { value: "top-end", label: "Top End" },
      { value: "bottom-start", label: "Bottom Start" },
      { value: "bottom-end", label: "Bottom End" },
      { value: "left-start", label: "Left Start" },
      { value: "left-end", label: "Left End" },
      { value: "right-start", label: "Right Start" },
      { value: "right-end", label: "Right End" },
    ]},
    { name: "color", type: "color", label: "Color", category: "style", description: "Tooltip color", priority: 90, options: colorOptions },
    { name: "radius", type: "size", label: "Radius", category: "style", description: "Border radius", priority: 85, options: sizeOptions },
    { name: "withArrow", type: "boolean", label: "With Arrow", category: "style", description: "Show arrow", priority: 80, defaultValue: false },
    { name: "arrowSize", type: "number", label: "Arrow Size", category: "style", description: "Arrow size in px", priority: 75 },
    { name: "offset", type: "number", label: "Offset", category: "layout", description: "Distance from target", priority: 70 },
    { name: "multiline", type: "boolean", label: "Multiline", category: "style", description: "Allow text wrap", priority: 65, defaultValue: false },
    { name: "openDelay", type: "number", label: "Open Delay", category: "behavior", description: "Delay before opening (ms)", priority: 60 },
    { name: "closeDelay", type: "number", label: "Close Delay", category: "behavior", description: "Delay before closing (ms)", priority: 55 },
    ...baseBoxProps,
  ],

  HoverCard: [
    { name: "position", type: "select", label: "Position", category: "layout", description: "Dropdown position", priority: 100, options: [
      { value: "top", label: "Top" },
      { value: "bottom", label: "Bottom" },
      { value: "left", label: "Left" },
      { value: "right", label: "Right" },
      { value: "top-start", label: "Top Start" },
      { value: "top-end", label: "Top End" },
      { value: "bottom-start", label: "Bottom Start" },
      { value: "bottom-end", label: "Bottom End" },
      { value: "left-start", label: "Left Start" },
      { value: "left-end", label: "Left End" },
      { value: "right-start", label: "Right Start" },
      { value: "right-end", label: "Right End" },
    ]},
    { name: "width", type: "string", label: "Width", category: "layout", description: "Dropdown width", priority: 95 },
    { name: "radius", type: "size", label: "Radius", category: "style", description: "Border radius", priority: 90, options: sizeOptions },
    { name: "shadow", type: "size", label: "Shadow", category: "style", description: "Box shadow", priority: 85, options: sizeOptions },
    { name: "withArrow", type: "boolean", label: "With Arrow", category: "style", description: "Show arrow", priority: 80, defaultValue: false },
    { name: "arrowSize", type: "number", label: "Arrow Size", category: "style", description: "Arrow size in px", priority: 75 },
    { name: "offset", type: "number", label: "Offset", category: "layout", description: "Distance from target", priority: 70 },
    { name: "openDelay", type: "number", label: "Open Delay", category: "behavior", description: "Delay before opening (ms)", priority: 65 },
    { name: "closeDelay", type: "number", label: "Close Delay", category: "behavior", description: "Delay before closing (ms)", priority: 60 },
    ...baseBoxProps,
  ],

  Menu: [
    { name: "position", type: "select", label: "Position", category: "layout", description: "Dropdown position", priority: 100, options: [
      { value: "top", label: "Top" },
      { value: "bottom", label: "Bottom" },
      { value: "left", label: "Left" },
      { value: "right", label: "Right" },
      { value: "top-start", label: "Top Start" },
      { value: "top-end", label: "Top End" },
      { value: "bottom-start", label: "Bottom Start" },
      { value: "bottom-end", label: "Bottom End" },
      { value: "left-start", label: "Left Start" },
      { value: "left-end", label: "Left End" },
      { value: "right-start", label: "Right Start" },
      { value: "right-end", label: "Right End" },
    ]},
    { name: "width", type: "string", label: "Width", category: "layout", description: "Dropdown width", priority: 95 },
    { name: "radius", type: "size", label: "Radius", category: "style", description: "Border radius", priority: 90, options: sizeOptions },
    { name: "shadow", type: "size", label: "Shadow", category: "style", description: "Box shadow", priority: 85, options: sizeOptions },
    { name: "withArrow", type: "boolean", label: "With Arrow", category: "style", description: "Show arrow", priority: 80, defaultValue: false },
    { name: "arrowSize", type: "number", label: "Arrow Size", category: "style", description: "Arrow size in px", priority: 75 },
    { name: "offset", type: "number", label: "Offset", category: "layout", description: "Distance from target", priority: 70 },
    { name: "trigger", type: "select", label: "Trigger", category: "behavior", description: "How menu is triggered", priority: 65, options: [
      { value: "click", label: "Click" },
      { value: "hover", label: "Hover" },
      { value: "click-hover", label: "Click + Hover" },
    ]},
    { name: "openDelay", type: "number", label: "Open Delay", category: "behavior", description: "Delay before opening (ms)", priority: 60 },
    { name: "closeDelay", type: "number", label: "Close Delay", category: "behavior", description: "Delay before closing (ms)", priority: 55 },
    { name: "closeOnItemClick", type: "boolean", label: "Close on Item Click", category: "behavior", description: "Close when item is clicked", priority: 50, defaultValue: true },
    { name: "closeOnClickOutside", type: "boolean", label: "Close on Click Outside", category: "behavior", description: "Close when clicking outside", priority: 45, defaultValue: true },
    { name: "closeOnEscape", type: "boolean", label: "Close on Escape", category: "behavior", description: "Close on escape key", priority: 40, defaultValue: true },
    ...baseBoxProps,
  ],

  // Overlay compound components
  PopoverTarget: [
    ...baseBoxProps,
  ],

  PopoverDropdown: [
    ...baseBoxProps,
  ],

  HoverCardTarget: [
    ...baseBoxProps,
  ],

  HoverCardDropdown: [
    ...baseBoxProps,
  ],

  MenuTarget: [
    ...baseBoxProps,
  ],

  MenuDropdown: [
    ...baseBoxProps,
  ],

  MenuItem: [
    { name: "children", type: "children", label: "Text", category: "content", description: "Menu item label", priority: 100 },
    { name: "color", type: "color", label: "Color", category: "style", description: "Item color", priority: 90, options: colorOptions },
    { name: "disabled", type: "boolean", label: "Disabled", category: "behavior", description: "Disable item", priority: 80, defaultValue: false },
    ...baseBoxProps,
  ],

  MenuLabel: [
    { name: "children", type: "children", label: "Text", category: "content", description: "Label text", priority: 100 },
    ...baseBoxProps,
  ],

  MenuDivider: [
    ...baseBoxProps,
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
    ...baseBoxProps,
  ],

  TimelineItem: [
    { name: "title", type: "string", label: "Title", category: "content", description: "Item title", priority: 100 },
    { name: "bullet", type: "string", label: "Bullet", category: "content", description: "Custom bullet content", priority: 90 },
    { name: "lineVariant", type: "select", label: "Line Variant", category: "style", description: "Line style", priority: 80, options: [
      { value: "solid", label: "Solid" },
      { value: "dashed", label: "Dashed" },
      { value: "dotted", label: "Dotted" },
    ]},
    ...baseBoxProps,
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
    ...baseBoxProps,
  ],

  TableThead: [
    ...baseBoxProps,
  ],

  TableTbody: [
    ...baseBoxProps,
  ],

  TableTr: [
    ...baseBoxProps,
  ],

  TableTh: [
    { name: "children", type: "children", label: "Text", category: "content", description: "Header cell content", priority: 100 },
    ...baseBoxProps,
  ],

  TableTd: [
    { name: "children", type: "children", label: "Text", category: "content", description: "Cell content", priority: 100 },
    ...baseBoxProps,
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
    ...baseBoxProps,
  ],

  RadioGroup: [
    { name: "label", type: "string", label: "Label", category: "content", description: "Group label", priority: 100 },
    { name: "description", type: "string", label: "Description", category: "content", description: "Group description", priority: 95 },
    { name: "error", type: "string", label: "Error", category: "content", description: "Error message", priority: 90 },
    { name: "size", type: "size", label: "Size", category: "style", description: "Radio size", priority: 85, options: sizeOptions },
    ...baseBoxProps,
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
 * Get component-specific props (high priority props that are specific to the component)
 */
export function getComponentSpecificProps(type: string): PropDefinition[] {
  const props = getComponentProps(type);
  // Props with priority >= 30 are considered component-specific
  return props.filter(p => (p.priority ?? 0) >= 30).sort((a, b) => (b.priority ?? 0) - (a.priority ?? 0));
}

/**
 * Get responsive/visibility props (hiddenFrom, visibleFrom, lightHidden, darkHidden)
 */
export function getResponsiveProps(type: string): PropDefinition[] {
  const props = getComponentProps(type);
  return props.filter(p => p.category === "responsive");
}

/**
 * Get style props (bg, c, typography, etc.)
 */
export function getStyleProps(type: string): PropDefinition[] {
  const props = getComponentProps(type);
  return props.filter(p => p.category === "style" && (p.priority ?? 0) < 30);
}

/**
 * Get layout props (margin, padding, sizing, position, etc.)
 */
export function getLayoutProps(type: string): PropDefinition[] {
  const props = getComponentProps(type);
  return props.filter(p => p.category === "layout" && (p.priority ?? 0) < 30);
}
