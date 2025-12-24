/**
 * Keyboard shortcuts hook for the Page Editor
 * 
 * Registers global keyboard shortcuts for common editor actions:
 * - Ctrl/Cmd+Z: Undo
 * - Ctrl/Cmd+Shift+Z: Redo
 * - Ctrl/Cmd+S: Save
 * - Delete/Backspace: Delete selected node
 */

import { useHotkeys } from "@mantine/hooks";
import { useCallback } from "react";

interface UsePageEditorKeyboardOptions {
  /** Undo function from history hook */
  undo: () => void;
  /** Redo function from history hook */
  redo: () => void;
  /** Save page function */
  savePage: () => void;
  /** Whether there are changes to undo */
  canUndo: boolean;
  /** Whether there are changes to redo */
  canRedo: boolean;
  /** Whether page is dirty (has unsaved changes) */
  isDirty: boolean;
  /** Whether page is currently saving */
  isSaving: boolean;
  /** Delete selected node function */
  deleteSelectedNode?: () => void;
  /** Whether a node is selected */
  hasSelectedNode?: boolean;
}

/**
 * Hook to register keyboard shortcuts for the page editor
 * 
 * @example
 * ```tsx
 * usePageEditorKeyboard({
 *   undo,
 *   redo,
 *   savePage,
 *   canUndo,
 *   canRedo,
 *   isDirty,
 *   isSaving,
 * });
 * ```
 */
export function usePageEditorKeyboard({
  undo,
  redo,
  savePage,
  canUndo,
  canRedo,
  isDirty,
  isSaving,
  deleteSelectedNode,
  hasSelectedNode = false,
}: UsePageEditorKeyboardOptions) {
  const handleUndo = useCallback(
    (event: KeyboardEvent) => {
      event.preventDefault();
      if (canUndo) {
        undo();
      }
    },
    [canUndo, undo]
  );

  const handleRedo = useCallback(
    (event: KeyboardEvent) => {
      event.preventDefault();
      if (canRedo) {
        redo();
      }
    },
    [canRedo, redo]
  );

  const handleSave = useCallback(
    (event: KeyboardEvent) => {
      event.preventDefault();
      if (isDirty && !isSaving) {
        savePage();
      }
    },
    [isDirty, isSaving, savePage]
  );

  const handleDelete = useCallback(
    (event: KeyboardEvent) => {
      // Only delete if a node is selected and we have a delete function
      // Also check if we're not in an input field
      const target = event.target as HTMLElement;
      const isInputField = 
        target.tagName === "INPUT" || 
        target.tagName === "TEXTAREA" || 
        target.isContentEditable;
      
      if (hasSelectedNode && deleteSelectedNode && !isInputField) {
        event.preventDefault();
        deleteSelectedNode();
      }
    },
    [hasSelectedNode, deleteSelectedNode]
  );

  useHotkeys(
    [
      // Undo: Ctrl/Cmd+Z
      ["mod+z", handleUndo],
      // Redo: Ctrl/Cmd+Shift+Z or Ctrl/Cmd+Y
      ["mod+shift+z", handleRedo],
      ["mod+y", handleRedo],
      // Save: Ctrl/Cmd+S
      ["mod+s", handleSave],
      // Delete: Delete or Backspace (only when node is selected)
      ["delete", handleDelete],
      ["backspace", handleDelete],
    ],
    // Ignore these tags so backspace/delete work normally in form fields
    ["INPUT", "TEXTAREA", "SELECT"]
  );
}
