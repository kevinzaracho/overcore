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
import type { Icon } from "@tabler/icons-react";
import {
  IconBrandMantine,
  IconBrandNodejs,
  IconBrandPrisma,
  IconBrandReact,
  IconBrandTypescript,
  IconBrandVite,
} from "@tabler/icons-react";
import { motion } from "framer-motion";

const technologies: { name: string; icon: Icon; url: string }[] = [
  {
    name: "React",
    icon: IconBrandReact,
    url: "https://react.dev",
  },
  {
    name: "Mantine",
    icon: IconBrandMantine,
    url: "https://mantine.dev",
  },
  {
    name: "Vite",
    icon: IconBrandVite,
    url: "https://vitejs.dev",
  },
  {
    name: "TypeScript",
    icon: IconBrandTypescript,
    url: "https://typescriptlang.org",
  },
  {
    name: "Node.js",
    icon: IconBrandNodejs,
    url: "https://nodejs.org",
  },
  {
    name: "Prisma",
    icon: IconBrandPrisma,
    url: "https://prisma.io",
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.05 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, scale: 0.8 },
  visible: { opacity: 1, scale: 1, transition: { duration: 0.3 } },
};

export function TechStack() {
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
            gradient={{ from: "blue", to: "cyan" }}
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
              gradient={{ from: "blue", to: "cyan", deg: 90 }}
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
              <motion.div key={tech.name} variants={itemVariants}>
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
