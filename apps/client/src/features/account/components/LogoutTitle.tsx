import { Group, Loader, Text } from "@mantine/core";
import { modals } from "@mantine/modals";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { useQueryAuthChecker } from "@features/auth/hooks/useQueryAuthChecker";
import { useQuerySessionUser } from "@components/layout/sidebar/useQuerySessionUser";
import { apiPost } from "@lib/api/api-client";

export function LogoutTitle() {
  const { t } = useTranslation("account");
  const { queryAuthChecker } = useQueryAuthChecker();

  const { querySessionUser } = useQuerySessionUser();

  useQuery({
    queryKey: ["logout", querySessionUser.data],
    queryFn: async ({ signal }) => {
      await apiPost("/auth/logout", undefined, { signal });

      await queryAuthChecker.refetch();

      modals.closeAll();
    },
  });

  return (
    <Group gap={"xs"}>
      <Loader color="red" size={"xs"} />

      <Text inherit>{t("signingOut")}</Text>
    </Group>
  );
}
