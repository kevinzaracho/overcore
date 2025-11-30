import { useQuery } from "@tanstack/react-query";
import type { DevicesResponse } from "@shared/types";

export function useQueryDevices() {
  const queryDevices = useQuery({
    queryKey: ["devices"],

    queryFn: async ({ signal }) => {
      const response = await fetch(
        import.meta.env.VITE_API_URL + "/auth/sessions",
        {
          signal,
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
        }
      );

      if (!response.ok) {
        throw new Error("Failed to fetch devices");
      }

      const data = (await response.json()) as DevicesResponse;

      return data;
    },
  });

  return { queryDevices };
}
