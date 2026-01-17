/**
 * StartPage - Complete page component for the home/start page
 *
 * Combines the Shell with StartSidebar and the new MainMenu header.
 */

import { lazy, Suspense } from "react";
import { useTranslation } from "react-i18next";
import { Shell } from "@components/layout/shell/Shell";
import { MainMenu } from "@components/layout/sidebar";
import { useQuerySessionUser } from "@components/layout/sidebar/useQuerySessionUser";
import { SimpleFallback } from "@components/common/loader/SimpleFallback";

const StartSidebar = lazy(() =>
  import("./StartSidebar").then((m) => ({ default: m.StartSidebar }))
);
const AsideExamples = lazy(() =>
  import("@features/examples/components/aside").then((m) => ({
    default: m.AsideExamples,
  }))
);
const ExamplesWithPadding = lazy(() =>
  import("@overcore/examples").then((m) => ({ default: m.ExamplesWithPadding }))
);

export function StartPage() {
  const { t } = useTranslation("sidebar");
  const { querySessionUser } = useQuerySessionUser();

  const username = querySessionUser.data?.username ?? t("notLoggedIn");

  return (
    <Shell
      sidebar={
        <Suspense fallback={<SimpleFallback />}>
          <StartSidebar />
        </Suspense>
      }
      aside={
        <Suspense fallback={<SimpleFallback />}>
          <AsideExamples />
        </Suspense>
      }
      sidebarHeader={{
        subtitle: "Overcore",
        title: t("homeOf", { username }),
        subtitleLoading: querySessionUser.isPending,
        menu: <MainMenu />,
      }}
    >
      <Suspense fallback={<SimpleFallback />}>
        <ExamplesWithPadding />
      </Suspense>
    </Shell>
  );
}
