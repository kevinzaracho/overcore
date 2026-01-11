/**
 * Audience Section Widget
 * 
 * Displays target audiences and value propositions.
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
import { createStaggerContainer, fadeUpItemVariants } from "@/shared/lib";
import { audiences } from "../model/audiences-data";
import { AudienceCard } from "./AudienceCard";

const containerVariants = createStaggerContainer(0.15);

export function AudienceSection() {
  return (
    <Box component="section" py={80} bg="light-dark(var(--mantine-color-gray-1), var(--mantine-color-dark-8))">
      <Container size="lg">
        <Stack align="center" gap="xl" mb={60}>
          <Badge
            variant="gradient"
            size="lg"
            radius="xl"
            px="md"
          >
            Built for Builders
          </Badge>
          <Title order={2} ta="center">
            Not a toy.{" "}
            <Text
              component="span"
              inherit
              variant="gradient"
            >
              A real tool.
            </Text>
          </Title>
          <Text size="lg" c="dimmed" ta="center" maw={600}>
            Overcore is for people who ship. If you understand component
            architecture and want visual control, this is for you.
          </Text>
        </Stack>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
        >
          <SimpleGrid cols={{ base: 1, md: 3 }} spacing="xl">
            {audiences.map((audience) => (
              <motion.div key={audience.title} variants={fadeUpItemVariants}>
                <AudienceCard audience={audience} />
              </motion.div>
            ))}
          </SimpleGrid>
        </motion.div>
      </Container>
    </Box>
  );
}
