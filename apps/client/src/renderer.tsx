import type { ElementType, ReactNode } from "react";
import { createElement, Fragment } from "react";
import type {
  ClickHandler,
  ElementNode,
  ElementProps,
  EventHandler,
  RendererOptions,
  SubmitHandler,
  FunctionCallSpec,
} from "./types";

/**
 * Main function to render a JSON node to React
 * @param node - JSON node or string to render
 * @param options - Configuration options (external components, functions)
 * @returns Rendered ReactNode
 */
export function renderJsonNode(
  node: ElementNode | string,
  options: RendererOptions = {}
): ReactNode {
  const { components = {}, functions = {} } = options;

  // If it's a string, render it directly
  if (typeof node === "string") {
    return node;
  }

  // If it doesn't have component, it's invalid
  if (!node.component) {
    return null;
  }

  // Render children recursively
  const childrenArray = node.children
    ? Array.isArray(node.children)
      ? node.children
      : [node.children]
    : [];

  const children = childrenArray.map(
    (child: ElementNode | string, idx: number) => {
      const rendered = renderJsonNode(child, options);
      // Compute a stable-ish key: prefer id if present, else component name + index, else index
      let key: string | number = idx;
      if (
        typeof child !== "string" &&
        child &&
        typeof (child as ElementNode).component === "string"
      ) {
        const c = child as ElementNode;
        const id =
          c.props && typeof c.props === "object"
            ? (c.props as ElementProps).id
            : undefined;
        key = id ?? `${c.component}-${idx}`;
      } else if (typeof child === "string") {
        key = `text-${idx}`;
      }
      // Wrap in a Fragment with a key to satisfy React's key requirement for lists
      return createElement(Fragment, { key }, rendered);
    }
  );

  // Process props to convert function name strings into real functions
  const processedProps: ElementProps = node.props ? { ...node.props } : {};

  // Helper to resolve function specs (string or {name|fn, args}) into executable handlers
  const resolveFunctionSpec = (
    spec: string | FunctionCallSpec,
    kind: "click" | "change" | "submit"
  ) => {
    if (typeof spec === "string") {
      const fn = functions[spec];
      if (!fn) {
        console.warn(
          `Function '${spec}' not found in:`,
          Object.keys(functions)
        );
        return () => {
          console.warn(`Function '${spec}' not found`);
        };
      }
      return fn;
    }
    const name = "name" in spec ? spec.name : spec.fn;
    const args = spec.args ?? [];
    const fn = functions[name];
    if (!fn) {
      console.warn(`Function '${name}' not found in:`, Object.keys(functions));
      return () => {
        console.warn(`Function '${name}' not found`);
      };
    }
    // Return a wrapper that passes event first (for change/submit), then provided args
    if (kind === "click") {
      return () => (fn as (...a: unknown[]) => unknown)(...args);
    }
    if (kind === "change") {
      return (e: unknown) => (fn as (...a: unknown[]) => unknown)(e, ...args);
    }
    // submit
    return (e: unknown) => (fn as (...a: unknown[]) => unknown)(e, ...args);
  };

  // If there is an onClick as string or function spec, convert it to a function
  if (
    processedProps.onClick &&
    (typeof processedProps.onClick === "string" ||
      typeof processedProps.onClick === "object")
  ) {
    const handler = resolveFunctionSpec(
      processedProps.onClick as string | FunctionCallSpec,
      "click"
    );
    processedProps.onClick = handler as ClickHandler;
  }

  // If there is an onChange as string or function spec, convert it to a function
  if (
    processedProps.onChange &&
    (typeof processedProps.onChange === "string" ||
      typeof processedProps.onChange === "object")
  ) {
    const handler = resolveFunctionSpec(
      processedProps.onChange as string | FunctionCallSpec,
      "change"
    );
    processedProps.onChange = handler as EventHandler;
  }

  // If there is an onSubmit as string or function spec, convert it to a function
  if (
    processedProps.onSubmit &&
    (typeof processedProps.onSubmit === "string" ||
      typeof processedProps.onSubmit === "object")
  ) {
    const handler = resolveFunctionSpec(
      processedProps.onSubmit as string | FunctionCallSpec,
      "submit"
    );
    processedProps.onSubmit = handler as SubmitHandler;
  }

  // Determine which component to use: custom or native HTML
  const customComponent = components[node.component];
  const componentToRender: ElementType = customComponent || node.component;

  // Si hay children, agregarlos a las props
  if (children.length > 0) {
    processedProps.children = children.length === 1 ? children[0] : children;
  }

  // Crear el elemento usando createElement con tipado seguro
  return createElement(componentToRender, processedProps);
}
