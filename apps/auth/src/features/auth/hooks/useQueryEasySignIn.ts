import { useQuery } from "@tanstack/react-query";
import type { EasySignInAvailableResponse } from "@overcore/shared";
import { apiGet } from "@lib/api/api-client";

export function useQueryEasdySignIn() {
  const queryEasySignIn = useQuery({
    queryKey: ["auth", "easy-sign-ins"],
    queryFn: async () => {
      await new Promise((r) => setTimeout(r, 1000));

      return apiGet<EasySignInAvailableResponse>("/auth/check/easysignin");
    },
  });

  return { queryEasySignIn };
}
