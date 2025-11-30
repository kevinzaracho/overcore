import { keepPreviousData, useQuery } from "@tanstack/react-query";

export function useQueryAuthChecker() {
  const queryAuthChecker = useQuery({
    queryKey: ["auth", "checker"],
    queryFn: async ({ signal }) => {
      const response = await fetch(
        import.meta.env.VITE_API_URL + "/auth/check",
        { signal, credentials: "include" }
      );

      return response.ok;
    },
    refetchInterval: 1000 * 60 * 5,
    placeholderData: keepPreviousData,
  });

  return { queryAuthChecker };
}
