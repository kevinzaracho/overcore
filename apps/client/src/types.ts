import type {
  ChangeEvent,
  CSSProperties,
  ElementType,
  FormEvent,
  ReactNode,
} from "react";

// Event handlers types
export type EventHandler = (
  e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
) => void;

export type ClickHandler = () => void;

export type SubmitHandler = (e: FormEvent<HTMLFormElement>) => void;

// Spec to call a registered function with arguments from JSON
export type FunctionCallSpec =
  | { name: string; args?: unknown[] }
  | { fn: string; args?: unknown[] };

// Props interface for elements - Now much more dynamic and flexible
export interface ElementProps {
  // Styles and classes
  style?: CSSProperties;
  className?: string;
  id?: string;

  // Event handlers - can be strings (function references) or direct functions
  onClick?: string | FunctionCallSpec | ClickHandler;
  onChange?: string | FunctionCallSpec | EventHandler;
  onSubmit?: string | FunctionCallSpec | SubmitHandler;

  // Common HTML props
  value?: string | number;
  placeholder?: string;
  disabled?: boolean;
  href?: string;
  target?: string;
  type?: string;
  title?: string;
  alt?: string;
  src?: string;
  name?: string;
  required?: boolean;
  checked?: boolean;
  defaultValue?: string | number;
  defaultChecked?: boolean;

  // Form attributes
  method?: string;
  action?: string;
  encType?: string;
  autoComplete?: string;

  // Input attributes
  min?: string | number;
  max?: string | number;
  step?: string | number;
  pattern?: string;
  maxLength?: number;
  minLength?: number;
  readOnly?: boolean;

  // Accessibility
  role?: string;
  ariaLabel?: string;
  ariaDescribedBy?: string;
  tabIndex?: number;

  // Media attributes
  controls?: boolean;
  autoPlay?: boolean;
  loop?: boolean;
  muted?: boolean;
  poster?: string;

  // Table attributes
  colSpan?: number;
  rowSpan?: number;

  // Misc
  children?: ReactNode;

  // Index signature for any other native HTML or custom prop
  [key: string]:
    | string
    | number
    | boolean
    | CSSProperties
    | FunctionCallSpec
    | ClickHandler
    | EventHandler
    | SubmitHandler
    | ReactNode
    | undefined;
}

// Element node structure
export interface ElementNode {
  component: string;
  props?: ElementProps;
  children?: ElementNode | ElementNode[];
}

// Renderer options with properly typed components and functions
export interface RendererOptions {
  components?: Record<string, ElementType>;
  // Functions registry: functions can receive the event followed by any extra args from JSON
  functions?: Record<string, (...args: unknown[]) => unknown>;
}
