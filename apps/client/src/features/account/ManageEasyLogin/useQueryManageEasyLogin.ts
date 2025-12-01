import { useQuery } from "@tanstack/react-query";
import type { EasySignInSession } from "@shared/types";
import { apiGet } from "../../utils/api-client";

export function useQueryManageEasyLogin() {
  const queryManageEasyLogin = useQuery({
    queryKey: ["manage-easy-login"],

    queryFn: async ({ signal }) => {
      return apiGet<EasySignInSession[]>("/auth/easysignin", { signal });
    },
  });

  return { queryManageEasyLogin };
}
