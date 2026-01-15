import { useMutation, useQueryClient } from "@tanstack/react-query";
import type {
  CreatePageResponse,
  UpdatePageResponse,
  PageSummary,
  PageDetailsResponse,
} from "@shared/types";
import type { PageNode, PageSettings } from "@shared/schemas";
import type { WithOptimisticFlag } from "@shared/types/optimistic";
import { apiPost, apiPut, apiDelete } from "@lib/api/api-client";
import { generateTempId } from "@lib/mutations/createOptimisticMutation";

// Type alias for optimistic page items
type OptimisticPageSummary = WithOptimisticFlag<PageSummary>;

/**
 * Mutation hook to create a new page
 *
 * Uses optimistic updates with temporary ID:
 * - Immediately adds page to list with temp ID
 * - On success: replaces temp ID with real server ID
 * - On error: removes the optimistic item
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

    onMutate: async ({ projectId, name }) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: ["pages", projectId] });

      // Snapshot previous value
      const previousPages = queryClient.getQueryData<PageSummary[]>([
        "pages",
        projectId,
      ]);

      // Generate temporary ID
      const tempId = generateTempId();

      // Create optimistic page
      const optimisticPage: OptimisticPageSummary = {
        id: tempId,
        name,
        updatedAt: new Date().toISOString(),
        _isOptimistic: true,
        _tempId: tempId,
      };

      // Add optimistic page to list
      queryClient.setQueryData<OptimisticPageSummary[]>(
        ["pages", projectId],
        (old = []) => [optimisticPage, ...old]
      );

      return { previousPages, tempId, projectId };
    },

    onError: (_error, variables, context) => {
      // Rollback to previous state
      if (context?.previousPages) {
        queryClient.setQueryData(
          ["pages", variables.projectId],
          context.previousPages
        );
      }
    },

    onSuccess: (data, variables, context) => {
      // Replace optimistic item with real data
      queryClient.setQueryData<PageSummary[]>(
        ["pages", variables.projectId],
        (old = []) =>
          old.map((page) =>
            "_tempId" in page && page._tempId === context?.tempId
              ? {
                  id: data.id,
                  name: data.name,
                  updatedAt: new Date().toISOString(),
                }
              : page
          )
      );
    },

    onSettled: (_, __, variables) => {
      // Invalidate to sync with server
      queryClient.invalidateQueries({
        queryKey: ["pages", variables.projectId],
      });
    },
  });
}

/**
 * Mutation hook to update a page (rename or content)
 *
 * Uses optimistic updates for rename:
 * - Immediately updates page name in list and details cache
 * - On error: rolls back to previous values
 * - On settled: invalidates to sync with server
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

    onMutate: async ({ pageId, name, projectId }) => {
      // Only do optimistic updates for rename operations (when name is provided)
      if (!name) {
        return { previousList: undefined, previousDetails: undefined };
      }

      // Cancel outgoing refetches
      const cancelPromises = [
        queryClient.cancelQueries({ queryKey: ["page", pageId] }),
      ];
      if (projectId) {
        cancelPromises.push(
          queryClient.cancelQueries({ queryKey: ["pages", projectId] })
        );
      }
      await Promise.all(cancelPromises);

      // Snapshot previous values
      const previousDetails = queryClient.getQueryData<PageDetailsResponse>([
        "page",
        pageId,
      ]);
      const previousList = projectId
        ? queryClient.getQueryData<PageSummary[]>(["pages", projectId])
        : undefined;

      // Optimistically update page details
      if (previousDetails) {
        queryClient.setQueryData<PageDetailsResponse>(["page", pageId], {
          ...previousDetails,
          name,
          updatedAt: new Date().toISOString(),
        });
      }

      // Optimistically update pages list
      if (previousList && projectId) {
        queryClient.setQueryData<PageSummary[]>(
          ["pages", projectId],
          previousList.map((page) =>
            page.id === pageId
              ? { ...page, name, updatedAt: new Date().toISOString() }
              : page
          )
        );
      }

      return { previousList, previousDetails, pageId, projectId };
    },

    onError: (_error, _variables, context) => {
      // Rollback to previous state
      if (context?.previousDetails) {
        queryClient.setQueryData(
          ["page", context.pageId],
          context.previousDetails
        );
      }
      if (context?.previousList && context.projectId) {
        queryClient.setQueryData(
          ["pages", context.projectId],
          context.previousList
        );
      }
    },

    onSettled: (_, __, variables) => {
      // Invalidate to sync with server
      queryClient.invalidateQueries({
        queryKey: ["page", variables.pageId],
      });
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
 *
 * Uses optimistic updates:
 * - Immediately removes page from list
 * - On error: restores the page to the list
 * - On settled: invalidates to sync with server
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

    onMutate: async ({ pageId, projectId }) => {
      if (!projectId) {
        return { previousList: undefined, deletedPage: undefined };
      }

      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: ["pages", projectId] });

      // Snapshot previous value
      const previousList = queryClient.getQueryData<PageSummary[]>([
        "pages",
        projectId,
      ]);

      // Find the page being deleted (for potential restore)
      const deletedPage = previousList?.find((p) => p.id === pageId);

      // Optimistically remove page from list
      queryClient.setQueryData<PageSummary[]>(
        ["pages", projectId],
        (old = []) => old.filter((page) => page.id !== pageId)
      );

      return { previousList, deletedPage, projectId };
    },

    onError: (_error, _variables, context) => {
      // Rollback to previous state
      if (context?.previousList && context.projectId) {
        queryClient.setQueryData(
          ["pages", context.projectId],
          context.previousList
        );
      }
    },

    onSettled: (_, __, variables) => {
      // Invalidate to sync with server
      queryClient.invalidateQueries({
        queryKey: ["page", variables.pageId],
      });
      if (variables.projectId) {
        queryClient.invalidateQueries({
          queryKey: ["pages", variables.projectId],
        });
      }
    },
  });
}
