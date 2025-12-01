import { Button, Center, Stack, Text, Title } from "@mantine/core";
import { IconArrowLeft, IconError404 } from "@tabler/icons-react";
import { Link } from "react-router";

export function NotFound() {
  return (
    <Center h="100vh">
      <Stack align="center" gap="lg">
        <IconError404 size={120} stroke={1} color="var(--mantine-color-dimmed)" />
        
        <Stack align="center" gap="xs">
          <Title order={2}>Page not found</Title>
          <Text c="dimmed" ta="center" maw={400}>
            The page you are looking for doesn't exist or has been moved.
          </Text>
        </Stack>

        <Button
          component={Link}
          to="/"
          leftSection={<IconArrowLeft size="1rem" />}
          variant="light"
        >
          Back to home
        </Button>
      </Stack>
    </Center>
  );
}
