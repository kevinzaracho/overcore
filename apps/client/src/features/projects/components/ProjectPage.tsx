/**
 * ProjectPage - Complete page component for the project view
 *
 * - Shows home page preview if project has a homePageId set
 * - Shows specific page preview via ?preview=pageId query param
 * - Falls back to ExamplesWithPadding if no home page is set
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
const PagePreview = lazy(() =>
  import("@features/pages/components/PagePreview").then((m) => ({ default: m.PagePreview }))
);

export function ProjectPage() {
  const { t } = useTranslation(["projects", "sidebar"]);
  const { projectId } = useParams<{ projectId: string }>();
  const [searchParams] = useSearchParams();
  const isLocalProject = searchParams.get("local") === "true";
  const previewPageId = searchParams.get("preview");

  const { queryProjectDetails } = useQueryProjectDetails();
  const { data: localProject, isPending: isLocalPending } = useQueryLocalProject(
    isLocalProject ? projectId ?? null : null
  );

  const isLoading = isLocalProject ? isLocalPending : queryProjectDetails.isPending;
  const projectName = isLocalProject
    ? localProject?.name
    : queryProjectDetails.data?.name;

  // Determine which page to preview
  const homePageId = queryProjectDetails.data?.homePageId ?? null;
  const activePreviewId = previewPageId ?? homePageId;

  return (
    <Shell
      sidebar={
        <Suspense fallback={<SimpleFallback />}>
          <ProjectSidebar />
        </Suspense>
      }
      aside={
        activePreviewId ? undefined : (
          <Suspense fallback={<SimpleFallback />}>
            <AsideExamples />
          </Suspense>
        )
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
      {activePreviewId ? (
        <Suspense fallback={<SimpleFallback />}>
          <PagePreview pageId={activePreviewId} />
        </Suspense>
      ) : (
        <Suspense fallback={<SimpleFallback />}>
          <ExamplesWithPadding />
        </Suspense>
      )}
    </Shell>
  );
}
