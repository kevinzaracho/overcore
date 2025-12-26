import { Center, Stack, Text, Paper, Button } from "@mantine/core";
import { IconHome } from "@tabler/icons-react";

export function NotFoundPage() {
  return (
    <Center h="100vh">
      <Paper p="xl" withBorder>
        <Stack align="center" gap="md">
          <Text size="xl" fw={700} style={{ fontSize: "4rem", lineHeight: 1 }}>
            404
          </Text>
          <Text fw={500} size="lg">Page Not Found</Text>
          <Text c="dimmed" size="sm" ta="center">
            The preview you're looking for doesn't exist or the URL is invalid.
          </Text>
          <Button
            component="a"
            href="/"
            leftSection={<IconHome size={16} />}
            variant="light"
            mt="md"
          >
            Go Home
          </Button>
        </Stack>
      </Paper>
    </Center>
  );
}
