/**
 * Hook for managing the style props view mode (Designer vs Developer)
 *
 * Persists the user's preference in localStorage.
 */

import { useState, useCallback } from "react";

export type StylePropsMode = "designer" | "developer";

const STORAGE_KEY = "overcore-style-props-mode";
const DEFAULT_MODE: StylePropsMode = "designer";

function getStoredMode(): StylePropsMode {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === "designer" || stored === "developer") {
      return stored;
    }
  } catch {
    // localStorage not available
  }
  return DEFAULT_MODE;
}

export function useStylePropsMode() {
  const [mode, setModeState] = useState<StylePropsMode>(getStoredMode);

  const setMode = useCallback((newMode: StylePropsMode) => {
    setModeState(newMode);
    try {
      localStorage.setItem(STORAGE_KEY, newMode);
    } catch {
      // localStorage not available
    }
  }, []);

  return [mode, setMode] as const;
}
