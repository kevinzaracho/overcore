import { Group, Loader, Stack, Text, ThemeIcon } from "@mantine/core";
import { IconColorSwatch } from "@tabler/icons-react";
import { useQueryProjectDetails } from "../api/queryProjectDetails";
import { useQueryThemes } from "../api/queryThemes";
import { ThemeCreate } from "./ThemeCreate";
import { ThemesList } from "./ThemesList";
import { isOwner } from "@shared/roles";

export function Themes() {
  const { queryProjectDetails } = useQueryProjectDetails();

  const { queryThemes } = useQueryThemes({
    projectId: queryProjectDetails.data?.projectId ?? "",
  });

  return (
    <Stack gap={"xs"}>
      <Group justify="space-between">
        <Group gap={"xs"}>
          <ThemeIcon variant="transparent" size={"md"}>
            <IconColorSwatch size={"1rem"} />
          </ThemeIcon>

          <Text size="sm" fw={"bold"}>
            Themes
          </Text>
        </Group>

        <Group gap={"xs"}>
          {queryThemes.isPending || queryThemes.isRefetching ? (
            <Loader size={"xs"} />
          ) : null}

          {isOwner(queryProjectDetails.data?.yourRole) ? (
            <ThemeCreate />
          ) : null}
        </Group>
      </Group>

      <ThemesList projectId={queryProjectDetails.data?.projectId ?? ""} />
    </Stack>
  );
}
