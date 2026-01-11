/**
 * CTA Section Widget
 * 
 * Call-to-action section at the bottom of the landing page.
 */

import { Box, Button, Container, Text, Title, Stack } from "@mantine/core";
import { IconArrowRight } from "@tabler/icons-react";
import { motion } from "framer-motion";
import { APP_URL } from "@/shared/config";

export function CTASection() {
  return (
    <Box
      component="section"
      py={100}
      bg="light-dark(var(--mantine-color-gray-0), var(--mantine-color-dark-9))"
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
              Stop wiring UI by hand.{" "}
              <Text
                component="span"
                inherit
                variant="gradient"
              >
                Start shipping visually.
              </Text>
            </Title>

            <Text size="lg" c="dimmed" ta="center" maw={500}>
              Free to start. No credit card required. Full control over your
              Mantine themes and pages.
            </Text>

            <Button
              component="a"
              href={APP_URL}
              size="xl"
              variant="gradient"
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
