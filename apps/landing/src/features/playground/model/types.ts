/**
 * Playground Types
 * 
 * Types for the mini-editor playground in the landing page.
 */

/**
 * Simplified PageNode for the playground
 * Similar to the full editor's PageNode but standalone
 */
export interface PlaygroundNode {
  id: string;
  type: string;
  props?: Record<string, unknown>;
  children?: PlaygroundNode[];
}

/**
 * Component prop definition for the mini-inspector
 */
export interface PlaygroundPropDef {
  name: string;
  type: "string" | "number" | "boolean" | "select" | "color" | "size" | "spacing" | "children" | "icon" | "variant";
  label: string;
  options?: { value: string; label: string }[];
  defaultValue?: unknown;
}

/**
 * Available components for the playground sidebar
 */
export interface PlaygroundComponent {
  type: string;
  label: string;
  icon: string;
  defaultProps?: Record<string, unknown>;
  defaultChildren?: PlaygroundNode[];
  /** Component-specific props to show in inspector */
  props: PlaygroundPropDef[];
}
