/**
 * ProjectPage - Complete page component for the project view
 * 
 * Combines the Shell with ProjectSidebar and the new ProjectMenu header.
 */

import { lazy, Suspense } from "react";
import { useParams, useSearchParams } from "react-router";
import { useTranslation } from "react-i18next";
import { Shell } from "@components/layout/shell/Shell";
import { ProjectMenu } from "@components/layout/sidebar";
import { useQueryProjectDetails } from "../api/queryProjectDetails";
import { useQueryLocalProject } from "@lib/storage";
import { SimpleFallback } from "@components/common/loader/SimpleFallback";

const ProjectSidebar = lazy(() =>
  import("./ProjectSidebar").then((m) => ({ default: m.ProjectSidebar }))
);
const AsideExamples = lazy(() =>
  import("@features/examples/components/aside").then((m) => ({ default: m.AsideExamples }))
);
const ExamplesWithPadding = lazy(() =>
  import("@overcore/examples").then((m) => ({ default: m.ExamplesWithPadding }))
);

export function ProjectPage() {
  const { t } = useTranslation(["projects", "sidebar"]);
  const { projectId } = useParams<{ projectId: string }>();
  const [searchParams] = useSearchParams();
  const isLocalProject = searchParams.get("local") === "true";

  const { queryProjectDetails } = useQueryProjectDetails();
  const { data: localProject, isPending: isLocalPending } = useQueryLocalProject(
    isLocalProject ? projectId ?? null : null
  );

  const isLoading = isLocalProject ? isLocalPending : queryProjectDetails.isPending;
  const projectName = isLocalProject 
    ? localProject?.name 
    : queryProjectDetails.data?.name;

  return (
    <Shell
      sidebar={
        <Suspense fallback={<SimpleFallback />}>
          <ProjectSidebar />
        </Suspense>
      }
      aside={
        <Suspense fallback={<SimpleFallback />}>
          <AsideExamples />
        </Suspense>
      }
      sidebarHeader={{
        title: projectName ?? t("projects:untitledProject"),
        subtitle: "Overcore",
        titleLoading: isLoading,
        menu: projectId ? (
          <ProjectMenu 
            projectId={projectId} 
            projectName={projectName}
            isLocalProject={isLocalProject}
          />
        ) : null,
      }}
    >
      <Suspense fallback={<SimpleFallback />}>
        <ExamplesWithPadding />
      </Suspense>
    </Shell>
  );
}
