import { Suspense, lazy } from "react";
import { Outlet, Route, Routes } from "react-router";
import { OnlyLogged } from "@features/auth/guards/only-logged";
import { SimpleFallback } from "@components/common/loader/SimpleFallback";
import { ShellSkeleton } from "@components/common/loader/ShellSkeleton";
import { EditorSkeleton } from "@components/common/loader/EditorSkeleton";

// Lazy load ProviderMantine to defer Mantine loading
const ProviderMantine = lazy(() =>
  import("@providers/mantine/provider").then((m) => ({ default: m.ProviderMantine }))
);

const NotFound = lazy(() =>
  import("@components/common/NotFound").then((m) => ({ default: m.NotFound }))
);

// Lazy loaded components for code splitting - Terms/Privacy pages still needed
const TermsOrPrivacy = lazy(() =>
  import("@features/auth/TermsOrPrivacy").then((m) => ({ default: m.TermsOrPrivacy }))
);

const Shell = lazy(() =>
  import("@components/layout/shell/Shell").then((m) => ({ default: m.Shell }))
);
const StartSidebar = lazy(() =>
  import("@features/start/components/StartSidebar").then((m) => ({ default: m.StartSidebar }))
);
const ProjectSidebar = lazy(() =>
  import("@features/projects/components/ProjectSidebar").then((m) => ({
    default: m.ProjectSidebar,
  }))
);
const ThemeEditorSidebar = lazy(() =>
  import("@features/editor/theme/ThemeEditorSidebar").then((m) => ({
    default: m.ThemeEditorSidebar,
  }))
);
const PageEditorLayout = lazy(() =>
  import("@features/editor/page/PageEditor").then((m) => ({
    default: m.PageEditorLayout,
  }))
);
const AsideExamples = lazy(() =>
  import("@features/examples/components/aside").then((m) => ({ default: m.AsideExamples }))
);
const ExamplesWithPadding = lazy(() =>
  import("@overcore/examples").then((m) => ({ default: m.ExamplesWithPadding }))
);

function PageLoader() {
  return <SimpleFallback />;
}

function ShellLoader() {
  return <ShellSkeleton />;
}

function EditorLoader() {
  return <EditorSkeleton />;
}

function SuspenseWrapper({ children, fallback }: { children: React.ReactNode; fallback?: React.ReactNode }) {
  return <Suspense fallback={fallback ?? <PageLoader />}>{children}</Suspense>;
}

// Wrapper that includes ProviderMantine with proper Suspense
function MantineRoute({ children, fallback }: { children: React.ReactNode; fallback?: React.ReactNode }) {
  return (
    <Suspense fallback={fallback ?? <SimpleFallback />}>
      <ProviderMantine>
        {children}
      </ProviderMantine>
    </Suspense>
  );
}

export function RoutesProvider() {
  return (
    <Routes>
      <Route
        path="/terms"
        element={
          <MantineRoute>
            <SuspenseWrapper>
              <TermsOrPrivacy toLoad="terms" fullPage />
            </SuspenseWrapper>
          </MantineRoute>
        }
      />

      <Route
        path="/privacy"
        element={
          <MantineRoute>
            <SuspenseWrapper>
              <TermsOrPrivacy toLoad="privacy" fullPage />
            </SuspenseWrapper>
          </MantineRoute>
        }
      />



      <Route
        element={
          <MantineRoute fallback={<ShellLoader />}>
            <OnlyLogged>
              <Outlet />
            </OnlyLogged>
          </MantineRoute>
        }
      >
        <Route
          path="/"
          element={
            <SuspenseWrapper fallback={<ShellLoader />}>
              <Shell sidebar={<StartSidebar />} aside={<AsideExamples />}>
                <ExamplesWithPadding />
              </Shell>
            </SuspenseWrapper>
          }
        />

        <Route path="/project/:projectId">
          <Route
            index
            element={
              <SuspenseWrapper fallback={<ShellLoader />}>
                <Shell sidebar={<ProjectSidebar />} aside={<AsideExamples />}>
                  <ExamplesWithPadding />
                </Shell>
              </SuspenseWrapper>
            }
          />

          <Route
            path="editor/theme/:themeId"
            element={
              <SuspenseWrapper fallback={<ShellLoader />}>
                <Shell
                  sidebar={<ThemeEditorSidebar />}
                  aside={<AsideExamples />}
                >
                  <ExamplesWithPadding />
                </Shell>
              </SuspenseWrapper>
            }
          />

          <Route
            path="page/:pageId"
            element={
              <SuspenseWrapper fallback={<EditorLoader />}>
                <PageEditorLayout />
              </SuspenseWrapper>
            }
          />
        </Route>

        <Route
          path="*"
          element={
            <SuspenseWrapper>
              <NotFound />
            </SuspenseWrapper>
          }
        />
      </Route>
    </Routes>
  );
}
