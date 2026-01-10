/**
 * Playground Context Definition
 * 
 * Separated to satisfy Fast Refresh requirements.
 */

import { createContext } from "react";
import type { PlaygroundNode } from "./types";

export interface PlaygroundContextValue {
  /** All root nodes */
  nodes: PlaygroundNode[];
  /** Currently selected node ID */
  selectedNodeId: string | null;
  /** Select a node */
  selectNode: (nodeId: string | null) => void;
  /** Get the selected node */
  getSelectedNode: () => PlaygroundNode | null;
  /** Update a prop on a node */
  updateNodeProp: (nodeId: string, propName: string, value: unknown) => void;
  /** Add a node as child of parent (null = root level) */
  addNode: (parentId: string | null, type: string) => void;
  /** Delete a node */
  deleteNode: (nodeId: string) => void;
  /** Reset to default nodes */
  reset: () => void;
}

export const PlaygroundContext = createContext<PlaygroundContextValue | null>(null);
