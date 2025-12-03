import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { CreatePageResponse, UpdatePageResponse } from "@shared/types";
import type { PageNode, PageSettings } from "@shared/schemas";
import { apiPost, apiPut, apiDelete } from "@lib/api/api-client";

/**
 * Mutation hook to create a new page
 */
export function useMutationCreatePage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      projectId,
      name,
      nodesJson,
    }: {
      projectId: string;
      name: string;
      nodesJson?: PageNode[];
    }) => {
      return apiPost<CreatePageResponse>("/pages/new", {
        projectId,
        name,
        nodesJson,
      });
    },
    onSuccess: (_, variables) => {
      // Invalidate pages list for this project
      queryClient.invalidateQueries({
        queryKey: ["pages", variables.projectId],
      });
    },
  });
}

/**
 * Mutation hook to update a page
 */
export function useMutationUpdatePage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      pageId,
      name,
      nodesJson,
      settings,
    }: {
      pageId: string;
      name?: string;
      nodesJson?: PageNode[];
      settings?: PageSettings;
      projectId?: string; // For cache invalidation
    }) => {
      return apiPut<UpdatePageResponse>("/pages/update", {
        pageId,
        name,
        nodesJson,
        settings,
      });
    },
    onSuccess: (_, variables) => {
      // Invalidate page details
      queryClient.invalidateQueries({
        queryKey: ["page", variables.pageId],
      });
      // Invalidate pages list if projectId provided
      if (variables.projectId) {
        queryClient.invalidateQueries({
          queryKey: ["pages", variables.projectId],
        });
      }
    },
  });
}

/**
 * Mutation hook to rename a page (alias for update)
 */
export function useMutationRenamePage() {
  return useMutationUpdatePage();
}

/**
 * Mutation hook to delete a page
 */
export function useMutationDeletePage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      pageId,
    }: {
      pageId: string;
      projectId?: string; // For cache invalidation
    }) => {
      return apiDelete("/pages/delete", { pageId });
    },
    onSuccess: (_, variables) => {
      // Invalidate page details
      queryClient.invalidateQueries({
        queryKey: ["page", variables.pageId],
      });
      // Invalidate pages list if projectId provided
      if (variables.projectId) {
        queryClient.invalidateQueries({
          queryKey: ["pages", variables.projectId],
        });
      }
    },
  });
}
