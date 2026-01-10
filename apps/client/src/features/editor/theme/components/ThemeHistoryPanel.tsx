/**
 * Theme History Panel Component
 * 
 * Displays the history of changes for a theme, allowing users to
 * preview and restore previous versions.
 * 
 * Uses the generic GenericHistoryPanel component.
 */

import {
  GenericHistoryPanel,
  type HistoryPanelConfig,
} from "@components/common/GenericHistoryPanel";
import { useQueryThemeHistory, useMutationRestoreThemeHistory } from "../api/historyApi";
import type { ThemeHistoryEntry } from "@shared/schemas";

interface RestoreThemeHistoryParams {
  themeId: string;
  historyId: string;
}

interface ThemeHistoryPanelProps {
  themeId: string;
  projectId?: string;
  onRestored?: () => void;
}

function useThemeHistoryConfig(themeId: string): HistoryPanelConfig<ThemeHistoryEntry, RestoreThemeHistoryParams> {
  return {
    entityId: themeId,
    entityIdField: "themeId",
    useQuery: useQueryThemeHistory,
    useRestoreMutation: useMutationRestoreThemeHistory,
    createRestoreParams: (entityId, historyId) => ({
      themeId: entityId,
      historyId,
    }),
  };
}

/**
 * Main Theme History Panel component with drawer
 */
export function ThemeHistoryPanel({ themeId, onRestored }: ThemeHistoryPanelProps) {
  const config = useThemeHistoryConfig(themeId);
  return <GenericHistoryPanel config={config} onRestored={onRestored} />;
}
