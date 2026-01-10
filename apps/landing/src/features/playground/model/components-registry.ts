/**
 * Playground Components Registry
 * 
 * Defines the available components for the mini-editor.
 * Limited set of key components with their editable props.
 */

import type { PlaygroundComponent, PlaygroundNode } from "./types";

// Common options
const sizeOptions = [
  { value: "xs", label: "XS" },
  { value: "sm", label: "SM" },
  { value: "md", label: "MD" },
  { value: "lg", label: "LG" },
  { value: "xl", label: "XL" },
];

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
];

const spacingOptions = [
  { value: "0", label: "0" },
  { value: "xs", label: "XS" },
  { value: "sm", label: "SM" },
  { value: "md", label: "MD" },
  { value: "lg", label: "LG" },
  { value: "xl", label: "XL" },
];

const buttonVariantOptions = [
  { value: "filled", label: "Filled" },
  { value: "light", label: "Light" },
  { value: "outline", label: "Outline" },
  { value: "subtle", label: "Subtle" },
  { value: "default", label: "Default" },
  { value: "transparent", label: "Transparent" },
  { value: "gradient", label: "Gradient" },
];

const badgeVariantOptions = [
  { value: "filled", label: "Filled" },
  { value: "light", label: "Light" },
  { value: "outline", label: "Outline" },
  { value: "dot", label: "Dot" },
  { value: "gradient", label: "Gradient" },
];

/**
 * Available components for the playground
 */
export const playgroundComponents: PlaygroundComponent[] = [
  // Layout
  {
    type: "Stack",
    label: "Stack",
    icon: "IconLayoutList",
    defaultProps: { gap: "md" },
    props: [
      { name: "gap", type: "spacing", label: "Gap", options: spacingOptions },
      { name: "align", type: "select", label: "Align", options: [
        { value: "stretch", label: "Stretch" },
        { value: "flex-start", label: "Start" },
        { value: "center", label: "Center" },
        { value: "flex-end", label: "End" },
      ]},
    ],
  },
  {
    type: "Group",
    label: "Group",
    icon: "IconLayoutColumns",
    defaultProps: { gap: "md" },
    props: [
      { name: "gap", type: "spacing", label: "Gap", options: spacingOptions },
      { name: "justify", type: "select", label: "Justify", options: [
        { value: "flex-start", label: "Start" },
        { value: "center", label: "Center" },
        { value: "flex-end", label: "End" },
        { value: "space-between", label: "Between" },
      ]},
      { name: "grow", type: "boolean", label: "Grow" },
    ],
  },
  {
    type: "Center",
    label: "Center",
    icon: "IconFocusCentered",
    defaultProps: {},
    props: [],
  },
  
  // Typography
  {
    type: "Title",
    label: "Title",
    icon: "IconH1",
    defaultProps: { children: "Title Text", order: 2 },
    props: [
      { name: "children", type: "children", label: "Text" },
      { name: "order", type: "select", label: "Order", options: [
        { value: "1", label: "H1" },
        { value: "2", label: "H2" },
        { value: "3", label: "H3" },
        { value: "4", label: "H4" },
        { value: "5", label: "H5" },
        { value: "6", label: "H6" },
      ]},
    ],
  },
  {
    type: "Text",
    label: "Text",
    icon: "IconTextSize",
    defaultProps: { children: "Text content" },
    props: [
      { name: "children", type: "children", label: "Text" },
      { name: "size", type: "size", label: "Size", options: sizeOptions },
      { name: "c", type: "color", label: "Color", options: colorOptions },
      { name: "fw", type: "select", label: "Weight", options: [
        { value: "400", label: "Normal" },
        { value: "500", label: "Medium" },
        { value: "600", label: "Semibold" },
        { value: "700", label: "Bold" },
      ]},
    ],
  },
  
  // Interactive
  {
    type: "Button",
    label: "Button",
    icon: "IconClick",
    defaultProps: { children: "Click me", variant: "filled" },
    props: [
      { name: "children", type: "children", label: "Text" },
      { name: "variant", type: "select", label: "Variant", options: buttonVariantOptions },
      { name: "color", type: "color", label: "Color", options: colorOptions },
      { name: "size", type: "size", label: "Size", options: sizeOptions },
      { name: "radius", type: "size", label: "Radius", options: sizeOptions },
      { name: "fullWidth", type: "boolean", label: "Full Width" },
      { name: "disabled", type: "boolean", label: "Disabled" },
    ],
  },
  {
    type: "TextInput",
    label: "Text Input",
    icon: "IconForms",
    defaultProps: { label: "Input label", placeholder: "Enter text..." },
    props: [
      { name: "label", type: "string", label: "Label" },
      { name: "placeholder", type: "string", label: "Placeholder" },
      { name: "description", type: "string", label: "Description" },
      { name: "error", type: "string", label: "Error" },
      { name: "size", type: "size", label: "Size", options: sizeOptions },
      { name: "radius", type: "size", label: "Radius", options: sizeOptions },
    ],
  },
  {
    type: "Switch",
    label: "Switch",
    icon: "IconToggleLeft",
    defaultProps: { label: "Toggle" },
    props: [
      { name: "label", type: "string", label: "Label" },
      { name: "description", type: "string", label: "Description" },
      { name: "size", type: "size", label: "Size", options: sizeOptions },
      { name: "color", type: "color", label: "Color", options: colorOptions },
    ],
  },
  
  // Display
  {
    type: "Badge",
    label: "Badge",
    icon: "IconBadge",
    defaultProps: { children: "Badge", variant: "filled" },
    props: [
      { name: "children", type: "children", label: "Text" },
      { name: "variant", type: "select", label: "Variant", options: badgeVariantOptions },
      { name: "color", type: "color", label: "Color", options: colorOptions },
      { name: "size", type: "size", label: "Size", options: sizeOptions },
      { name: "radius", type: "size", label: "Radius", options: sizeOptions },
    ],
  },
  {
    type: "Paper",
    label: "Paper",
    icon: "IconNote",
    defaultProps: { p: "md", shadow: "sm", radius: "md" },
    props: [
      { name: "p", type: "spacing", label: "Padding", options: spacingOptions },
      { name: "shadow", type: "size", label: "Shadow", options: sizeOptions },
      { name: "radius", type: "size", label: "Radius", options: sizeOptions },
      { name: "withBorder", type: "boolean", label: "Border" },
    ],
  },
  {
    type: "Divider",
    label: "Divider",
    icon: "IconSeparator",
    defaultProps: {},
    props: [
      { name: "label", type: "string", label: "Label" },
      { name: "labelPosition", type: "select", label: "Position", options: [
        { value: "left", label: "Left" },
        { value: "center", label: "Center" },
        { value: "right", label: "Right" },
      ]},
      { name: "size", type: "size", label: "Size", options: sizeOptions },
      { name: "color", type: "color", label: "Color", options: colorOptions },
    ],
  },
  {
    type: "Alert",
    label: "Alert",
    icon: "IconAlertCircle",
    defaultProps: { title: "Alert Title", children: "Alert message content", color: "blue" },
    props: [
      { name: "title", type: "string", label: "Title" },
      { name: "children", type: "children", label: "Message" },
      { name: "color", type: "color", label: "Color", options: colorOptions },
      { name: "variant", type: "select", label: "Variant", options: [
        { value: "filled", label: "Filled" },
        { value: "light", label: "Light" },
        { value: "outline", label: "Outline" },
      ]},
      { name: "radius", type: "size", label: "Radius", options: sizeOptions },
    ],
  },
  {
    type: "Avatar",
    label: "Avatar",
    icon: "IconUser",
    defaultProps: { radius: "xl" },
    props: [
      { name: "src", type: "string", label: "Image URL" },
      { name: "alt", type: "string", label: "Alt Text" },
      { name: "color", type: "color", label: "Color", options: colorOptions },
      { name: "size", type: "size", label: "Size", options: sizeOptions },
      { name: "radius", type: "size", label: "Radius", options: sizeOptions },
    ],
  },
  {
    type: "Progress",
    label: "Progress",
    icon: "IconProgressCheck",
    defaultProps: { value: 50 },
    props: [
      { name: "value", type: "number", label: "Value" },
      { name: "color", type: "color", label: "Color", options: colorOptions },
      { name: "size", type: "size", label: "Size", options: sizeOptions },
      { name: "radius", type: "size", label: "Radius", options: sizeOptions },
      { name: "striped", type: "boolean", label: "Striped" },
      { name: "animated", type: "boolean", label: "Animated" },
    ],
  },
  {
    type: "Slider",
    label: "Slider",
    icon: "IconAdjustmentsHorizontal",
    defaultProps: { defaultValue: 50 },
    props: [
      { name: "defaultValue", type: "number", label: "Default Value" },
      { name: "min", type: "number", label: "Min" },
      { name: "max", type: "number", label: "Max" },
      { name: "step", type: "number", label: "Step" },
      { name: "color", type: "color", label: "Color", options: colorOptions },
      { name: "size", type: "size", label: "Size", options: sizeOptions },
      { name: "radius", type: "size", label: "Radius", options: sizeOptions },
    ],
  },
];

/**
 * Get component definition by type
 */
export function getPlaygroundComponent(type: string): PlaygroundComponent | undefined {
  return playgroundComponents.find(c => c.type === type);
}

/**
 * Create a new node with defaults
 */
export function createPlaygroundNode(type: string): PlaygroundNode {
  const component = getPlaygroundComponent(type);
  return {
    id: crypto.randomUUID(),
    type,
    props: component?.defaultProps ? { ...component.defaultProps } : {},
    children: component?.defaultChildren ? [...component.defaultChildren] : undefined,
  };
}

/**
 * Default initial nodes for the playground
 */
export const defaultPlaygroundNodes: PlaygroundNode[] = [
  {
    id: crypto.randomUUID(),
    type: "Stack",
    props: { gap: "lg" },
    children: [
      {
        id: crypto.randomUUID(),
        type: "Group",
        props: { justify: "space-between" },
        children: [
          {
            id: crypto.randomUUID(),
            type: "Title",
            props: { children: "Welcome!", order: 2 },
          },
          {
            id: crypto.randomUUID(),
            type: "Badge",
            props: { children: "New", variant: "light" },
          },
        ],
      },
      {
        id: crypto.randomUUID(),
        type: "Text",
        props: { children: "Click any component to edit its properties.", c: "dimmed" },
      },
      {
        id: crypto.randomUUID(),
        type: "TextInput",
        props: { label: "Your Name", placeholder: "Enter your name..." },
      },
      {
        id: crypto.randomUUID(),
        type: "Group",
        props: {},
        children: [
          {
            id: crypto.randomUUID(),
            type: "Button",
            props: { children: "Submit", variant: "filled" },
          },
          {
            id: crypto.randomUUID(),
            type: "Button",
            props: { children: "Cancel", variant: "light" },
          },
        ],
      },
    ],
  },
];
