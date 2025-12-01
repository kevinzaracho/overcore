/**
 * Drag and Drop Module
 * 
 * Exports all drag and drop related functionality.
 */

// Context and Provider
export { DragDropProvider } from "./DragDropContext";
export type { DragDropState, DragDropContextValue } from "./DragDropContext";

// Hooks (separate file for Fast Refresh)
export { useDragDrop, useDragDropOptional } from "./useDragDrop";

// Utils
export {
  canMoveNode,
  findNodeById,
  findParentNode,
  getParentType,
  isDescendantOf,
  getNodeIndex,
  getSiblings,
  calculateDropPosition,
  getDropTargetInfo,
  areSiblings,
  getNodeDepth,
  getAncestorIds,
} from "./drag-drop-utils";
export type { MoveValidation, DropPosition, DropTarget } from "./drag-drop-utils";

// Nesting Rules
export {
  requiredParent,
  allowedChildren,
  noChildren,
  canBeRoot,
  getNestingErrorMessage,
  requiresParent,
  canBeAtRoot,
  hasRestrictedChildren,
  canHaveChildren,
  getAllowedChildren,
  getRequiredParent,
} from "./component-nesting-rules";

// Components
export { DropIndicator, ShakeWrapper, DragGhost } from "./DropIndicator";
