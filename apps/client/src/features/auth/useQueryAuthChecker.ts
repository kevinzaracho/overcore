import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { apiGet } from "../utils/api-client";
import { AUTH_CHECK_INTERVAL_MS } from "@shared/constants";

export function useQueryAuthChecker() {
  const queryAuthChecker = useQuery({
    queryKey: ["auth", "checker"],
    queryFn: async ({ signal }) => {
      try {
        await apiGet("/auth/check", { signal });
        return true;
      } catch {
        return false;
      }
    },
    refetchInterval: AUTH_CHECK_INTERVAL_MS,
    placeholderData: keepPreviousData,
  });

  return { queryAuthChecker };
}
