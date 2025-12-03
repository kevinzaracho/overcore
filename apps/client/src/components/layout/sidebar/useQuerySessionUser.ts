import { useQuery } from "@tanstack/react-query";
import type { SessionUser } from "@shared/types";

export function useQuerySessionUser() {
  const querySessionUser = useQuery({
    queryKey: ["session-user"],
    queryFn: async () => {
      const response = await fetch(
        import.meta.env.VITE_API_URL + "/auth/session",
        {
          method: "GET",
          credentials: "include",
        }
      );

      if (!response.ok) {
        throw new Error("Failed to fetch session user");
      }

      const json = (await response.json()) as SessionUser;

      return json;
    },
  });

  return { querySessionUser };
}
