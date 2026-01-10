import {
  Badge,
  Box,
  Button,
  Center,
  Container,
  Group,
  Paper,
  Skeleton,
  Stack,
  Text,
  Title,
} from "@mantine/core";
import { IconArrowDown, IconArrowRight } from "@tabler/icons-react";
import { motion } from "framer-motion";

const APP_URL = import.meta.env.VITE_APP_URL ?? "https://app.overcore.dev";

export function Hero() {
  return (
    <Box
      component="section"
      py={120}
      style={{
        background:
          "linear-gradient(180deg, light-dark(var(--mantine-color-gray-0), var(--mantine-color-dark-8)) 0%, light-dark(var(--mantine-color-gray-1), var(--mantine-color-dark-9)) 100%)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <Container size="lg">
        <Stack align="center" gap="xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Badge
              variant="gradient"
              gradient={{ from: "blue", to: "cyan" }}
              size="lg"
              radius="xl"
              px="md"
            >
              Visual Design System Editor
            </Badge>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <Title order={1} ta="center" fz={{ base: 36, sm: 48, md: 56 }}>
              Design systems{" "}
              <Text
                component="span"
                inherit
                variant="gradient"
                gradient={{ from: "blue", to: "cyan", deg: 90 }}
              >
                you can see.
              </Text>
            </Title>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <Text size="xl" c="dimmed" ta="center" maw={600}>
              Visual editor for Mantine. Build themes, construct pages, and ship
              production-ready UI — all from a visual workspace.
            </Text>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <Group gap="md" justify="center">
              <Button
                component="a"
                href={APP_URL}
                size="xl"
                variant="gradient"
                gradient={{ from: "blue", to: "cyan", deg: 90 }}
                rightSection={<IconArrowRight size={20} />}
                radius="xl"
              >
                Start Building
              </Button>
              <Button
                size="xl"
                variant="default"
                leftSection={<IconArrowDown size={20} />}
                radius="xl"
                onClick={() => {
                  document
                    .getElementById("demo")
                    ?.scrollIntoView({ behavior: "smooth" });
                }}
              >
                Playground
              </Button>
            </Group>
          </motion.div>

          {/* Editor Mockup using Mantine components */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.4 }}
            style={{ width: "100%", maxWidth: 900 }}
          >
            <Paper
              radius="lg"
              p={0}
              mt="xl"
              style={{
                overflow: "hidden",
                border:
                  "1px solid light-dark(var(--mantine-color-gray-3), var(--mantine-color-dark-4))",
              }}
            >
              {/* Browser Chrome */}
              <Group
                gap="xs"
                px="md"
                py="sm"
                bg="light-dark(var(--mantine-color-gray-1), var(--mantine-color-dark-7))"
                style={{
                  borderBottom:
                    "1px solid light-dark(var(--mantine-color-gray-3), var(--mantine-color-dark-5))",
                }}
              >
                <Group gap={6}>
                  <Box
                    w={12}
                    h={12}
                    bg="red.6"
                    style={{ borderRadius: "50%" }}
                  />
                  <Box
                    w={12}
                    h={12}
                    bg="yellow.6"
                    style={{ borderRadius: "50%" }}
                  />
                  <Box
                    w={12}
                    h={12}
                    bg="green.6"
                    style={{ borderRadius: "50%" }}
                  />
                </Group>
                <Center
                  mx="auto"
                  px="lg"
                  py={4}
                  bg="light-dark(var(--mantine-color-gray-2), var(--mantine-color-dark-6))"
                  style={{ borderRadius: "var(--mantine-radius-sm)" }}
                >
                  <Text size="xs" c="dimmed">
                    app.overcore.dev
                  </Text>
                </Center>
              </Group>

              {/* Editor Layout */}
              <Group gap={0} align="stretch" wrap="nowrap" h={300}>
                {/* Sidebar */}
                <Stack
                  gap="xs"
                  p="sm"
                  w={60}
                  bg="light-dark(var(--mantine-color-gray-1), var(--mantine-color-dark-8))"
                  style={{
                    borderRight:
                      "1px solid light-dark(var(--mantine-color-gray-3), var(--mantine-color-dark-5))",
                  }}
                >
                  <Skeleton w={40} h={40} radius="md" animate={false} />
                  <Skeleton w={40} h={40} radius="md" animate={false} />
                  <Skeleton w={40} h={40} radius="md" animate={false} />
                  <Skeleton w={40} h={40} radius="md" animate={false} />
                </Stack>

                {/* Main Canvas */}
                <Box
                  flex={1}
                  p="md"
                  bg="light-dark(var(--mantine-color-gray-0), var(--mantine-color-dark-7))"
                >
                  <Stack gap="md" h="100%">
                    {/* Toolbar */}
                    <Group gap="xs">
                      <Skeleton w={80} h={28} radius="sm" animate={false} />
                      <Skeleton w={80} h={28} radius="sm" animate={false} />
                      <Skeleton w={80} h={28} radius="sm" animate={false} />
                    </Group>

                    {/* Canvas Content - Card Preview */}
                    <Paper
                      p="lg"
                      radius="md"
                      bg="light-dark(var(--mantine-color-gray-1), var(--mantine-color-dark-6))"
                      flex={1}
                    >
                      <Stack gap="sm">
                        <Skeleton w="60%" h={20} radius="sm" animate={false} />
                        <Skeleton w="80%" h={14} radius="sm" animate={false} />
                        <Skeleton w="70%" h={14} radius="sm" animate={false} />
                        <Group gap="xs" mt="md">
                          <Box
                            px="md"
                            py={6}
                            style={{
                              borderRadius: "var(--mantine-radius-xl)",
                              background:
                                "linear-gradient(90deg, var(--mantine-color-blue-6), var(--mantine-color-cyan-6))",
                            }}
                          >
                            <Skeleton
                              w={50}
                              h={14}
                              radius="sm"
                              animate={false}
                            />
                          </Box>
                          <Skeleton w={80} h={28} radius="xl" animate={false} />
                        </Group>
                      </Stack>
                    </Paper>
                  </Stack>
                </Box>

                {/* Inspector */}
                <Stack
                  gap="sm"
                  p="md"
                  w={180}
                  bg="light-dark(var(--mantine-color-gray-1), var(--mantine-color-dark-8))"
                  style={{
                    borderLeft:
                      "1px solid light-dark(var(--mantine-color-gray-3), var(--mantine-color-dark-5))",
                  }}
                >
                  <Skeleton w="100%" h={16} radius="sm" animate={false} />
                  <Skeleton w="100%" h={32} radius="sm" animate={false} />
                  <Skeleton w="100%" h={32} radius="sm" animate={false} />
                  <Skeleton w="100%" h={32} radius="sm" animate={false} />
                  <Group gap={6} mt="xs">
                    <Box
                      w={24}
                      h={24}
                      bg="blue.6"
                      style={{ borderRadius: 4 }}
                    />
                    <Box
                      w={24}
                      h={24}
                      bg="green.6"
                      style={{ borderRadius: 4 }}
                    />
                    <Box
                      w={24}
                      h={24}
                      bg="yellow.6"
                      style={{ borderRadius: 4 }}
                    />
                    <Box w={24} h={24} bg="red.6" style={{ borderRadius: 4 }} />
                    <Box
                      w={24}
                      h={24}
                      bg="grape.6"
                      style={{ borderRadius: 4 }}
                    />
                  </Group>
                </Stack>
              </Group>
            </Paper>
          </motion.div>
        </Stack>
      </Container>
    </Box>
  );
}
