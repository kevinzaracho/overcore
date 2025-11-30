import { useQuery } from "@tanstack/react-query";
import type { EasySignInAvailableResponse } from "@shared/types";

export function useQueryEasdySignIn() {
  const queryEasySignIn = useQuery({
    queryKey: ["auth", "easy-sign-ins"],
    queryFn: async () => {
      await new Promise((r) => setTimeout(r, 1000));

      const response = await fetch(
        import.meta.env.VITE_API_URL + "/auth/check/easysignin",
        {
          method: "GET",
          credentials: "include",
        }
      );

      if (!response.ok) {
        throw new Error("Failed to fetch easy sign-in options");
      }

      const json = (await response.json()) as EasySignInAvailableResponse;

      return json;
    },
  });

  return { queryEasySignIn };
}
