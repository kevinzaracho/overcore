import { Box, Center, Loader } from "@mantine/core";
import { Suspense, lazy } from "react";
import { Outlet, Route, Routes } from "react-router";
import { OnlyGuest } from "../auth/only-guest";
import { OnlyLogged } from "../auth/only-logged";
import { ProviderMantine } from "../mantine/provider";

const NotFound = lazy(() =>
  import("../core/NotFound").then((m) => ({ default: m.NotFound }))
);

// Lazy loaded components for code splitting
const AuthLayout = lazy(() =>
  import("../auth/AuthLayout").then((m) => ({ default: m.AuthLayout }))
);
const AuthIndex = lazy(() =>
  import("../auth/AuthIndex").then((m) => ({ default: m.AuthIndex }))
);
const AuthEasyLogin = lazy(() =>
  import("../auth/AuthEasyLogin").then((m) => ({ default: m.AuthEasyLogin }))
);
const AuthNew = lazy(() =>
  import("../auth/AuthNew").then((m) => ({ default: m.AuthNew }))
);
const AuthLogin = lazy(() =>
  import("../auth/AuthLogin").then((m) => ({ default: m.AuthLogin }))
);
const AuthForgotPassword = lazy(() =>
  import("../auth/AuthForgotPassword").then((m) => ({
    default: m.AuthForgotPassword,
  }))
);
const AuthResetPassword = lazy(() =>
  import("../auth/AuthResetPassword").then((m) => ({
    default: m.AuthResetPassword,
  }))
);
const AuthNewConfirm = lazy(() =>
  import("../auth/AuthNewConfirm").then((m) => ({ default: m.AuthNewConfirm }))
);
const TermsOrPrivacy = lazy(() =>
  import("../auth/TermsOrPrivacy").then((m) => ({ default: m.TermsOrPrivacy }))
);

const Shell = lazy(() =>
  import("../shell/Shell").then((m) => ({ default: m.Shell }))
);
const StartSidebar = lazy(() =>
  import("../start/StartSidebar").then((m) => ({ default: m.StartSidebar }))
);
const ProjectSidebar = lazy(() =>
  import("../projects/ProjectSidebar").then((m) => ({
    default: m.ProjectSidebar,
  }))
);
const ThemeEditorSidebar = lazy(() =>
  import("../editor/theme/ThemeEditorSidebar").then((m) => ({
    default: m.ThemeEditorSidebar,
  }))
);
const PageEditorLayout = lazy(() =>
  import("../editor/page/PageEditor").then((m) => ({
    default: m.PageEditorLayout,
  }))
);
const AsideExamples = lazy(() =>
  import("../examples/aside").then((m) => ({ default: m.AsideExamples }))
);
const Examples = lazy(() =>
  import("../examples/examples").then((m) => ({ default: m.Examples }))
);

function PageLoader() {
  return (
    <Center h="100vh" w="100%">
      <Loader size="lg" />
    </Center>
  );
}

function SuspenseWrapper({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<PageLoader />}>{children}</Suspense>;
}

export function RoutesProvider() {
  return (
    <Routes>
      <Route
        path="/terms"
        element={
          <ProviderMantine>
            <SuspenseWrapper>
              <TermsOrPrivacy toLoad="terms" fullPage />
            </SuspenseWrapper>
          </ProviderMantine>
        }
      />

      <Route
        path="/privacy"
        element={
          <ProviderMantine>
            <SuspenseWrapper>
              <TermsOrPrivacy toLoad="privacy" fullPage />
            </SuspenseWrapper>
          </ProviderMantine>
        }
      />

      <Route
        element={
          <ProviderMantine>
            <OnlyGuest>
              <SuspenseWrapper>
                <AuthLayout />
              </SuspenseWrapper>
            </OnlyGuest>
          </ProviderMantine>
        }
      >
        <Route
          path="/auth"
          element={
            <SuspenseWrapper>
              <AuthIndex />
            </SuspenseWrapper>
          }
        />

        <Route
          path="/auth/continue"
          element={
            <SuspenseWrapper>
              <AuthEasyLogin />
            </SuspenseWrapper>
          }
        />

        <Route
          path="/auth/new"
          element={
            <SuspenseWrapper>
              <AuthNew />
            </SuspenseWrapper>
          }
        />

        <Route
          path="/auth/login"
          element={
            <SuspenseWrapper>
              <AuthLogin />
            </SuspenseWrapper>
          }
        />

        <Route
          path="/auth/forgot-password"
          element={
            <SuspenseWrapper>
              <AuthForgotPassword />
            </SuspenseWrapper>
          }
        />

        <Route
          path="/auth/reset-password"
          element={
            <SuspenseWrapper>
              <AuthResetPassword />
            </SuspenseWrapper>
          }
        />

        <Route
          path="/auth/new/confirm"
          element={
            <SuspenseWrapper>
              <AuthNewConfirm />
            </SuspenseWrapper>
          }
        />
      </Route>

      <Route
        element={
          <ProviderMantine>
            <OnlyLogged>
              <Outlet />
            </OnlyLogged>
          </ProviderMantine>
        }
      >
        <Route
          path="/"
          element={
            <SuspenseWrapper>
              <Shell sidebar={<StartSidebar />} aside={<AsideExamples />}>
                <Box p={"md"}>
                  <Examples />
                </Box>
              </Shell>
            </SuspenseWrapper>
          }
        />

        <Route path="/project/:projectId">
          <Route
            index
            element={
              <SuspenseWrapper>
                <Shell sidebar={<ProjectSidebar />} aside={<AsideExamples />}>
                  <Box p={"md"}>
                    <Examples />
                  </Box>
                </Shell>
              </SuspenseWrapper>
            }
          />

          <Route
            path="editor/theme/:themeId"
            element={
              <SuspenseWrapper>
                <Shell
                  sidebar={<ThemeEditorSidebar />}
                  aside={<AsideExamples />}
                >
                  <Box p={"md"}>
                    <Examples />
                  </Box>
                </Shell>
              </SuspenseWrapper>
            }
          />

          <Route
            path="page/:pageId"
            element={
              <SuspenseWrapper>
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
