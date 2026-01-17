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

      // Redirect immediately to landing page review form
      // Don't refetch auth - it would trigger the auth guard redirect
      window.location.href = `${landingUrl}/review`;
    },
  });

  return (
    <Group gap={"xs"}>
      <Loader color="red" size={"xs"} />

      <Text inherit>{t("signingOut")}</Text>
    </Group>
  );
}
