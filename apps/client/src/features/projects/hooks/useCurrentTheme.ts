import { useMutation, useQuery } from "@tanstack/react-query";
import { notifications } from "@mantine/notifications";
import { queryClient } from "@providers/query/client";
import { isApiError, getErrorMessage } from "@lib/api/api-errors";
import { CurrentThemeResponse, SetCurrentThemeRequest } from "@shared/types";

export function useQueryCurrentTheme({ projectId }: { projectId: string }) {
  const queryCurrentTheme = useQuery({
    enabled: projectId.length > 0,
    queryKey: ["projects/themes/current", projectId],
    queryFn: async ({ signal }) => {
      const params = new URLSearchParams({ projectId });

      const response = await fetch(
        import.meta.env.VITE_API_URL + "/projects/themes/current?" + params,
        {
          signal,
          method: "GET",
          credentials: "include",
        }
      );

      const json = await response.json();

      if (!response.ok || isApiError(json)) {
        throw new Error(getErrorMessage(json));
      }

      return json as CurrentThemeResponse | null;
    },
  });

  return { queryCurrentTheme };
}

const NOTIFICATION_ID = "set-active-theme";

export function useMutationSetCurrentTheme() {
  const mutationSetCurrentTheme = useMutation({
    mutationFn: async ({ projectId, themeId }: SetCurrentThemeRequest) => {
      const response = await fetch(
        import.meta.env.VITE_API_URL + "/projects/themes/current",
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ projectId, themeId }),
        }
      );

      const json = await response.json();

      if (!response.ok || isApiError(json)) {
        throw new Error(getErrorMessage(json));
      }

      return json as { success: boolean };
    },
    onMutate: () => {
      notifications.show({
        id: NOTIFICATION_ID,
        title: "Updating...",
        message: "Setting active theme",
        loading: true,
        autoClose: false,
        withCloseButton: false,
      });
    },
    onError: (error) => {
      notifications.update({
        id: NOTIFICATION_ID,
        title: "Error",
        message: getErrorMessage(error),
        color: "red",
        loading: false,
        autoClose: 4000,
        withCloseButton: true,
      });
    },
    onSuccess: (_data, variables) => {
      notifications.update({
        id: NOTIFICATION_ID,
        title: "Done",
        message: "Active theme updated",
        color: "green",
        loading: false,
        autoClose: 3000,
        withCloseButton: true,
      });

      // Invalidate both project details and themes queries
      queryClient.invalidateQueries({
        queryKey: ["project-details", variables.projectId],
      });
      queryClient.invalidateQueries({
        queryKey: ["projects/themes/current", variables.projectId],
      });
      queryClient.invalidateQueries({
        queryKey: ["projects/list"],
      });
    },
  });

  return { mutationSetCurrentTheme };
}
