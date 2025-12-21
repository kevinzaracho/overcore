/**
 * Theme Editor Store
 * 
 * Local state management for the theme editor with undo/redo support.
 * Changes are tracked locally before being synced to the server.
 */

import { create } from "zustand";
import { immer } from "zustand/middleware/immer";
import { subscribeWithSelector } from "zustand/middleware";
import { temporal } from "zundo";
import type { MantineThemeOverride } from "@shared/schemas";

/**
 * State tracked in undo/redo history
 */
export interface TrackedThemeEditorState {
  themeData: MantineThemeOverride | null;
}

/**
 * Theme Editor State
 */
export interface ThemeEditorState {
  /** Current theme ID being edited */
  currentThemeId: string | null;
  /** Local theme data (may differ from server) */
  themeData: MantineThemeOverride | null;
  /** The last saved state of the theme (for comparison after undo/redo) */
  savedThemeData: MantineThemeOverride | null;
  /** True if there are local changes not synced to server */
  isDirty: boolean;
  /** True while syncing to server */
  isSyncing: boolean;
}

/**
 * Theme Editor Actions
 */
export interface ThemeEditorActions {
  /** Initialize the store with theme data from server */
  setCurrentTheme: (themeId: string | null, data: MantineThemeOverride | null) => void;
  /** Update the local theme data */
  updateThemeData: (
    updater: 
      | Partial<MantineThemeOverride> 
      | ((prev: MantineThemeOverride) => Partial<MantineThemeOverride>)
  ) => void;
  /** Set entire theme data (e.g., from JSON editor) */
  setThemeData: (data: MantineThemeOverride | null) => void;
  /** Mark current state as saved */
  markAsSaved: () => void;
  /** Check if current state differs from saved state */
  checkDirtyState: () => boolean;
  /** Mark as synced with server (legacy) */
  markSynced: () => void;
  /** Set syncing state */
  setSyncing: (isSyncing: boolean) => void;
  /** Set dirty state manually */
  setDirty: (isDirty: boolean) => void;
  /** Clear the store */
  clearCurrentTheme: () => void;
}

/**
 * Deep equality check for theme objects
 */
function areThemesEqual(a: MantineThemeOverride | null, b: MantineThemeOverride | null): boolean {
  try {
    return JSON.stringify(a) === JSON.stringify(b);
  } catch {
    return false;
  }
}

/**
 * Theme Editor Store
 * 
 * Uses temporal middleware for undo/redo functionality.
 */
export const useThemeEditorStore = create<ThemeEditorState & ThemeEditorActions>()(
  subscribeWithSelector(
    temporal(
      immer((set, get) => ({
        // Initial state
        currentThemeId: null,
        themeData: null,
        savedThemeData: null,
        isDirty: false,
        isSyncing: false,

        // Actions
        setCurrentTheme: (themeId, data) => {
          set((state) => {
            state.currentThemeId = themeId;
            state.themeData = data;
            state.savedThemeData = data ? JSON.parse(JSON.stringify(data)) : null;
            state.isDirty = false;
            state.isSyncing = false;
          });
        },

        updateThemeData: (updater) => {
          set((state) => {
            const currentData = state.themeData ?? {};
            const newData =
              typeof updater === "function"
                ? { ...currentData, ...updater(currentData as MantineThemeOverride) }
                : { ...currentData, ...updater };
            state.themeData = newData;
            state.isDirty = true;
          });
        },

        setThemeData: (data) => {
          set((state) => {
            state.themeData = data;
            state.isDirty = true;
          });
        },

        markAsSaved: () => {
          set((state) => {
            state.savedThemeData = state.themeData ? JSON.parse(JSON.stringify(state.themeData)) : null;
            state.isDirty = false;
          });
        },

        checkDirtyState: () => {
          const state = get();
          return !areThemesEqual(state.themeData, state.savedThemeData);
        },

        markSynced: () => {
          set((state) => {
            state.isDirty = false;
          });
        },

        setSyncing: (isSyncing) => {
          set((state) => {
            state.isSyncing = isSyncing;
          });
        },

        setDirty: (isDirty) => {
          set((state) => {
            state.isDirty = isDirty;
          });
        },

        clearCurrentTheme: () => {
          set((state) => {
            state.currentThemeId = null;
            state.themeData = null;
            state.savedThemeData = null;
            state.isDirty = false;
            state.isSyncing = false;
          });
        },
      })),
      // Temporal middleware options
      {
        // Only track themeData in history
        partialize: (state): TrackedThemeEditorState => ({
          themeData: state.themeData,
        }),
        // Limit history to 50 states
        limit: 50,
        // Use deep equality to avoid storing identical states
        equality: (pastState, currentState) =>
          areThemesEqual(pastState.themeData, currentState.themeData),
      }
    )
  )
);
