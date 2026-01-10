import { Box, Button, Container, Text, Title, Stack } from "@mantine/core";
import { IconArrowRight } from "@tabler/icons-react";
import { motion } from "framer-motion";

const APP_URL = import.meta.env.VITE_APP_URL ?? "https://app.overcore.dev";

export function CTA() {
  return (
    <Box
      component="section"
      py={100}
      style={{
        background: "linear-gradient(180deg, light-dark(var(--mantine-color-gray-0), var(--mantine-color-dark-9)) 0%, light-dark(var(--mantine-color-gray-1), var(--mantine-color-dark-8)) 100%)",
      }}
    >
      <Container size="sm">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          viewport={{ once: true }}
        >
          <Stack align="center" gap="xl">
            <Title order={2} ta="center">
              Stop editing JSON.{" "}
              <Text
                component="span"
                inherit
                variant="gradient"
                gradient={{ from: "blue", to: "cyan", deg: 90 }}
              >
                Start building.
              </Text>
            </Title>

            <Text size="lg" c="dimmed" ta="center" maw={500}>
              Free to use. No credit card required. Your themes, your pages, your
              control.
            </Text>

            <Button
              component="a"
              href={APP_URL}
              size="xl"
              variant="gradient"
              gradient={{ from: "blue", to: "cyan", deg: 90 }}
              rightSection={<IconArrowRight size={20} />}
              radius="xl"
            >
              Open Overcore
            </Button>
          </Stack>
        </motion.div>
      </Container>
    </Box>
  );
}
