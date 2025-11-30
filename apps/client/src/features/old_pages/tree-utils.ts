import { TreeNodeData } from "@mantine/core";
import fuzzysort from "fuzzysort";
import { nanoid } from "nanoid";

/**
 * Agrega un nuevo nodo al árbol de forma inmutable.
 * Si no se especifica `parentValue`, el nodo se agrega en la raíz.
 */
function addNodeToTree(
  tree: TreeNodeData[],
  node: TreeNodeData,
  parentValue?: string
): TreeNodeData[] {
  if (!parentValue) {
    return [...tree, cloneNode(node)];
  }

  return tree.map((item) => {
    if (item.value === parentValue) {
      return {
        ...item,
        children: [...(item.children ?? []), cloneNode(node)],
      };
    }

    if (item.children) {
      return {
        ...item,
        children: addNodeToTree(item.children, node, parentValue),
      };
    }

    return item;
  });
}

/**
 * Renombra el label de un nodo dado su `value`.
 * No modifica el árbol original.
 */
function renameNodeInTree(
  tree: TreeNodeData[],
  nodeValue: string,
  newLabel: string
): TreeNodeData[] {
  return tree.map((item) => {
    if (item.value === nodeValue) {
      return {
        ...item,
        label: newLabel,
      };
    }

    if (item.children) {
      return {
        ...item,
        children: renameNodeInTree(item.children, nodeValue, newLabel),
      };
    }

    return item;
  });
}

/**
 * Elimina un nodo (y todos sus hijos) dado su `value`.
 * Devuelve una nueva copia del árbol sin el nodo eliminado.
 */
function deleteNodeFromTree(
  tree: TreeNodeData[],
  nodeValue: string
): TreeNodeData[] {
  return tree
    .filter((item) => item.value !== nodeValue)
    .map((item) => {
      if (item.children) {
        const updatedChildren = deleteNodeFromTree(item.children, nodeValue);
        return {
          ...item,
          children: updatedChildren.length > 0 ? updatedChildren : undefined,
        };
      }
      return item;
    });
}

function deleteNodesFromTree(
  tree: TreeNodeData[],
  nodeValues: string[]
): TreeNodeData[] {
  return tree
    .filter((item) => !nodeValues.includes(item.value))
    .map((item) => {
      if (item.children) {
        const updatedChildren = deleteNodesFromTree(item.children, nodeValues);
        return {
          ...item,
          children: updatedChildren.length > 0 ? updatedChildren : undefined,
        };
      }
      return item;
    });
}

/**
 * Mueve un nodo dentro del árbol a otro nodo padre.
 * Internamente lo elimina y lo vuelve a insertar en el nuevo lugar.
 * Previene mover un nodo dentro de sí mismo o de sus descendientes.
 */
function moveNode(
  tree: TreeNodeData[],
  sourceValue: string,
  targetParentValue?: string
): TreeNodeData[] {
  const node = findNode(tree, sourceValue);
  if (!node) return tree;

  // Prevenir mover un nodo dentro de sí mismo
  if (sourceValue === targetParentValue) {
    return tree;
  }

  // Prevenir mover un nodo dentro de sus propios descendientes
  if (targetParentValue && isDescendantOf(tree, targetParentValue, sourceValue)) {
    return tree;
  }

  const treeWithoutSource = deleteNodeFromTree(tree, sourceValue);
  return addNodeToTree(treeWithoutSource, node, targetParentValue);
}

/**
 * Duplica un nodo y todos sus hijos, generando nuevos `value` únicos vía `nanoid()`.
 * El nodo duplicado se agrega bajo el padre indicado, o en raíz si no se indica.
 */
function duplicateNode(
  tree: TreeNodeData[],
  sourceValue: string,
  targetParentValue?: string
): TreeNodeData[] {
  const node = findNode(tree, sourceValue);
  if (!node) return tree;

  const cloned = cloneNodeWithNewIds(node);
  return addNodeToTree(tree, cloned, targetParentValue);
}

/**
 * Busca el primer nodo que cumpla el predicado (callback).
 * Devuelve su `value` o `null` si no se encuentra ninguno.
 */
function searchNode(
  tree: TreeNodeData[],
  predicate: (node: TreeNodeData) => boolean
): string | null {
  for (const node of tree) {
    if (predicate(node)) return node.value;

    if (node.children) {
      const result = searchNode(node.children, predicate);
      if (result) return result;
    }
  }
  return null;
}

/**
 * Valida que todos los nodos del árbol tengan `value` únicos.
 * Tira un error si se encuentra un valor duplicado.
 */
function assertUniqueValues(tree: TreeNodeData[]): void {
  const seen = new Set<string>();
  const check = (nodes: TreeNodeData[]) => {
    for (const node of nodes) {
      if (seen.has(node.value)) {
        throw new Error(`Valor duplicado en árbol: "${node.value}"`);
      }
      seen.add(node.value);
      if (node.children) check(node.children);
    }
  };
  check(tree);
}

/**
 * Busca un nodo por su `value` y devuelve una copia inmutable.
 * Si no se encuentra, devuelve `null`.
 */
function findNode(
  tree: TreeNodeData[],
  nodeValue: string
): TreeNodeData | null {
  for (const node of tree) {
    if (node.value === nodeValue) return cloneNode(node);

    if (node.children) {
      const result = findNode(node.children, nodeValue);
      if (result) return result;
    }
  }
  return null;
}

/**
 * Clona un nodo (y sus hijos) manteniendo sus `value`.
 * ⚠️ Úsese solo cuando se desea conservar los valores.
 */
function cloneNode(node: TreeNodeData): TreeNodeData {
  return {
    value: node.value,
    label: node.label,
    children: node.children ? node.children.map(cloneNode) : undefined,
  };
}

/**
 * Clona un nodo (y sus hijos) generando nuevos `value` únicos con `nanoid()`.
 * Ideal para operaciones como duplicación.
 */
function cloneNodeWithNewIds(node: TreeNodeData): TreeNodeData {
  return {
    value: nanoid(),
    label: node.label,
    children: node.children?.map(cloneNodeWithNewIds),
  };
}

/**
 * Busca el nodo padre de un nodo dado su `value`.
 * Devuelve el nodo padre o `null` si está en raíz o no se encuentra.
 */
function getParentNode(
  tree: TreeNodeData[],
  childValue: string
): TreeNodeData | null {
  for (const node of tree) {
    if (node.children?.some((child) => child.value === childValue)) {
      return node;
    }

    if (node.children) {
      const result = getParentNode(node.children, childValue);
      if (result) return result;
    }
  }
  return null;
}

/**
 * Verifica si un nodo es descendiente de otro nodo.
 * Útil para prevenir mover un nodo dentro de sí mismo o de sus descendientes.
 */
function isDescendantOf(
  tree: TreeNodeData[],
  childValue: string,
  ancestorValue: string
): boolean {
  const ancestor = findNode(tree, ancestorValue);
  if (!ancestor) return false;

  const checkDescendants = (nodes: TreeNodeData[]): boolean => {
    for (const node of nodes) {
      if (node.value === childValue) return true;
      if (node.children && checkDescendants(node.children)) return true;
    }
    return false;
  };

  return ancestor.children ? checkDescendants(ancestor.children) : false;
}

/**
 * Busca nodos cuyo label individual sea similar al query usando fuzzy search.
 * A diferencia de `searchByLabel`, esta función busca SOLO en el label del nodo,
 * no en el path completo. Útil para validar nombres duplicados al crear archivos.
 * 
 * @param tree - El árbol donde buscar
 * @param query - El texto a buscar
 * @param threshold - Umbral de similaridad para fuzzy search (0-1). Usa -1 para match exacto.
 * @returns Array plano de nodos que matchean (sin estructura jerárquica)
 */
function searchByLabelSimple(
  tree: TreeNodeData[],
  query: string,
  threshold = 0.5
): TreeNodeData[] {
  if (!query.trim()) return [];

  const allNodes: TreeNodeData[] = [];
  
  // Recolecta todos los nodos del árbol (flat)
  const collect = (nodes: TreeNodeData[]) => {
    for (const node of nodes) {
      allNodes.push(node);
      if (node.children) {
        collect(node.children);
      }
    }
  };

  collect(tree);

  // Si threshold es -1, hacer match exacto (case insensitive)
  if (threshold === -1) {
    return allNodes.filter(
      (node) => String(node.label).toLowerCase() === query.toLowerCase()
    );
  }

  // Fuzzy search solo en el label individual
  const results = fuzzysort.go(query, allNodes, {
    key: "label",
    threshold,
  });

  return results.map((r) => r.obj);
}

/**
 * Busca nodos por label usando fuzzy search.
 * Devuelve un subárbol estructurado (`TreeNodeData[]`) con los caminos completos
 * desde la raíz hasta cada nodo que matchea parcialmente.
 * El label es interpretado como "parent > child > match" para el fuzzy.
 */
function searchByLabel(
  tree: TreeNodeData[],
  query: string,
  threshold = 0.5,
  includeDescendants = false
): TreeNodeData[] {
  const flatPaths: {
    path: TreeNodeData[];
    label: string;
    value: string;
  }[] = [];
  // Guard clause: si no hay query devolvemos el árbol completo (clonado para inmutabilidad)
  if (!query.trim()) return tree.map(cloneNode);

  // Recolecta rutas completas y labels para el fuzzy
  const originalByValue = new Map<string, TreeNodeData>();
  const collect = (nodes: TreeNodeData[], path: TreeNodeData[] = []) => {
    for (const node of nodes) {
      const currentPath = [...path, node];
      flatPaths.push({
        path: currentPath,
        label: currentPath.map((n) => String(n.label)).join(" > "),
        value: node.value,
      });
      // Guardamos referencia al nodo original para posible expansión de descendientes.
      originalByValue.set(node.value, node);

      if (node.children) {
        collect(node.children, currentPath);
      }
    }
  };

  collect(tree);

  // Ejecuta fuzzy search
  const results = fuzzysort.go(query, flatPaths, {
    key: "label",
    threshold,
  });

  const matchedPaths = results.map((r) => r.obj.path);
  const matchedTerminalValues = new Set<string>(
    matchedPaths.map((p) => p[p.length - 1]?.value).filter(Boolean)
  );

  // Mapa de nodos únicos por ID para evitar duplicados
  const nodeMap = new Map<
    string,
    TreeNodeData & { children?: TreeNodeData[] }
  >();

  // Construye cada path de forma jerárquica
  for (const path of matchedPaths) {
    for (let i = 0; i < path.length; i++) {
      const node = path[i];
      const existing = nodeMap.get(node.value);

      if (!existing) {
        nodeMap.set(node.value, {
          value: node.value,
          label: node.label,
          children: undefined,
        });
      }

      const current = nodeMap.get(node.value)!;

      if (i < path.length - 1) {
        const next = path[i + 1];
        if (!current.children) current.children = [];

        const alreadyHas = current.children.some((c) => c.value === next.value);
        if (!alreadyHas) {
          // Lo vamos a agregar más adelante si hace falta
          const childNode = nodeMap.get(next.value) ?? {
            value: next.value,
            label: next.label,
            children: undefined,
          };
          nodeMap.set(next.value, childNode);
          current.children.push(childNode);
        }
      }
    }
  }

  // Detecta raíces: nodos que no son hijos de nadie
  const childIds = new Set<string>();
  for (const node of nodeMap.values()) {
    node.children?.forEach((child) => childIds.add(child.value));
  }

  const roots = Array.from(nodeMap.values()).filter(
    (node) => !childIds.has(node.value)
  );

  // Si se solicita, expandimos los nodos terminales que hicieron match con todos sus descendientes reales.
  if (includeDescendants) {
    const augment = (nodes: TreeNodeData[]) => {
      for (const n of nodes) {
        if (matchedTerminalValues.has(n.value)) {
          const orig = originalByValue.get(n.value);
            if (orig?.children) {
              // Reemplazamos/inyectamos todos los descendientes originales (clonados para inmutabilidad)
              n.children = orig.children.map(cloneNode);
            }
        }
        if (n.children) augment(n.children);
      }
    };
    augment(roots);
  }

  return roots;
}

export const treeUtils = {
  addNodeToTree,
  renameNodeInTree,
  deleteNodeFromTree,
  deleteNodesFromTree,
  moveNode,
  duplicateNode,
  searchNode,
  assertUniqueValues,
  findNode,
  getParentNode,
  isDescendantOf,
  searchByLabel,
  searchByLabelSimple,
};
