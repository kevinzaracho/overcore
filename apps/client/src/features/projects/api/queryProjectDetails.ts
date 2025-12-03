import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useParams } from "react-router";
import { ProjectDetails } from "@shared/types";
import { apiGet, buildQueryString } from "@lib/api/api-client";

export function useQueryProjectDetails() {
  const { projectId } = useParams<{ projectId: string }>();

  const queryProjectDetails = useQuery({
    queryKey: ["project-details", projectId],
    queryFn: ({ signal }) =>
      apiGet<ProjectDetails>(
        "/projects/details" + buildQueryString({ projectId }),
        { signal }
      ),
    enabled: !!projectId,
    placeholderData: keepPreviousData,
  });

  return { queryProjectDetails };
}
