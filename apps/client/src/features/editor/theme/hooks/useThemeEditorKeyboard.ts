/**
 * Keyboard shortcuts hook for the Theme Editor
 * 
 * Registers global keyboard shortcuts for common editor actions:
 * - Ctrl/Cmd+Z: Undo
 * - Ctrl/Cmd+Shift+Z: Redo
 */

import { useHotkeys } from "@mantine/hooks";
import { useCallback } from "react";

interface UseThemeEditorKeyboardOptions {
  /** Undo function from history hook */
  undo: () => void;
  /** Redo function from history hook */
  redo: () => void;
  /** Whether there are changes to undo */
  canUndo: boolean;
  /** Whether there are changes to redo */
  canRedo: boolean;
}

/**
 * Hook to register keyboard shortcuts for the theme editor
 */
export function useThemeEditorKeyboard({
  undo,
  redo,
  canUndo,
  canRedo,
}: UseThemeEditorKeyboardOptions) {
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

  useHotkeys(
    [
      // Undo: Ctrl/Cmd+Z
      ["mod+z", handleUndo],
      // Redo: Ctrl/Cmd+Shift+Z or Ctrl/Cmd+Y
      ["mod+shift+z", handleRedo],
      ["mod+y", handleRedo],
    ],
    [],
    true // Enable in all elements
  );
}
