import { Group, Loader, Text } from "@mantine/core";
import { modals } from "@mantine/modals";
import { useQuery } from "@tanstack/react-query";
import { useQueryAuthChecker } from "../auth/useQueryAuthChecker";
import { useQuerySessionUser } from "../sidebar/useQuerySessionUser";
import { apiPost } from "../utils/api-client";

export function LogoutTitle() {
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

      <Text inherit>Signing out...</Text>
    </Group>
  );
}
