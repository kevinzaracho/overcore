/**
 * ThemeEditorPage - Complete page component for the theme editor
 * 
 * Combines the Shell with ThemeEditorSidebar and the new ThemeEditorMenu header.
 */

import { lazy, Suspense } from "react";
import { useParams, useSearchParams } from "react-router";
import { useTranslation } from "react-i18next";
import { Shell } from "@components/layout/shell/Shell";
import { ThemeEditorMenu } from "@components/layout/sidebar";
import { useQueryProjectDetails } from "@features/projects/api/queryProjectDetails";
import { useQueryThemeEditor } from "./hooks/useQueryThemeEditor";
import { useQueryLocalTheme, useQueryLocalProject } from "@lib/storage";
import { SimpleFallback } from "@components/common/loader/SimpleFallback";

const ThemeEditorSidebar = lazy(() =>
  import("./ThemeEditorSidebar").then((m) => ({ default: m.ThemeEditorSidebar }))
);
const AsideExamples = lazy(() =>
  import("@features/examples/components/aside").then((m) => ({ default: m.AsideExamples }))
);
const ExamplesWithPadding = lazy(() =>
  import("@overcore/examples").then((m) => ({ default: m.ExamplesWithPadding }))
);

export function ThemeEditorPage() {
  const { t } = useTranslation(["editor", "sidebar", "projects"]);
  const { projectId, themeId } = useParams<{ projectId: string; themeId: string }>();
  const [searchParams] = useSearchParams();
  const isLocalProject = searchParams.get("local") === "true";

  const { queryProjectDetails } = useQueryProjectDetails();
  const { data: localProject } = useQueryLocalProject(
    isLocalProject && projectId ? projectId : null
  );
  const { data: localTheme, isPending: isLocalThemePending } = useQueryLocalTheme(
    isLocalProject && projectId ? projectId : null,
    isLocalProject && themeId ? themeId : null
  );

  // For server themes, we need to query the theme editor
  const { queryThemeEditor } = useQueryThemeEditor({
    themeId: isLocalProject ? undefined : themeId,
  });

  const projectName = isLocalProject 
    ? (localProject?.name ?? t("projects:untitledProject"))
    : (queryProjectDetails.data?.name ?? t("projects:untitledProject"));
  const themeName = isLocalProject 
    ? localTheme?.name 
    : queryThemeEditor.data?.name;
  const isThemeLoading = isLocalProject ? isLocalThemePending : queryThemeEditor.isPending;

  return (
    <Shell
      sidebar={
        <Suspense fallback={<SimpleFallback />}>
          <ThemeEditorSidebar />
        </Suspense>
      }
      aside={
        <Suspense fallback={<SimpleFallback />}>
          <AsideExamples />
        </Suspense>
      }
      sidebarHeader={{
        title: themeName ?? t("editor:untitledTheme"),
        subtitle: projectName,
        titleLoading: isThemeLoading,
        subtitleLoading: queryProjectDetails.isPending,
        menu: projectId && themeId ? (
          <ThemeEditorMenu 
            projectId={projectId}
            themeId={themeId}
            themeName={themeName ?? ""}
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
