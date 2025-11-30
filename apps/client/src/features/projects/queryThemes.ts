import { useQuery } from "@tanstack/react-query";
import { ThemeSummary } from "@shared/types";
import { isApiError, getErrorMessage } from "../utils/api-errors";

export function useQueryThemes({ projectId }: { projectId: string }) {
  const queryThemes = useQuery({
    enabled: projectId.length > 0,
    queryKey: ["themes", projectId],
    queryFn: async ({ signal }) => {
      const params = new URLSearchParams({ projectId });

      const response = await fetch(
        import.meta.env.VITE_API_URL + "/projects/themes/list?" + params,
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

      return json as ThemeSummary[];
    },
  });

  return { queryThemes };
}
