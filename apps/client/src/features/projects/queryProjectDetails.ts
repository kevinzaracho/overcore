import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useParams } from "react-router";
import { ProjectDetails } from "@shared/types";
import { isApiError, getErrorMessage } from "../utils/api-errors";

export function useQueryProjectDetails() {
  const { projectId } = useParams<{ projectId: string }>();

  const queryProjectDetails = useQuery({
    queryKey: ["project-details", projectId],
    queryFn: async ({ signal }) => {
      const response = await fetch(
        import.meta.env.VITE_API_URL +
          "/projects/details" +
          `?projectId=${projectId}`,
        {
          method: "GET",
          credentials: "include",
          signal,
        }
      );

      const json = await response.json();

      if (!response.ok || isApiError(json)) {
        throw new Error(getErrorMessage(json));
      }

      return json as ProjectDetails;
    },
    enabled: !!projectId,
    placeholderData: keepPreviousData,
  });

  return { queryProjectDetails };
}
