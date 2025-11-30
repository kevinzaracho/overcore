// src/features/core/pages.utils.ts

import fuzzysort from "fuzzysort";
import { nanoid } from "nanoid";
import { componentUtils } from "./components.utils";
import { TypePage } from "./pages";

function clonePageWithNewIds(page: TypePage): TypePage {
  return {
    id: nanoid(),
    displayName: page.displayName,
    components: page.components.map(componentUtils.cloneComponentDeep),
    children: page.children.map(clonePageWithNewIds),
  };
}

function addPageToTree(
  tree: TypePage[],
  page: TypePage,
  parentId?: string
): TypePage[] {
  if (!parentId) {
    return [...tree, page];
  }

  return tree.map((node) => {
    if (node.id === parentId) {
      return {
        ...node,
        children: [...node.children, page],
      };
    }

    return {
      ...node,
      children: addPageToTree(node.children, page, parentId),
    };
  });
}

function renamePageInTree(
  tree: TypePage[],
  pageId: string,
  newName: string
): TypePage[] {
  return tree.map((node) => {
    if (node.id === pageId) {
      return { ...node, displayName: newName };
    }

    return {
      ...node,
      children: renamePageInTree(node.children, pageId, newName),
    };
  });
}

function deletePageFromTree(tree: TypePage[], pageId: string): TypePage[] {
  return tree
    .filter((node) => node.id !== pageId)
    .map((node) => ({
      ...node,
      children: deletePageFromTree(node.children, pageId),
    }));
}

function deletePagesFromTree(tree: TypePage[], pageIds: string[]): TypePage[] {
  return tree
    .filter((node) => !pageIds.includes(node.id))
    .map((node) => ({
      ...node,
      children: deletePagesFromTree(node.children, pageIds),
    }));
}

function findPage(tree: TypePage[], id: string): TypePage | null {
  for (const node of tree) {
    if (node.id === id) return structuredClone(node);
    const found = findPage(node.children, id);
    if (found) return found;
  }
  return null;
}

function getParentPage(tree: TypePage[], childId: string): TypePage | null {
  for (const node of tree) {
    if (node.children.some((child) => child.id === childId)) {
      return node;
    }
    const parent = getParentPage(node.children, childId);
    if (parent) return parent;
  }
  return null;
}

function movePage(
  tree: TypePage[],
  sourceId: string,
  targetParentId?: string
): TypePage[] {
  const node = findPage(tree, sourceId);
  if (!node) return tree;

  const withoutSource = deletePageFromTree(tree, sourceId);
  return addPageToTree(withoutSource, node, targetParentId);
}

function duplicatePage(
  tree: TypePage[],
  sourceId: string,
  targetParentId?: string
): TypePage[] {
  const node = findPage(tree, sourceId);
  if (!node) return tree;

  const cloned = clonePageWithNewIds(node);
  return addPageToTree(tree, cloned, targetParentId);
}

function assertUniquePageIds(tree: TypePage[]): void {
  const seen = new Set<string>();
  const check = (nodes: TypePage[]) => {
    for (const node of nodes) {
      if (seen.has(node.id)) {
        throw new Error(`ID duplicado en árbol de páginas: "${node.id}"`);
      }
      seen.add(node.id);
      check(node.children);
    }
  };
  check(tree);
}

function searchPage(
  tree: TypePage[],
  predicate: (node: TypePage) => boolean
): string | null {
  for (const node of tree) {
    if (predicate(node)) return node.id;
    const found = searchPage(node.children, predicate);
    if (found) return found;
  }
  return null;
}

function searchPagesByLabel(
  tree: TypePage[],
  query: string,
  threshold = 0.5
): TypePage[] {
  const flatPaths: { path: TypePage[]; label: string; id: string }[] = [];

  const collect = (nodes: TypePage[], path: TypePage[] = []) => {
    for (const node of nodes) {
      const currentPath = [...path, node];
      flatPaths.push({
        path: currentPath,
        label: currentPath.map((n) => n.displayName).join(" > "),
        id: node.id,
      });
      collect(node.children, currentPath);
    }
  };

  collect(tree);

  const results = fuzzysort.go(query, flatPaths, {
    key: "label",
    threshold,
  });

  const matchedPaths = results.map((r) => r.obj.path);
  const nodeMap = new Map<string, TypePage & { children?: TypePage[] }>();

  for (const path of matchedPaths) {
    for (let i = 0; i < path.length; i++) {
      const node = path[i];
      if (!nodeMap.has(node.id)) {
        nodeMap.set(node.id, {
          id: node.id,
          displayName: node.displayName,
          components: [],
          children: [],
        });
      }
      if (i < path.length - 1) {
        const current = nodeMap.get(node.id)!;
        const next = path[i + 1];
        if (!current.children!.some((n) => n.id === next.id)) {
          nodeMap.set(next.id, {
            id: next.id,
            displayName: next.displayName,
            components: [],
            children: [],
          });
          current.children!.push(nodeMap.get(next.id)!);
        }
      }
    }
  }

  const childIds = new Set<string>();
  for (const node of nodeMap.values()) {
    node.children?.forEach((child) => childIds.add(child.id));
  }

  return Array.from(nodeMap.values()).filter((node) => !childIds.has(node.id));
}

export const pageUtils = {
  addPageToTree,
  renamePageInTree,
  deletePageFromTree,
  deletePagesFromTree,
  movePage,
  duplicatePage,
  assertUniquePageIds,
  findPage,
  getParentPage,
  searchPage,
  searchPagesByLabel,
};
