import {
  Box,
  Container,
  SimpleGrid,
  Text,
  ThemeIcon,
  Title,
  Stack,
  Badge,
  Paper,
} from "@mantine/core";
import {
  IconPalette,
  IconLayoutDashboard,
  IconUsers,
  IconCode,
  IconWand,
  IconHistory,
} from "@tabler/icons-react";
import { motion } from "framer-motion";

const features = [
  {
    icon: IconPalette,
    title: "Visual Theme Editor",
    description:
      "Every Mantine token, visible and editable. Colors, typography, spacing, shadows, radii — all with live preview across 80+ components.",
    gradient: { from: "blue", to: "cyan" },
  },
  {
    icon: IconLayoutDashboard,
    title: "Drag-and-Drop Page Builder",
    description:
      "Build UI layouts without leaving the browser. 80+ Mantine components, 4500+ Tabler icons, and a visual canvas with real-time rendering.",
    gradient: { from: "violet", to: "grape" },
  },
  {
    icon: IconUsers,
    title: "Built for Teams",
    description:
      "Projects, roles (Owner, Editor, Viewer), and version history. Collaborate on design systems with granular permissions.",
    gradient: { from: "teal", to: "lime" },
  },
  {
    icon: IconCode,
    title: "Real JSON Output",
    description:
      "No translation layer. Export theme JSON that works directly with createTheme(). Pages export as clean component trees.",
    gradient: { from: "orange", to: "yellow" },
  },
  {
    icon: IconWand,
    title: "Inspector Panel",
    description:
      "Type-safe prop editing for every component. See changes instantly on the canvas without touching code.",
    gradient: { from: "pink", to: "red" },
  },
  {
    icon: IconHistory,
    title: "Version History",
    description:
      "Every change tracked. Restore previous versions, compare changes, and never lose work.",
    gradient: { from: "indigo", to: "blue" },
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

export function Features() {
  return (
    <Box component="section" id="features" py={80} bg="light-dark(var(--mantine-color-gray-0), var(--mantine-color-dark-9))">
      <Container size="lg">
        <Stack align="center" gap="xl" mb={60}>
          <Badge
            variant="gradient"
            gradient={{ from: "blue", to: "cyan" }}
            size="lg"
            radius="xl"
            px="md"
          >
            Features
          </Badge>
          <Title order={2} ta="center">
            Everything you need to build{" "}
            <Text
              component="span"
              inherit
              variant="gradient"
              gradient={{ from: "blue", to: "cyan", deg: 90 }}
            >
              design systems
            </Text>
          </Title>
          <Text size="lg" c="dimmed" ta="center" maw={600}>
            Stop editing JSON files. See your theme applied to real components.
            Build pages visually. Export everything.
          </Text>
        </Stack>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
        >
          <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="xl">
            {features.map((feature) => (
              <motion.div key={feature.title} variants={itemVariants}>
                <Paper p="xl" radius="md" bg="light-dark(var(--mantine-color-gray-1), var(--mantine-color-dark-7))" h="100%">
                  <Stack gap="md">
                    <ThemeIcon
                      size={48}
                      radius="md"
                      variant="gradient"
                      gradient={feature.gradient}
                    >
                      <feature.icon size={26} stroke={1.5} />
                    </ThemeIcon>
                    <Text fw={600} size="lg">
                      {feature.title}
                    </Text>
                    <Text size="sm" c="dimmed" lh={1.6}>
                      {feature.description}
                    </Text>
                  </Stack>
                </Paper>
              </motion.div>
            ))}
          </SimpleGrid>
        </motion.div>
      </Container>
    </Box>
  );
}
