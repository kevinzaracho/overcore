import { Group, Loader, Text } from "@mantine/core";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { useQuerySessionUser } from "@components/layout/sidebar/useQuerySessionUser";
import { apiPost } from "@lib/api/api-client";

const landingUrl = import.meta.env.VITE_LANDING_URL || "https://overcore.dev";

export function LogoutTitle() {
  const { t } = useTranslation("account");

  const { querySessionUser } = useQuerySessionUser();

  useQuery({
    queryKey: ["logout", querySessionUser.data],
    queryFn: async ({ signal }) => {
      await apiPost("/auth/logout", undefined, { signal });

      // Clear guest mode flags to prevent guard from keeping user in app
      localStorage.removeItem("overcore:guest-mode");
      localStorage.removeItem("overcore:guest-visited");

      // Redirect immediately to landing page review form
      // Use replace to prevent back button issues
      window.location.replace(`${landingUrl}/review`);
    },
  });

  return (
    <Group gap={"xs"}>
      <Loader color="red" size={"xs"} />

      <Text inherit>{t("signingOut")}</Text>
    </Group>
  );
}
