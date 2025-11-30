import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type { LicensesResponse } from "@shared/types";

export function useQueryFetchLicenses() {
  const queryFetchLicenses = useQuery<LicensesResponse>({
    queryKey: ["licenses"],
    queryFn: async ({ signal }) => {
      const response = await fetch(
        import.meta.env.VITE_API_URL + "/legal/licenses",
        { signal }
      );

      if (!response.ok) {
        throw new Error("Failed to fetch licenses");
      }

      return response.json();
    },
    placeholderData: keepPreviousData,
    staleTime: 1000 * 60 * 60, // 1 hour - licenses don't change often
  });

  return { queryFetchLicenses };
}
