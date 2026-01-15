import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiPost, apiPut, apiDelete } from "@lib/api/api-client";
import type { CreateProjectResponse, RenameProjectResponse } from "@shared/types";

/**
 * Mutation hook to create a new project
 */
export function useMutationCreateProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ name }: { name: string }) => {
      return apiPost<CreateProjectResponse>("/projects/new", { name });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["projects/list"] });
    },
  });
}

/**
 * Mutation hook to rename a project
 */
export function useMutationRenameProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      projectId,
      name,
    }: {
      projectId: string;
      name: string;
    }) => {
      return apiPut<RenameProjectResponse>("/projects/rename", {
        projectId,
        name,
      });
    },
    onSuccess: (_, { projectId }) => {
      queryClient.invalidateQueries({
        queryKey: ["project-details", projectId],
      });
      queryClient.invalidateQueries({ queryKey: ["projects/list"] });
    },
  });
}

/**
 * Mutation hook to delete a project
 */
export function useMutationDeleteProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ projectId }: { projectId: string }) => {
      return apiDelete("/projects/delete", { projectId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["projects/list"] });
    },
  });
}
