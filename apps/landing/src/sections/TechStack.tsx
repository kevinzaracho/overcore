import { Box, Container, Group, Text, Title, Anchor, Tooltip } from "@mantine/core";
import { IconBrandGithub } from "@tabler/icons-react";
import { motion } from "framer-motion";
import classes from "./TechStack.module.css";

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
    transition: {
      staggerChildren: 0.05,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, scale: 0.8 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: {
      duration: 0.3,
    },
  },
};

export function TechStack() {
  return (
    <Box component="section" className={classes.wrapper}>
      <Container size="lg">
        <div className={classes.header}>
          <Text component="span" size="sm" fw={500} className={classes.badge}>
            Open Source
          </Text>
          <Title order={2} className={classes.title}>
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
          <Text size="lg" c="dimmed" className={classes.description}>
            Built with the tools you already know and love. Self-hostable. No
            vendor lock-in.
          </Text>
        </div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
        >
          <Group justify="center" gap="lg" className={classes.logos}>
            {technologies.map((tech) => (
              <motion.div key={tech.name} variants={itemVariants}>
                <Tooltip label={tech.name}>
                  <Anchor
                    href={tech.url}
                    target="_blank"
                    className={classes.techItem}
                  >
                    <img
                      src={tech.logo}
                      alt={tech.name}
                      width={48}
                      height={48}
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
          className={classes.github}
        >
          <Anchor
            href="https://github.com/kvnzrch/overcore"
            target="_blank"
            className={classes.githubLink}
          >
            <Group gap="sm">
              <IconBrandGithub size={24} />
              <Text fw={500}>View on GitHub</Text>
            </Group>
          </Anchor>
        </motion.div>
      </Container>
    </Box>
  );
}
