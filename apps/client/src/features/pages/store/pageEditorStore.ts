import { create } from "zustand";
import { immer } from "zustand/middleware/immer";
import type { PageNode, PageSettings } from "@shared/schemas";
import { createDefaultPageNodes } from "@shared/schemas";

/**
 * Canvas Settings (local editor state derived from PageSettings)
 */
export interface CanvasSettings {
  backgroundColor: string;
}

const DEFAULT_CANVAS_SETTINGS: CanvasSettings = {
  backgroundColor: "var(--mantine-color-body)",
};

/**
 * Page Editor State
 */
export interface PageEditorState {
  // Current page being edited
  currentPageId: string | null;
  currentPageName: string;
  
  // The nodes array (list of root-level nodes)
  nodesJson: PageNode[];
  
  // Editor state
  selectedNodeId: string | null;   // Currently being edited in inspector
  outlinedNodeId: string | null;   // Currently showing outline on canvas
  
  // Canvas settings (local editor state)
  canvasSettings: CanvasSettings;
  
  // Dirty state
  isDirty: boolean;
  
  // Dirty state for settings (separate from nodes)
  isSettingsDirty: boolean;
  
  // Saving state
  isSaving: boolean;
  saveError: boolean;  // True if last save failed
}

/**
 * Page Editor Actions
 */
export interface PageEditorActions {
  // Page management
  setCurrentPage: (pageId: string | null, name: string, nodes: PageNode[], settings?: PageSettings | null) => void;
  clearCurrentPage: () => void;
  
  // Node tree modifications
  setNodesJson: (nodes: PageNode[]) => void;
  updateNode: (nodeId: string, updates: Partial<PageNode>) => void;
  updateNodeProps: (nodeId: string, props: Record<string, unknown>) => void;
  updateNodeMeta: (nodeId: string, meta: Record<string, unknown>) => void;
  addNode: (parentId: string | null, node: PageNode, index?: number) => void;
  removeNode: (nodeId: string) => void;
  moveNode: (nodeId: string, newParentId: string | null, index?: number) => void;
  duplicateNode: (nodeId: string) => string | null; // Returns the new node ID
  toggleNodeVisibility: (nodeId: string) => void;
  
  // Selection
  selectNode: (nodeId: string | null) => void;
  setOutlinedNode: (nodeId: string | null) => void;
  
  // State management
  setDirty: (isDirty: boolean) => void;
  setSaving: (isSaving: boolean) => void;
  setSaveError: (saveError: boolean) => void;
  
  // Canvas settings
  updateCanvasSettings: (settings: Partial<CanvasSettings>) => void;
  
  // Get settings in PageSettings format for saving
  getPageSettings: () => PageSettings;
  
  // Helpers
  getNodeById: (nodeId: string) => PageNode | null;
  getParentNode: (nodeId: string) => PageNode | null;
  getNodeIndex: (nodeId: string) => number;
  getNodeSiblings: (nodeId: string) => PageNode[];
}

/**
 * Slot prop names that can contain PageNode values
 */
const SLOT_PROPS = ["leftSection", "rightSection", "icon", "children"] as const;

/**
 * Check if a value is a PageNode (has id and type)
 */
function isPageNode(value: unknown): value is PageNode {
  return (
    typeof value === "object" &&
    value !== null &&
    "id" in value &&
    "type" in value &&
    typeof (value as PageNode).id === "string" &&
    typeof (value as PageNode).type === "string"
  );
}

/**
 * Find a node by ID in a nodes array (also searches in slot props)
 */
function findNodeById(nodes: PageNode[], nodeId: string): PageNode | null {
  for (const node of nodes) {
    if (node.id === nodeId) return node;
    
    // Search in slot props
    if (node.props) {
      for (const propName of SLOT_PROPS) {
        const propValue = node.props[propName];
        if (isPageNode(propValue) && propValue.id === nodeId) {
          return propValue;
        }
      }
    }
    
    // Search in children
    if (node.children) {
      const found = findNodeById(node.children, nodeId);
      if (found) return found;
    }
  }
  return null;
}

/**
 * Find parent node of a node by ID (returns null for root-level nodes)
 * Also searches in slot props (returns the node containing the slot)
 */
function findParentNode(nodes: PageNode[], nodeId: string): PageNode | null {
  for (const node of nodes) {
    // Check if the node is in a slot prop
    if (node.props) {
      for (const propName of SLOT_PROPS) {
        const propValue = node.props[propName];
        if (isPageNode(propValue) && propValue.id === nodeId) {
          return node; // The parent is the node containing the slot
        }
      }
    }
    
    // Check in children
    if (node.children) {
      for (const child of node.children) {
        if (child.id === nodeId) return node;
      }
      const found = findParentNode(node.children, nodeId);
      if (found) return found;
    }
  }
  return null;
}

/**
 * Update a node in the nodes array (mutating)
 * Also searches and updates nodes in slot props
 */
function updateNodeInTree(
  nodes: PageNode[],
  nodeId: string,
  updates: Partial<PageNode>
): boolean {
  for (const node of nodes) {
    if (node.id === nodeId) {
      Object.assign(node, updates);
      return true;
    }
    
    // Check in slot props
    if (node.props) {
      for (const propName of SLOT_PROPS) {
        const propValue = node.props[propName];
        if (isPageNode(propValue) && propValue.id === nodeId) {
          Object.assign(propValue, updates);
          return true;
        }
      }
    }
    
    // Check in children
    if (node.children) {
      if (updateNodeInTree(node.children, nodeId, updates)) return true;
    }
  }
  return false;
}

/**
 * Remove a node from the nodes array (mutating)
 * Returns true if node was found and removed
 */
function removeNodeFromTree(nodes: PageNode[], nodeId: string): boolean {
  // Check root level
  const rootIndex = nodes.findIndex((node) => node.id === nodeId);
  if (rootIndex !== -1) {
    nodes.splice(rootIndex, 1);
    return true;
  }
  
  // Check nested children
  for (const node of nodes) {
    if (node.children) {
      const index = node.children.findIndex((child) => child.id === nodeId);
      if (index !== -1) {
        node.children.splice(index, 1);
        return true;
      }
      if (removeNodeFromTree(node.children, nodeId)) return true;
    }
  }
  
  return false;
}

/**
 * Add a node to a parent or root level (mutating)
 * If parentId is null, adds to root level
 */
function addNodeToParent(
  nodes: PageNode[],
  parentId: string | null,
  node: PageNode,
  index?: number
): boolean {
  // Add to root level
  if (parentId === null) {
    if (index !== undefined && index >= 0 && index <= nodes.length) {
      nodes.splice(index, 0, node);
    } else {
      nodes.push(node);
    }
    return true;
  }
  
  // Find parent and add as child
  for (const parent of nodes) {
    if (parent.id === parentId) {
      if (!parent.children) parent.children = [];
      if (index !== undefined && index >= 0 && index <= parent.children.length) {
        parent.children.splice(index, 0, node);
      } else {
        parent.children.push(node);
      }
      return true;
    }
    if (parent.children) {
      if (addNodeToParent(parent.children, parentId, node, index)) return true;
    }
  }
  
  return false;
}

/**
 * Get the index of a node within its siblings (or root level)
 */
function getNodeIndex(nodes: PageNode[], nodeId: string): number {
  // Check root level
  const rootIndex = nodes.findIndex((node) => node.id === nodeId);
  if (rootIndex !== -1) return rootIndex;
  
  // Check nested children
  for (const node of nodes) {
    if (node.children) {
      const childIndex = node.children.findIndex((child) => child.id === nodeId);
      if (childIndex !== -1) return childIndex;
      const nestedIndex = getNodeIndex(node.children, nodeId);
      if (nestedIndex !== -1) return nestedIndex;
    }
  }
  
  return -1;
}

/**
 * Get all siblings of a node (including the node itself)
 */
function getNodeSiblings(nodes: PageNode[], nodeId: string): PageNode[] {
  // Check root level
  const isRoot = nodes.some((node) => node.id === nodeId);
  if (isRoot) return nodes;
  
  // Check nested children
  for (const node of nodes) {
    if (node.children) {
      const isChild = node.children.some((child) => child.id === nodeId);
      if (isChild) return node.children;
      const nestedSiblings = getNodeSiblings(node.children, nodeId);
      if (nestedSiblings.length > 0) return nestedSiblings;
    }
  }
  
  return [];
}

/**
 * Deep clone a node with new IDs
 */
function cloneNodeWithNewIds(node: PageNode): PageNode {
  const newNode: PageNode = {
    ...node,
    id: crypto.randomUUID(),
    children: node.children?.map(child => cloneNodeWithNewIds(child)),
  };
  return newNode;;
}

/**
 * Page Editor Store
 */
export const usePageEditorStore = create<PageEditorState & PageEditorActions>()(
  immer((set, get) => ({
    // Initial state
    currentPageId: null,
    currentPageName: "",
    nodesJson: [],
    selectedNodeId: null,
    outlinedNodeId: null,
    canvasSettings: { ...DEFAULT_CANVAS_SETTINGS },
    isDirty: false,
    isSettingsDirty: false,
    isSaving: false,
    saveError: false,
    
    // Page management
    setCurrentPage: (pageId, name, nodes, settings) => {
      set((state) => {
        // Check if this is a refetch of the same page (preserve selection)
        const isSamePage = state.currentPageId === pageId;
        
        state.currentPageId = pageId;
        state.currentPageName = name;
        state.nodesJson = nodes ?? createDefaultPageNodes();
        
        // Only reset selection when switching to a different page
        if (!isSamePage) {
          state.selectedNodeId = null;
          state.outlinedNodeId = null;
        }
        
        state.isDirty = false;
        state.isSettingsDirty = false;
        state.saveError = false;
        // Load canvas settings from page settings
        state.canvasSettings = {
          backgroundColor: settings?.canvas?.backgroundColor ?? DEFAULT_CANVAS_SETTINGS.backgroundColor,
        };
      });
    },
    
    clearCurrentPage: () => {
      set((state) => {
        state.currentPageId = null;
        state.currentPageName = "";
        state.nodesJson = [];
        state.selectedNodeId = null;
        state.outlinedNodeId = null;
        state.isDirty = false;
        state.isSettingsDirty = false;
        state.saveError = false;
        state.canvasSettings = { ...DEFAULT_CANVAS_SETTINGS };
      });
    },
    
    // Node tree modifications
    setNodesJson: (nodes) => {
      set((state) => {
        state.nodesJson = nodes;
        state.isDirty = true;
      });
    },
    
    updateNode: (nodeId, updates) => {
      set((state) => {
        updateNodeInTree(state.nodesJson, nodeId, updates);
        state.isDirty = true;
      });
    },
    
    updateNodeProps: (nodeId, props) => {
      set((state) => {
        const node = findNodeById(state.nodesJson, nodeId);
        if (node) {
          node.props = { ...node.props, ...props };
          state.isDirty = true;
        }
      });
    },
    
    updateNodeMeta: (nodeId, meta) => {
      set((state) => {
        const node = findNodeById(state.nodesJson, nodeId);
        if (node) {
          node.meta = { ...node.meta, ...meta };
          state.isDirty = true;
        }
      });
    },
    
    addNode: (parentId, node, index) => {
      set((state) => {
        addNodeToParent(state.nodesJson, parentId, node, index);
        state.isDirty = true;
      });
    },
    
    removeNode: (nodeId) => {
      set((state) => {
        removeNodeFromTree(state.nodesJson, nodeId);
        
        // Clear selection if removed node was selected
        if (state.selectedNodeId === nodeId) {
          state.selectedNodeId = null;
        }
        // Clear outline if removed node was outlined
        if (state.outlinedNodeId === nodeId) {
          state.outlinedNodeId = null;
        }
        
        state.isDirty = true;
      });
    },
    
    moveNode: (nodeId, newParentId, index) => {
      set((state) => {
        // Find the node to move
        const node = findNodeById(state.nodesJson, nodeId);
        if (!node) return;
        
        // Clone the node
        const nodeCopy = JSON.parse(JSON.stringify(node)) as PageNode;
        
        // Remove from current position
        removeNodeFromTree(state.nodesJson, nodeId);
        
        // Add to new position
        addNodeToParent(state.nodesJson, newParentId, nodeCopy, index);
        
        state.isDirty = true;
      });
    },
    
    duplicateNode: (nodeId) => {
      let newNodeId: string | null = null;
      set((state) => {
        // Find the node to duplicate
        const node = findNodeById(state.nodesJson, nodeId);
        if (!node) return;
        
        // Find parent and index
        const parent = findParentNode(state.nodesJson, nodeId);
        const parentId = parent?.id ?? null;
        const siblings = parent?.children ?? state.nodesJson;
        const currentIndex = siblings.findIndex((n) => n.id === nodeId);
        
        // Clone node with new IDs
        const newNode = cloneNodeWithNewIds(node);
        newNodeId = newNode.id;
        
        // Add label to indicate it's a copy
        if (node.meta?.label) {
          newNode.meta = { ...newNode.meta, label: `${node.meta.label} (copy)` };
        }
        
        // Insert after current node
        addNodeToParent(state.nodesJson, parentId, newNode, currentIndex + 1);
        
        state.isDirty = true;
      });
      return newNodeId;
    },
    
    toggleNodeVisibility: (nodeId) => {
      set((state) => {
        const node = findNodeById(state.nodesJson, nodeId);
        if (!node) return;
        
        // Toggle the _hidden meta property
        node.meta = {
          ...node.meta,
          _hidden: !node.meta?._hidden,
        };
        
        state.isDirty = true;
      });
    },
    
    // Selection
    selectNode: (nodeId) => {
      set((state) => {
        state.selectedNodeId = nodeId;
      });
    },
    
    setOutlinedNode: (nodeId) => {
      set((state) => {
        state.outlinedNodeId = nodeId;
      });
    },
    
    // State management
    setDirty: (isDirty) => {
      set((state) => {
        state.isDirty = isDirty;
      });
    },
    
    setSaving: (isSaving) => {
      set((state) => {
        state.isSaving = isSaving;
      });
    },
    
    setSaveError: (saveError) => {
      set((state) => {
        state.saveError = saveError;
      });
    },
    
    // Canvas settings
    updateCanvasSettings: (settings) => {
      set((state) => {
        state.canvasSettings = { ...state.canvasSettings, ...settings };
        state.isSettingsDirty = true;
        state.isDirty = true;
      });
    },
    
    // Get settings in PageSettings format for saving
    getPageSettings: () => {
      const { canvasSettings } = get();
      return {
        canvas: {
          backgroundColor: canvasSettings.backgroundColor,
        },
      };
    },
    
    // Helpers
    getNodeById: (nodeId) => {
      return findNodeById(get().nodesJson, nodeId);
    },
    
    getParentNode: (nodeId) => {
      return findParentNode(get().nodesJson, nodeId);
    },
    
    getNodeIndex: (nodeId) => {
      return getNodeIndex(get().nodesJson, nodeId);
    },
    
    getNodeSiblings: (nodeId) => {
      return getNodeSiblings(get().nodesJson, nodeId);
    },
  }))
);
