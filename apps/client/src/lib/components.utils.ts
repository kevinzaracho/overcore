// src/features/core/components.utils.ts

import { nanoid } from "nanoid";
import { TypeComponent } from "./components";

function cloneComponentDeep<T extends TypeComponent>(component: T): T {
  return {
    ...component,
    id: nanoid(),
    props: { ...component.props },
    children: Array.isArray(component.children)
      ? component.children.map(cloneComponentDeep)
      : component.children,
  };
}

function findComponentById(
  components: TypeComponent[],
  id: string
): TypeComponent | null {
  for (const comp of components) {
    if (comp.id === id) return comp;

    if (Array.isArray(comp.children)) {
      const found = findComponentById(comp.children, id);
      if (found) return found;
    }
  }
  return null;
}

function deleteComponentById(
  components: TypeComponent[],
  id: string
): TypeComponent[] {
  return components
    .filter((comp) => comp.id !== id)
    .map((comp) => {
      if (Array.isArray(comp.children)) {
        return {
          ...comp,
          children: deleteComponentById(comp.children, id),
        };
      }
      return comp;
    });
}

function updateComponentInList(
  components: TypeComponent[],
  updated: TypeComponent
): TypeComponent[] {
  return components.map((comp) => {
    if (comp.id === updated.id) return updated;

    if (Array.isArray(comp.children)) {
      return {
        ...comp,
        children: updateComponentInList(comp.children, updated),
      };
    }

    return comp;
  });
}

function mapComponents(
  components: TypeComponent[],
  fn: (c: TypeComponent) => TypeComponent
): TypeComponent[] {
  return components.map((comp) => {
    const newComp = fn(comp);
    if (Array.isArray(newComp.children)) {
      return {
        ...newComp,
        children: mapComponents(newComp.children, fn),
      };
    }
    return newComp;
  });
}

function assertUniqueComponentIds(components: TypeComponent[]): void {
  const seen = new Set<string>();

  const walk = (comps: TypeComponent[]) => {
    for (const c of comps) {
      if (seen.has(c.id)) {
        throw new Error(`ID duplicado en componentes: "${c.id}"`);
      }
      seen.add(c.id);
      if (Array.isArray(c.children)) walk(c.children);
    }
  };

  walk(components);
}

export const componentUtils = {
  cloneComponentDeep,
  findComponentById,
  deleteComponentById,
  updateComponentInList,
  mapComponents,
  assertUniqueComponentIds,
};
