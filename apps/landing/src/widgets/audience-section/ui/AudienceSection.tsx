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
import { useTranslation } from "react-i18next";
import { createStaggerContainer, fadeUpItemVariants } from "@/shared/lib";
import { audiences } from "../model/audiences-data";
import { AudienceCard } from "./AudienceCard";

const containerVariants = createStaggerContainer(0.15);

export function AudienceSection() {
  const { t } = useTranslation("landing");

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
            {t("audience.badge")}
          </Badge>
          <Title order={2} ta="center">
            {t("audience.title")}{" "}
            <Text
              component="span"
              inherit
              variant="gradient"
            >
              {t("audience.titleHighlight")}
            </Text>
          </Title>
          <Text size="lg" c="dimmed" ta="center" maw={600}>
            {t("audience.description")}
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
              <motion.div key={audience.titleKey} variants={fadeUpItemVariants}>
                <AudienceCard audience={audience} />
              </motion.div>
            ))}
          </SimpleGrid>
        </motion.div>
      </Container>
    </Box>
  );
}
