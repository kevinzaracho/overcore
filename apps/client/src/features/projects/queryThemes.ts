import { useQuery } from "@tanstack/react-query";
import { ThemeSummary } from "@shared/types";
import { apiGet, buildQueryString } from "../utils/api-client";

export function useQueryThemes({ projectId }: { projectId: string }) {
  const queryThemes = useQuery({
    enabled: projectId.length > 0,
    queryKey: ["themes", projectId],
    queryFn: async ({ signal }) => {
      return apiGet<ThemeSummary[]>(
        `/projects/themes/list${buildQueryString({ projectId })}`,
        { signal }
      );
    },
  });

  return { queryThemes };
}
