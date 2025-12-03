import { Suspense } from "react";
import { useParams, useSearchParams } from "react-router";
import { Center, Text, Stack, ThemeIcon } from "@mantine/core";
import { IconArchive } from "@tabler/icons-react";
import { listComponents } from "../list";
import { NoneSelected } from "./none-selected";

// Placeholder for legacy view feature
function LegacyViewPlaceholder() {
  return (
    <Center h="100%">
      <Stack align="center" gap="xs">
        <ThemeIcon size="xl" variant="light" color="gray">
          <IconArchive size="1.5rem" />
        </ThemeIcon>
        <Text c="dimmed" size="sm">Legacy view feature (archived)</Text>
      </Stack>
    </Center>
  );
}

export function MainComponents() {
  const [searchParams] = useSearchParams();

  const params = useParams();

  if (searchParams.has("view")) {
    return <LegacyViewPlaceholder />;
  }

  if (!params.id) {
    return <NoneSelected />;
  }

  const Component = listComponents[params.id as keyof typeof listComponents];

  if (!Component) {
    return <NoneSelected />;
  }

  return (
    <Suspense fallback={<></>}>
      <Component.Main />
    </Suspense>
  );
}
