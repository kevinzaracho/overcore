import { useQuery } from "@tanstack/react-query";
import type { DevicesResponse } from "@shared/types";
import { apiGet } from "../../utils/api-client";

export function useQueryDevices() {
  const queryDevices = useQuery({
    queryKey: ["devices"],

    queryFn: async ({ signal }) => {
      return apiGet<DevicesResponse>("/auth/sessions", { signal });
    },
  });

  return { queryDevices };
}
