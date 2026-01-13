/**
 * Auth Skeleton
 * 
 * Full-page skeleton for auth pages (login, register, etc.)
 */

import {
  Box,
  Center,
  MantineProvider,
  Paper,
  Skeleton,
  Stack,
  useComputedColorScheme,
} from "@mantine/core";
import "@mantine/core/styles.css";

export function AuthSkeleton() {
  return (
    <MantineProvider defaultColorScheme="auto">
      <AuthSkeletonContent />
    </MantineProvider>
  );
}

function AuthSkeletonContent() {
  const scheme = useComputedColorScheme();

  return (
    <Box
      display="grid"
      pos="relative"
      w="100dvw"
      h="100dvh"
      style={{
        placeItems: "center",
        background: scheme === "dark" 
          ? "linear-gradient(135deg, var(--mantine-color-dark-9) 0%, var(--mantine-color-dark-7) 100%)"
          : "linear-gradient(135deg, var(--mantine-color-gray-1) 0%, var(--mantine-color-gray-3) 100%)",
      }}
    >
      <Center>
        <Paper
          p="xl"
          radius="lg"
          w={400}
          shadow="xl"
          style={{
            background: scheme === "dark" 
              ? "var(--mantine-color-dark-6)" 
              : "white",
          }}
        >
          <Stack gap="lg">
            {/* Logo */}
            <Center>
              <Skeleton height={48} width={200} radius="sm" />
            </Center>

            {/* Title */}
            <Skeleton height={28} width="60%" mx="auto" radius="sm" />

            {/* Form fields */}
            <Stack gap="md" mt="md">
              <Skeleton height={36} radius="sm" />
              <Skeleton height={36} radius="sm" />
            </Stack>

            {/* Button */}
            <Skeleton height={42} radius="sm" mt="sm" />

            {/* Footer links */}
            <Center>
              <Skeleton height={16} width="70%" radius="sm" />
            </Center>
          </Stack>
        </Paper>
      </Center>
    </Box>
  );
}
