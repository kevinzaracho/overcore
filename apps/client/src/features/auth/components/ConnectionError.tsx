import {
  Button,
  Center,
  Group,
  Paper,
  Stack,
  Text,
  ThemeIcon,
} from "@mantine/core";
import { IconRefresh, IconWifiOff } from "@tabler/icons-react";
import { motion } from "framer-motion";
import { useQueryClient } from "@tanstack/react-query";
import { useCallback } from "react";
import { LogoText } from "./LogoText";

export function ConnectionError() {
  const queryClient = useQueryClient();

  // Ensure the auth checker query retries without forcing a full page refresh.
  const handleRetry = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: ["auth", "checker"] });
  }, [queryClient]);

  const handleReload = useCallback(() => {
    if (typeof window !== "undefined") {
      window.location.reload();
    }
  }, []);

  return (
    <Center h="100dvh" px="lg">
      <Paper
        component={motion.div}
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 120, damping: 14 }}
        radius="lg"
        shadow="xl"
        withBorder
        p="xl"
        w="min(420px, 100%)"
      >
        <Stack gap="lg">
          <Group justify="space-between">
            <LogoText />

            <ThemeIcon
              size={"2rem"}
              radius="xl"
              variant="gradient"
              gradient={{ from: "red", to: "pink" }}
            >
              <IconWifiOff size={"1.25rem"} />
            </ThemeIcon>
          </Group>

          <Stack gap="xs">
            <Text fw={600} size="xl">
              Oops, we lost the connection
            </Text>
            <Text c="dimmed">
              We couldn't reach the server. Check your internet connection or
              try again in a few seconds.
            </Text>
          </Stack>

          <Group justify="space-between" wrap="wrap" gap="sm">
            <Button variant="subtle" color="gray" onClick={handleReload}>
              Reload page
            </Button>

            <Button
              leftSection={<IconRefresh size={18} />}
              onClick={handleRetry}
            >
              Try again
            </Button>
          </Group>
        </Stack>
      </Paper>
    </Center>
  );
}
