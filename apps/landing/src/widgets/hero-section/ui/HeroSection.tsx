/**
 * Hero Section Widget
 *
 * Main hero section with animated background and centered content.
 * Inspired by AuthLayout design with ExamplesBackground.
 */

import { APP_URL } from "@/shared/config";
import {
  alpha,
  Badge,
  Box,
  Button,
  darken,
  Paper,
  Stack,
  Text,
  Title,
  useComputedColorScheme,
} from "@mantine/core";
import { ExamplesBackground } from "@overcore/examples";
import { IconArrowDown, IconArrowRight } from "@tabler/icons-react";
import { motion } from "framer-motion";

export function HeroSection() {
  const scheme = useComputedColorScheme("dark", {
    getInitialValueInEffect: false,
  });

  return (
    <Box
      component="section"
      pos="relative"
      w="100%"
      h="100dvh"
      mih={600}
    >
      {/* Background Container - Sticky */}
      <Box
        pos="sticky"
        top={0}
        left={0}
        w="100%"
        h="100dvh"
        mih={600}
        style={{
          zIndex: 0,
        }}
      >
        {/* Animated Examples Background */}
        <ExamplesBackground />

        {/* Gradient Overlay */}
        <Box
          pos="absolute"
          top={0}
          left={0}
          w="100%"
          h="100%"
          style={(theme) => ({
            overflow: "hidden",
            transform: "translateZ(0px)",
            backgroundImage: `linear-gradient(${
              theme.defaultGradient?.deg ?? 45
            }deg, ${darken(
              alpha(
                theme.colors[theme.defaultGradient?.from ?? "blue"]?.[
                  scheme === "light" ? 3 : 9
                ] ?? "#000",
                0.75
              ),
              0.5
            )} 0%, ${darken(
              alpha(
                theme.colors[theme.defaultGradient?.to ?? "cyan"]?.[
                  scheme === "light" ? 3 : 9
                ] ?? "#000",
                0.75
              ),
              0.5
            )} 100%)`,
          })}
        />
      </Box>

      {/* Centered Content */}
      <Box
        pos="absolute"
        top={0}
        left={0}
        w="100%"
        h="100%"
        display="grid"
        style={{ zIndex: 1 }}
      >
        <Stack
          p={{ base: "md", md: "xl" }}
          justify="center"
          align="center"
          w="100%"
          h="100%"
        >
          <Paper p={{ base: "lg", md: "xl" }} shadow="xl" maw={500} w="100%">
            <Stack gap="lg" align="center">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
              >
                <Badge variant="gradient" size="lg" radius="xl" px="md">
                  Visual Design System Editor
                </Badge>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
              >
                <Title order={1} ta="center" fz={{ base: 32, sm: 40, md: 48 }}>
                  Design systems{" "}
                  <Text component="span" inherit variant="gradient">
                    you can see.
                  </Text>
                </Title>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
              >
                <Text size="lg" c="dimmed" ta="center">
                  Visual editor for Mantine. Build themes, construct pages, and
                  ship production-ready UI — all from a visual workspace.
                </Text>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.3 }}
                style={{ width: "100%" }}
              >
                <Stack gap="md" pt="md">
                  <Button
                    component="a"
                    href={APP_URL}
                    size="lg"
                    variant="gradient"
                    rightSection={<IconArrowRight size={"1.25rem"} />}
                    fullWidth
                  >
                    Start Building
                  </Button>
                </Stack>
              </motion.div>
            </Stack>
          </Paper>

          {/* See Playground button outside Paper, at bottom */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
            style={{ position: "absolute", bottom: "2rem" }}
          >
            <Button
              variant="default"
              size="lg"
              leftSection={<IconArrowDown size={"1.25rem"} />}
              onClick={() => {
                document
                  .getElementById("demo")
                  ?.scrollIntoView({ behavior: "smooth" });
              }}
            >
              See Playground
            </Button>
          </motion.div>
        </Stack>
      </Box>
    </Box>
  );
}
