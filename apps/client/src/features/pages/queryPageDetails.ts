import { useQuery } from "@tanstack/react-query";
import type { PageDetailsResponse } from "@shared/types";
import { apiGet, buildQueryString } from "../utils/api-client";

/**
 * Query hook to fetch a single page's details
 */
export function useQueryPageDetails({ pageId }: { pageId: string | null }) {
  const queryPageDetails = useQuery({
    enabled: !!pageId && pageId.length > 0,
    queryKey: ["page", pageId],
    queryFn: async ({ signal }) => {
      return apiGet<PageDetailsResponse>(
        `/pages/get${buildQueryString({ pageId: pageId! })}`,
        { signal }
      );
    },
  });

  return { queryPageDetails };
}
