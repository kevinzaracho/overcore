import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiPost, apiGet, apiDelete, apiPatch } from "@lib/api/api-client";
import type { PageNode, PageSettings } from "@shared/schemas";

// Types for preview responses
export interface PreviewCreateResponse {
  id: string;
  pageName: string;
  createdAt: string;
  expiresAt: string | null;
  isPublic: boolean;
}

export interface PreviewListItem {
  id: string;
  pageName: string;
  sourcePageId: string | null;
  createdAt: string;
  expiresAt: string | null;
  isPublic: boolean;
  viewCount: number;
}

export interface PreviewListResponse {
  items: PreviewListItem[];
  nextCursor?: string | null;
}

/**
 * Mutation hook to create a preview from an existing page
 */
export function useMutationCreatePreview() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      pageId,
      expiresAt,
      isPublic = true,
    }: {
      pageId: string;
      expiresAt?: string;
      isPublic?: boolean;
    }) => {
      return apiPost<PreviewCreateResponse>("/preview/create", {
        pageId,
        expiresAt,
        isPublic,
      });
    },
    onSuccess: (_, variables) => {
      // Invalidate preview list for this page
      queryClient.invalidateQueries({
        queryKey: ["previews", "page", variables.pageId],
      });
      // Invalidate user's preview list
      queryClient.invalidateQueries({
        queryKey: ["previews", "mine"],
      });
    },
  });
}

/**
 * Mutation hook to create a preview from nodes (for unsaved changes)
 */
export function useMutationCreatePreviewFromNodes() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      nodesJson,
      settings,
      themeJson,
      pageName,
      sourcePageId,
      sourceProjectId,
      expiresAt,
      isPublic = true,
    }: {
      nodesJson: PageNode[];
      settings?: PageSettings;
      themeJson?: Record<string, unknown>;
      pageName: string;
      sourcePageId?: string;
      sourceProjectId?: string;
      expiresAt?: string;
      isPublic?: boolean;
    }) => {
      return apiPost<PreviewCreateResponse>("/preview/create", {
        nodesJson,
        settings,
        themeJson,
        pageName,
        sourcePageId,
        sourceProjectId,
        expiresAt,
        isPublic,
      });
    },
    onSuccess: (_, variables) => {
      // Invalidate preview list for this page if source provided
      if (variables.sourcePageId) {
        queryClient.invalidateQueries({
          queryKey: ["previews", "page", variables.sourcePageId],
        });
      }
      // Invalidate user's preview list
      queryClient.invalidateQueries({
        queryKey: ["previews", "mine"],
      });
    },
  });
}

/**
 * Query hook to list previews for a specific page
 */
export function useQueryPreviewsByPage(pageId: string | null) {
  return useQuery({
    queryKey: ["previews", "page", pageId],
    queryFn: async () => {
      if (!pageId) return { items: [] };
      return apiGet<PreviewListResponse>(`/preview/list?pageId=${pageId}`);
    },
    enabled: !!pageId,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

/**
 * Query hook to list current user's previews
 */
export function useQueryMyPreviews(limit = 20) {
  return useQuery({
    queryKey: ["previews", "mine", limit],
    queryFn: async () => {
      return apiGet<PreviewListResponse>(`/preview/list?mine=true&limit=${limit}`);
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

/**
 * Mutation hook to delete a preview
 */
export function useMutationDeletePreview() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ previewId }: { previewId: string }) => {
      return apiDelete<{ success: boolean; message: string }>("/preview/delete", { previewId });
    },
    onSuccess: () => {
      // Invalidate all preview queries
      queryClient.invalidateQueries({
        queryKey: ["previews"],
      });
    },
  });
}

/**
 * Mutation hook to update a preview (expiresAt, isPublic)
 */
export function useMutationUpdatePreview() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      previewId,
      expiresAt,
      isPublic,
    }: {
      previewId: string;
      expiresAt?: string | null;
      isPublic?: boolean;
    }) => {
      return apiPatch<PreviewCreateResponse>("/preview/update", {
        previewId,
        expiresAt,
        isPublic,
      });
    },
    onSuccess: () => {
      // Invalidate all preview queries
      queryClient.invalidateQueries({
        queryKey: ["previews"],
      });
    },
  });
}

/**
 * Get the preview URL for a given preview ID
 */
export function getPreviewUrl(previewId: string): string {
  const previewBase = import.meta.env.VITE_PREVIEW_URL || `${window.location.origin.replace('dashboard.', 'preview.')}`;
  return `${previewBase}/${previewId}`;
}
