/**
 * Features Section Widget
 * 
 * Displays the main product features in a grid layout.
 */

import {
  Box,
  Container,
  SimpleGrid,
  Text,
  Title,
  Stack,
  Badge,
} from "@mantine/core";
import { motion } from "framer-motion";
import { staggerContainerVariants, fadeUpItemVariants } from "@/shared/lib";
import { features } from "../model/features-data";
import { FeatureCard } from "./FeatureCard";

export function FeaturesSection() {
  return (
    <Box component="section" id="features" py={80} bg="light-dark(var(--mantine-color-gray-1), var(--mantine-color-dark-8))">
      <Container size="lg">
        <Stack align="center" gap="xl" mb={60}>
          <Badge
            variant="gradient"
            size="lg"
            radius="xl"
            px="md"
          >
            What you can do
          </Badge>
          <Title order={2} ta="center">
            Everything you need to design and ship{" "}
            <Text
              component="span"
              inherit
              variant="gradient"
            >
              Mantine UI
            </Text>
          </Title>
          <Text size="lg" c="dimmed" ta="center" maw={600}>
            Stop wiring UI by hand. Design with live previews across real
            components, build pages visually, and export code that just works.
          </Text>
        </Stack>

        <motion.div
          variants={staggerContainerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
        >
          <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="xl">
            {features.map((feature) => (
              <motion.div key={feature.title} variants={fadeUpItemVariants}>
                <FeatureCard feature={feature} />
              </motion.div>
            ))}
          </SimpleGrid>
        </motion.div>
      </Container>
    </Box>
  );
}
