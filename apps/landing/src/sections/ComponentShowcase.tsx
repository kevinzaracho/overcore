import { useState } from "react";
import {
  Box,
  Container,
  SimpleGrid,
  Text,
  Title,
  Button,
  Card,
  Badge,
  Group,
  Progress,
  Avatar,
  TextInput,
  Switch,
  Tabs,
  Alert,
  Tooltip,
  ActionIcon,
  Slider,
  Stack,
} from "@mantine/core";
import {
  IconSearch,
  IconBell,
  IconSettings,
  IconUser,
  IconHeart,
  IconStar,
  IconInfoCircle,
} from "@tabler/icons-react";
import { motion } from "framer-motion";
import classes from "./ComponentShowcase.module.css";

const themes = [
  { name: "Ocean", primary: "#228be6", gradient: "linear-gradient(135deg, #228be6, #22d3ee)" },
  { name: "Forest", primary: "#40c057", gradient: "linear-gradient(135deg, #40c057, #82c91e)" },
  { name: "Sunset", primary: "#fd7e14", gradient: "linear-gradient(135deg, #fd7e14, #fab005)" },
  { name: "Berry", primary: "#be4bdb", gradient: "linear-gradient(135deg, #be4bdb, #f06595)" },
  { name: "Slate", primary: "#495057", gradient: "linear-gradient(135deg, #495057, #868e96)" },
];

export function ComponentShowcase() {
  const [activeTheme, setActiveTheme] = useState(0);
  const theme = themes[activeTheme];

  return (
    <Box component="section" id="components" className={classes.wrapper}>
      <Container size="lg">
        <div className={classes.header}>
          <Text component="span" size="sm" fw={500} className={classes.badge}>
            Live Preview
          </Text>
          <Title order={2} className={classes.title}>
            See your theme applied to{" "}
            <Text
              component="span"
              inherit
              variant="gradient"
              gradient={{ from: "blue", to: "cyan", deg: 90 }}
            >
              real components
            </Text>
          </Title>
          <Text size="lg" c="dimmed" className={classes.description}>
            Every Mantine component responds to your theme. Toggle between
            presets to see instant changes.
          </Text>
        </div>

        {/* Theme Switcher */}
        <Group justify="center" gap="xs" mb="xl">
          {themes.map((t, index) => (
            <Tooltip key={t.name} label={t.name}>
              <ActionIcon
                size="lg"
                radius="xl"
                variant={activeTheme === index ? "filled" : "default"}
                style={{
                  background: activeTheme === index ? t.gradient : undefined,
                  borderColor: activeTheme === index ? "transparent" : undefined,
                }}
                onClick={() => setActiveTheme(index)}
              >
                <Box
                  w={16}
                  h={16}
                  style={{
                    borderRadius: "50%",
                    background: t.primary,
                  }}
                />
              </ActionIcon>
            </Tooltip>
          ))}
        </Group>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          viewport={{ once: true }}
          className={classes.showcase}
          style={{ "--theme-primary": theme.primary, "--theme-gradient": theme.gradient } as React.CSSProperties}
        >
          <SimpleGrid cols={{ base: 1, md: 2 }} spacing="xl">
            {/* Card Example */}
            <Card padding="lg" radius="md" className={classes.card}>
              <Group justify="space-between" mb="xs">
                <Text fw={600} c="white">
                  Project Dashboard
                </Text>
                <Badge
                  variant="light"
                  style={{ backgroundColor: `${theme.primary}22`, color: theme.primary }}
                >
                  Active
                </Badge>
              </Group>
              <Text size="sm" c="dimmed" mb="md">
                Track your design system progress and team activity.
              </Text>
              <Progress
                value={68}
                size="sm"
                radius="xl"
                mb="md"
                color={theme.primary}
              />
              <Group justify="space-between">
                <Group gap="xs">
                  <Avatar size="sm" color={theme.primary}>KZ</Avatar>
                  <Avatar size="sm" color="gray">JD</Avatar>
                  <Avatar size="sm" color="gray">+3</Avatar>
                </Group>
                <Button
                  size="xs"
                  radius="xl"
                  style={{ background: theme.gradient }}
                >
                  View Details
                </Button>
              </Group>
            </Card>

            {/* Form Example */}
            <Card padding="lg" radius="md" className={classes.card}>
              <Text fw={600} c="white" mb="md">
                Quick Settings
              </Text>
              <Stack gap="md">
                <TextInput
                  placeholder="Search..."
                  leftSection={<IconSearch size={16} />}
                  radius="md"
                  styles={{
                    input: {
                      backgroundColor: "rgba(255,255,255,0.05)",
                      borderColor: "rgba(255,255,255,0.1)",
                      "&:focus": { borderColor: theme.primary },
                    },
                  }}
                />
                <Group justify="space-between">
                  <Text size="sm" c="dimmed">
                    Enable notifications
                  </Text>
                  <Switch color={theme.primary} defaultChecked />
                </Group>
                <Group justify="space-between">
                  <Text size="sm" c="dimmed">
                    Auto-save changes
                  </Text>
                  <Switch color={theme.primary} />
                </Group>
                <Box>
                  <Text size="sm" c="dimmed" mb="xs">
                    Theme opacity
                  </Text>
                  <Slider
                    defaultValue={40}
                    color={theme.primary}
                    marks={[
                      { value: 0, label: "0%" },
                      { value: 50, label: "50%" },
                      { value: 100, label: "100%" },
                    ]}
                  />
                </Box>
              </Stack>
            </Card>

            {/* Tabs Example */}
            <Card padding="lg" radius="md" className={classes.card}>
              <Tabs defaultValue="overview" color={theme.primary}>
                <Tabs.List mb="md">
                  <Tabs.Tab value="overview" leftSection={<IconUser size={14} />}>
                    Overview
                  </Tabs.Tab>
                  <Tabs.Tab value="settings" leftSection={<IconSettings size={14} />}>
                    Settings
                  </Tabs.Tab>
                  <Tabs.Tab value="notifications" leftSection={<IconBell size={14} />}>
                    Alerts
                  </Tabs.Tab>
                </Tabs.List>

                <Tabs.Panel value="overview">
                  <Group gap="xs" mb="sm">
                    <Text size="sm" c="dimmed">
                      Project views this week
                    </Text>
                  </Group>
                  <Title order={2} c="white">
                    1,234
                  </Title>
                  <Text size="xs" c="dimmed">
                    +12.5% from last week
                  </Text>
                </Tabs.Panel>
              </Tabs>
            </Card>

            {/* Actions Example */}
            <Card padding="lg" radius="md" className={classes.card}>
              <Text fw={600} c="white" mb="md">
                Quick Actions
              </Text>
              <Group gap="sm" mb="md">
                <Button
                  variant="filled"
                  radius="xl"
                  style={{ background: theme.gradient }}
                >
                  Primary
                </Button>
                <Button
                  variant="light"
                  radius="xl"
                  style={{ backgroundColor: `${theme.primary}22`, color: theme.primary }}
                >
                  Secondary
                </Button>
                <Button variant="default" radius="xl">
                  Default
                </Button>
              </Group>
              <Group gap="sm" mb="md">
                <Tooltip label="Like">
                  <ActionIcon
                    variant="light"
                    size="lg"
                    radius="xl"
                    style={{ backgroundColor: `${theme.primary}22`, color: theme.primary }}
                  >
                    <IconHeart size={18} />
                  </ActionIcon>
                </Tooltip>
                <Tooltip label="Favorite">
                  <ActionIcon
                    variant="light"
                    size="lg"
                    radius="xl"
                    style={{ backgroundColor: `${theme.primary}22`, color: theme.primary }}
                  >
                    <IconStar size={18} />
                  </ActionIcon>
                </Tooltip>
                <Tooltip label="Settings">
                  <ActionIcon variant="default" size="lg" radius="xl">
                    <IconSettings size={18} />
                  </ActionIcon>
                </Tooltip>
              </Group>
              <Alert
                icon={<IconInfoCircle size={16} />}
                title="Tip"
                color={theme.primary}
                variant="light"
                radius="md"
              >
                Click the color swatches above to change the theme.
              </Alert>
            </Card>
          </SimpleGrid>
        </motion.div>
      </Container>
    </Box>
  );
}
