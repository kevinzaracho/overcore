/**
 * Playground Provider
 * 
 * State management for the mini-editor playground.
 */

import { useState, useCallback, type ReactNode } from "react";
import type { PlaygroundNode } from "./types";
import { PlaygroundContext, type PlaygroundContextValue } from "./context";
import { defaultPlaygroundNodes, createPlaygroundNode } from "./components-registry";

interface PlaygroundProviderProps {
  children: ReactNode;
}

/**
 * Deep clone nodes to ensure we have fresh IDs on each reset
 */
function cloneNodesWithNewIds(nodes: PlaygroundNode[]): PlaygroundNode[] {
  return nodes.map(node => ({
    ...node,
    id: crypto.randomUUID(),
    props: node.props ? { ...node.props } : undefined,
    children: node.children ? cloneNodesWithNewIds(node.children) : undefined,
  }));
}

/**
 * Find a node by ID in the tree (pure function)
 */
function findNodeInTree(nodeId: string, searchNodes: PlaygroundNode[]): PlaygroundNode | null {
  for (const node of searchNodes) {
    if (node.id === nodeId) return node;
    if (node.children) {
      const found = findNodeInTree(nodeId, node.children);
      if (found) return found;
    }
  }
  return null;
}

export function PlaygroundProvider({ children }: PlaygroundProviderProps) {
  const [nodes, setNodes] = useState<PlaygroundNode[]>(() => 
    cloneNodesWithNewIds(defaultPlaygroundNodes)
  );
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  /**
   * Get the currently selected node
   */
  const getSelectedNode = useCallback(() => {
    if (!selectedNodeId) return null;
    return findNodeInTree(selectedNodeId, nodes);
  }, [selectedNodeId, nodes]);

  /**
   * Update a prop on a node
   */
  const updateNodeProp = useCallback((nodeId: string, propName: string, value: unknown) => {
    const updateInTree = (treeNodes: PlaygroundNode[]): PlaygroundNode[] => {
      return treeNodes.map(node => {
        if (node.id === nodeId) {
          const newProps = { ...node.props };
          if (value === undefined || value === "") {
            delete newProps[propName];
          } else {
            newProps[propName] = value;
          }
          return { ...node, props: newProps };
        }
        if (node.children) {
          return { ...node, children: updateInTree(node.children) };
        }
        return node;
      });
    };
    setNodes(prev => updateInTree(prev));
  }, []);

  /**
   * Add a node as child of parent (null = root level)
   */
  const addNode = useCallback((parentId: string | null, type: string) => {
    const newNode = createPlaygroundNode(type);

    if (parentId === null) {
      // Add at root level
      setNodes(prev => [...prev, newNode]);
    } else {
      // Add as child of parent
      const addToTree = (treeNodes: PlaygroundNode[]): PlaygroundNode[] => {
        return treeNodes.map(node => {
          if (node.id === parentId) {
            return {
              ...node,
              children: [...(node.children ?? []), newNode],
            };
          }
          if (node.children) {
            return { ...node, children: addToTree(node.children) };
          }
          return node;
        });
      };
      setNodes(prev => addToTree(prev));
    }

    // Select the new node
    setSelectedNodeId(newNode.id);
  }, []);

  /**
   * Delete a node
   */
  const deleteNode = useCallback((nodeId: string) => {
    const removeFromTree = (treeNodes: PlaygroundNode[]): PlaygroundNode[] => {
      return treeNodes
        .filter(node => node.id !== nodeId)
        .map(node => {
          if (node.children) {
            return { ...node, children: removeFromTree(node.children) };
          }
          return node;
        });
    };
    setNodes(prev => removeFromTree(prev));
    if (selectedNodeId === nodeId) {
      setSelectedNodeId(null);
    }
  }, [selectedNodeId]);

  /**
   * Reset to default nodes
   */
  const reset = useCallback(() => {
    setNodes(cloneNodesWithNewIds(defaultPlaygroundNodes));
    setSelectedNodeId(null);
  }, []);

  const value: PlaygroundContextValue = {
    nodes,
    selectedNodeId,
    selectNode: setSelectedNodeId,
    getSelectedNode,
    updateNodeProp,
    addNode,
    deleteNode,
    reset,
  };

  return (
    <PlaygroundContext.Provider value={value}>
      {children}
    </PlaygroundContext.Provider>
  );
}
