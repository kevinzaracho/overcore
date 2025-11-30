import { useMutation } from "@tanstack/react-query";
import { useParams } from "react-router";
import { useQueryThemeEditor } from "./useQueryThemeEditor";

export function MutationUpdateTheme() {
  const { themeId } = useParams<{
    themeId: string;
  }>();

  const { queryThemeEditor } = useQueryThemeEditor({ themeId });

  const mutationUpdateTheme = useMutation({
    mutationKey: ["theme-editor-update", themeId],
    mutationFn: async ({ json }: { json: unknown }) => {
      if (!themeId) {
        throw new Error("Theme ID is required");
      }

      const response = await fetch(
        import.meta.env.VITE_API_URL + "/projects/themes/edit",
        {
          method: "PUT",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            themeId,
            json,
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to update theme");
      }

      try {
        return await response.json();
      } catch (error) {
        return error;
      }
    },
    onSuccess: () => {
      void queryThemeEditor.refetch();
    },
  });

  return { mutationUpdateTheme };
}
