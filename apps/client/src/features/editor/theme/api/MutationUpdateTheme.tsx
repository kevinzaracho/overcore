import { useMutation } from "@tanstack/react-query";
import { useParams } from "react-router";
import { useQueryThemeEditor } from "../hooks/useQueryThemeEditor";
import { apiPut } from "@lib/api/api-client";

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

      return apiPut("/projects/themes/edit", { themeId, json });
    },
    onSuccess: () => {
      void queryThemeEditor.refetch();
    },
  });

  return { mutationUpdateTheme };
}
