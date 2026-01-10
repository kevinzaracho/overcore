import { Box, Container, SimpleGrid, Text, ThemeIcon, Title } from "@mantine/core";
import { IconCode, IconBrush, IconRocket } from "@tabler/icons-react";
import { motion } from "framer-motion";
import classes from "./Audience.module.css";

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
    transition: {
      staggerChildren: 0.15,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
    },
  },
};

export function Audience() {
  return (
    <Box component="section" className={classes.wrapper}>
      <Container size="lg">
        <div className={classes.header}>
          <Text component="span" size="sm" fw={500} className={classes.badge}>
            Built for Builders
          </Text>
          <Title order={2} className={classes.title}>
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
          <Text size="lg" c="dimmed" className={classes.description}>
            Overcore is for people who ship. If you understand component
            architecture and want visual control, this is for you.
          </Text>
        </div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
        >
          <SimpleGrid cols={{ base: 1, md: 3 }} spacing="xl">
            {audiences.map((audience) => (
              <motion.div
                key={audience.title}
                variants={itemVariants}
                className={classes.audienceCard}
              >
                <ThemeIcon
                  size={56}
                  radius="md"
                  variant="gradient"
                  gradient={{ from: "blue", to: "cyan" }}
                  mb="lg"
                >
                  <audience.icon size={28} stroke={1.5} />
                </ThemeIcon>
                <Text fw={700} size="xl" c="white" mb="xs">
                  {audience.title}
                </Text>
                <Text size="sm" c="dimmed" mb="lg" lh={1.6}>
                  {audience.description}
                </Text>
                <ul className={classes.points}>
                  {audience.points.map((point) => (
                    <li key={point}>
                      <Text size="sm" c="dimmed">
                        {point}
                      </Text>
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </SimpleGrid>
        </motion.div>
      </Container>
    </Box>
  );
}
