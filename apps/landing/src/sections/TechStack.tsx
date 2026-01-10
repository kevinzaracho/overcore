import {
  Box,
  Container,
  Group,
  Text,
  Title,
  Anchor,
  Tooltip,
  Stack,
  Badge,
  Image,
  Button,
} from "@mantine/core";
import { IconBrandGithub } from "@tabler/icons-react";
import { motion } from "framer-motion";

const technologies = [
  {
    name: "React 19",
    logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/react/react-original.svg",
    url: "https://react.dev",
  },
  {
    name: "Mantine 8",
    logo: "https://raw.githubusercontent.com/mantinedev/mantine/master/.demo/public/favicon.svg",
    url: "https://mantine.dev",
  },
  {
    name: "Vite",
    logo: "https://vitejs.dev/logo.svg",
    url: "https://vitejs.dev",
  },
  {
    name: "TypeScript",
    logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/typescript/typescript-original.svg",
    url: "https://typescriptlang.org",
  },
  {
    name: "Node.js",
    logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nodejs/nodejs-original.svg",
    url: "https://nodejs.org",
  },
  {
    name: "Prisma",
    logo: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/prisma/prisma-original.svg",
    url: "https://prisma.io",
  },
  {
    name: "PostgreSQL",
    logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/postgresql/postgresql-original.svg",
    url: "https://postgresql.org",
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
    <Box component="section" py={80} bg="dark.8">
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
            Built with the tools you already know and love. Self-hostable. No
            vendor lock-in.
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
                <Tooltip label={tech.name}>
                  <Anchor href={tech.url} target="_blank">
                    <Image
                      src={tech.logo}
                      alt={tech.name}
                      w={48}
                      h={48}
                      fit="contain"
                    />
                  </Anchor>
                </Tooltip>
              </motion.div>
            ))}
          </Group>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          viewport={{ once: true }}
        >
          <Group justify="center">
            <Button
              component="a"
              href="https://github.com/kvnzrch/overcore"
              target="_blank"
              variant="default"
              leftSection={<IconBrandGithub size={20} />}
              radius="xl"
              size="lg"
            >
              View on GitHub
            </Button>
          </Group>
        </motion.div>
      </Container>
    </Box>
  );
}
