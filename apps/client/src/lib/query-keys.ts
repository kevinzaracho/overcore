/**
 * Centralized query keys for React Query
 *
 * This module provides a structured way to manage query keys across the application.
 * Using these constants prevents typos and makes refactoring easier.
 *
 * Usage:
 * - queryKey: queryKeys.projects.list()
 * - queryClient.invalidateQueries({ queryKey: queryKeys.projects.all })
 */

export const queryKeys = {
  projects: {
    all: ["projects"] as const,
    list: () => [...queryKeys.projects.all, "list"] as const,
    detail: (id: string) => [...queryKeys.projects.all, "detail", id] as const,
  },
  pages: {
    all: ["pages"] as const,
    list: (projectId: string) =>
      [...queryKeys.pages.all, "list", projectId] as const,
    detail: (pageId: string) =>
      [...queryKeys.pages.all, "detail", pageId] as const,
    history: (pageId: string) =>
      [...queryKeys.pages.all, "history", pageId] as const,
  },
  themes: {
    all: ["themes"] as const,
    list: (projectId: string) =>
      [...queryKeys.themes.all, "list", projectId] as const,
    detail: (themeId: string) =>
      [...queryKeys.themes.all, "detail", themeId] as const,
    current: (projectId: string) =>
      [...queryKeys.themes.all, "current", projectId] as const,
  },
  previews: {
    all: ["previews"] as const,
    byPage: (pageId: string) =>
      [...queryKeys.previews.all, "page", pageId] as const,
    mine: () => [...queryKeys.previews.all, "mine"] as const,
  },
  guest: {
    all: ["guest"] as const,
    projects: () => [...queryKeys.guest.all, "projects"] as const,
    pages: (projectId: string) =>
      [...queryKeys.guest.all, "pages", projectId] as const,
    page: (projectId: string, pageId: string) =>
      [...queryKeys.guest.all, "page", projectId, pageId] as const,
    themes: (projectId: string) =>
      [...queryKeys.guest.all, "themes", projectId] as const,
    currentTheme: (projectId: string) =>
      [...queryKeys.guest.all, "currentTheme", projectId] as const,
  },
} as const;

/**
 * Legacy query keys for backwards compatibility
 * TODO: Migrate these to the new format
 */
export const legacyQueryKeys = {
  projectsList: ["projects/list"] as const,
  projectDetails: (projectId: string) =>
    ["project-details", projectId] as const,
  pages: (projectId: string) => ["pages", projectId] as const,
  page: (pageId: string) => ["page", pageId] as const,
} as const;
