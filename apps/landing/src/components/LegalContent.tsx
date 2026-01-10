import { Stack, Skeleton, Text, Anchor, Group } from "@mantine/core";
import { IconExternalLink } from "@tabler/icons-react";

const APP_URL = import.meta.env.VITE_APP_URL ?? "https://app.overcore.dev";

interface LegalContentProps {
  type: "terms" | "privacy";
}

export function LegalContent({ type }: LegalContentProps) {
  const url = type === "terms" ? `${APP_URL}/terms` : `${APP_URL}/privacy`;
  const title = type === "terms" ? "Terms of Service" : "Privacy Policy";

  return (
    <Stack gap="md">
      <Anchor href={url} target="_blank" rel="noopener noreferrer">
        <Group gap="xs">
          <Text inherit>Open {title} in full page</Text>
          <IconExternalLink size="1rem" />
        </Group>
      </Anchor>

      <Text size="sm" c="dimmed">
        Please visit the full page to read our complete {title.toLowerCase()}.
      </Text>

      <Stack gap="xs">
        {Array.from({ length: 8 }).map((_, i) => (
          <Skeleton key={i} h="1.2rem" w={`${80 - i * 5}%`} />
        ))}
      </Stack>
    </Stack>
  );
}
