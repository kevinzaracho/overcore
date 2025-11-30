import { useQuery } from "@tanstack/react-query";
import { ThemeEditResponse } from "@shared/types";

export function useQueryThemeEditor({
  themeId,
}: {
  themeId?: string;
}) {
  const queryThemeEditor = useQuery({
    enabled: Boolean(themeId),
    queryKey: ["theme-editor", themeId],
    queryFn: async ({ signal }) => {
      if (!themeId) {
        throw new Error("Theme ID is required");
      }

      const params = new URLSearchParams({ themeId });

      const response = await fetch(
        import.meta.env.VITE_API_URL + "/projects/themes/edit?" + params,
        {
          method: "GET",
          credentials: "include",
          signal,
        }
      );

      if (!response.ok) {
        throw new Error("Failed to fetch theme details");
      }

      const data = (await response.json()) as ThemeEditResponse;

      return data;
    },
  });

  return { queryThemeEditor };
}
