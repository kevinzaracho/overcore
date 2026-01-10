/**
 * Tech Stack Section Widget
 * 
 * Displays the technologies used to build the product.
 */

import {
  Anchor,
  Badge,
  Box,
  Container,
  Group,
  Stack,
  Text,
  Title,
  Tooltip,
} from "@mantine/core";
import { motion } from "framer-motion";
import { createStaggerContainer, scaleInItemVariants } from "@/shared/lib";
import { technologies } from "../model/technologies-data";

const containerVariants = createStaggerContainer(0.05);

export function TechStackSection() {
  return (
    <Box
      component="section"
      py={80}
      bg="light-dark(var(--mantine-color-gray-1), var(--mantine-color-dark-8))"
    >
      <Container size="lg">
        <Stack align="center" gap="xl" mb={60}>
          <Badge
            variant="gradient"
            size="lg"
            radius="xl"
            px="md"
          >
            Tech Stack
          </Badge>
          <Title order={2} ta="center">
            Powered by{" "}
            <Text
              component="span"
              inherit
              variant="gradient"
            >
              modern stack
            </Text>
          </Title>
          <Text size="lg" c="dimmed" ta="center" maw={600}>
            Built with the tools you already know and love.
          </Text>
        </Stack>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
        >
          <Group justify="center" gap="lg" mb="xl">
            {technologies.map((tech) => (
              <motion.div key={tech.name} variants={scaleInItemVariants}>
                <Tooltip label={tech.name} offset={16 * 2.5}>
                  <Anchor
                    href={tech.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <tech.icon size={48} stroke={1.5} />
                  </Anchor>
                </Tooltip>
              </motion.div>
            ))}
          </Group>
        </motion.div>
      </Container>
    </Box>
  );
}
