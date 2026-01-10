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
  List,
} from "@mantine/core";
import { IconCode, IconBrush, IconRocket, IconCheck } from "@tabler/icons-react";
import { motion } from "framer-motion";

const audiences = [
  {
    icon: IconCode,
    title: "Frontend Developers",
    description:
      "Tired of context-switching between code and design. Want a single source of truth for Mantine themes that actually works.",
    points: [
      "Export real JSON that works with createTheme()",
      "No translation layer or broken exports",
      "Component props match Mantine docs exactly",
    ],
  },
  {
    icon: IconBrush,
    title: "Design Engineers",
    description:
      "Want visual control without leaving code. Need to see changes instantly without rebuilding.",
    points: [
      "Live preview across 80+ components",
      "Edit props visually with type-safe controls",
      "See exactly what will render in production",
    ],
  },
  {
    icon: IconRocket,
    title: "Agencies & Startups",
    description:
      "Need consistent UI across products, fast. Can't afford to manually sync design tokens.",
    points: [
      "Multiple themes per project",
      "Team collaboration with roles",
      "Share previews with clients instantly",
    ],
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.15 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

export function Audience() {
  return (
    <Box component="section" py={80} bg="light-dark(var(--mantine-color-gray-0), var(--mantine-color-dark-9))">
      <Container size="lg">
        <Stack align="center" gap="xl" mb={60}>
          <Badge
            variant="gradient"
            gradient={{ from: "blue", to: "cyan" }}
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
              gradient={{ from: "blue", to: "cyan", deg: 90 }}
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
              <motion.div key={audience.title} variants={itemVariants}>
                <Paper p="xl" radius="md" bg="light-dark(var(--mantine-color-gray-1), var(--mantine-color-dark-7))" h="100%">
                  <Stack gap="lg">
                    <ThemeIcon
                      size={56}
                      radius="md"
                      variant="gradient"
                      gradient={{ from: "blue", to: "cyan" }}
                    >
                      <audience.icon size={28} stroke={1.5} />
                    </ThemeIcon>
                    <Text fw={700} size="xl">
                      {audience.title}
                    </Text>
                    <Text size="sm" c="dimmed" lh={1.6}>
                      {audience.description}
                    </Text>
                    <List
                      spacing="xs"
                      size="sm"
                      c="dimmed"
                      icon={
                        <ThemeIcon size={20} radius="xl" variant="light">
                          <IconCheck size={12} />
                        </ThemeIcon>
                      }
                    >
                      {audience.points.map((point) => (
                        <List.Item key={point}>{point}</List.Item>
                      ))}
                    </List>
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
