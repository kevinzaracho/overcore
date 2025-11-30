import { useQuery } from "@tanstack/react-query";
import type { EasySignInSession } from "@shared/types";

export function useQueryManageEasyLogin() {
  const queryManageEasyLogin = useQuery({
    queryKey: ["manage-easy-login"],

    queryFn: async ({ signal }) => {
      const response = await fetch(
        import.meta.env.VITE_API_URL + "/auth/easysignin",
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
        throw new Error("Failed to fetch easy login management URL");
      }

      const data = (await response.json()) as EasySignInSession[];

      return data;
    },
  });

  return { queryManageEasyLogin };
}
