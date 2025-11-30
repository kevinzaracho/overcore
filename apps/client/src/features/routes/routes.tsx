import { Box } from "@mantine/core";
import { Navigate, Outlet, Route, Routes } from "react-router";
import { AuthEasyLogin } from "../auth/AuthEasyLogin";
import { AuthForgotPassword } from "../auth/AuthForgotPassword";
import { AuthIndex } from "../auth/AuthIndex";
import { AuthLayout } from "../auth/AuthLayout";
import { AuthLogin } from "../auth/AuthLogin";
import { AuthNew } from "../auth/AuthNew";
import { AuthNewConfirm } from "../auth/AuthNewConfirm";
import { AuthResetPassword } from "../auth/AuthResetPassword";
import { OnlyGuest } from "../auth/only-guest";
import { OnlyLogged } from "../auth/only-logged";
import { TermsOrPrivacy } from "../auth/TermsOrPrivacy";
import { ThemeEditorSidebar } from "../editor/theme/ThemeEditorSidebar";
import { AsideExamples } from "../examples/aside";
import { Examples } from "../examples/examples";
import { ProviderMantine } from "../mantine/provider";
import { ProjectSidebar } from "../projects/ProjectSidebar";
import { Shell } from "../shell/Shell";
import { StartSidebar } from "../start/StartSidebar";

export function RoutesProvider() {
  return (
    <Routes>
      <Route
        path="/terms"
        element={
          <ProviderMantine>
            <TermsOrPrivacy toLoad="terms" fullPage />
          </ProviderMantine>
        }
      />

      <Route
        path="/privacy"
        element={
          <ProviderMantine>
            <TermsOrPrivacy toLoad="privacy" fullPage />
          </ProviderMantine>
        }
      />

      <Route
        element={
          <ProviderMantine>
            <OnlyGuest>
              <AuthLayout />
            </OnlyGuest>
          </ProviderMantine>
        }
      >
        <Route path="/auth" element={<AuthIndex />} />

        <Route path="/auth/continue" element={<AuthEasyLogin />} />

        <Route path="/auth/new" element={<AuthNew />} />

        <Route path="/auth/login" element={<AuthLogin />} />

        <Route path="/auth/forgot-password" element={<AuthForgotPassword />} />

        <Route path="/auth/reset-password" element={<AuthResetPassword />} />

        <Route path="/auth/new/confirm" element={<AuthNewConfirm />} />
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
            <Shell sidebar={<StartSidebar />} aside={<AsideExamples />}>
              <Box p={"md"}>
                <Examples />
              </Box>
            </Shell>
          }
        />

        <Route path="/project/:projectId">
          <Route
            index
            element={
              <Shell sidebar={<ProjectSidebar />} aside={<AsideExamples />}>
                <Box p={"md"}>
                  <Examples />
                </Box>
              </Shell>
            }
          />

          <Route
            path="editor/theme/:themeId"
            element={
              <Shell sidebar={<ThemeEditorSidebar />} aside={<AsideExamples />}>
                <Box p={"md"}>
                  <Examples />
                </Box>
              </Shell>
            }
          />
        </Route>

        <Route path="*" element={<Navigate to={"/"} replace />} />
      </Route>
    </Routes>
  );
}
