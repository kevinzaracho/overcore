/**
 * usePlaygroundContext Hook
 * 
 * Separated to avoid Fast Refresh warning.
 */

import { useContext } from "react";
import { PlaygroundContext } from "./context";

export function usePlaygroundContext() {
  const context = useContext(PlaygroundContext);
  if (!context) {
    throw new Error("usePlaygroundContext must be used within PlaygroundProvider");
  }
  return context;
}
