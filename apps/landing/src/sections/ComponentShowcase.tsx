import { motion } from "framer-motion";
import {
  Container,
  Title,
  Text,
  Paper,
  Stack,
  Group,
  Button,
  TextInput,
  Switch,
  Progress,
  Badge,
  Tabs,
  Slider,
  Avatar,
  Tooltip,
  Divider,
  ThemeIcon,
  Box,
  Alert,
} from "@mantine/core";
import {
  IconCode,
  IconSettings,
  IconAlertCircle,
  IconCheck,
} from "@tabler/icons-react";
import type { ThemeTemplate } from "@overcore/templates";

interface ComponentShowcaseProps {
  templates: ThemeTemplate[];
  activeTemplateId: string;
  onTemplateChange: (templateId: string) => void;
}

export function ComponentShowcase({
  templates,
  activeTemplateId,
  onTemplateChange,
}: ComponentShowcaseProps) {
  const activeTemplate = templates.find((t) => t.id === activeTemplateId);

  return (
    <Box py={80} id="demo" style={{ background: "var(--mantine-color-dark-8)" }}>
      <Container size="lg">
        <Stack gap="xl" align="center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
          >
            <Stack gap="sm" align="center" ta="center">
              <Badge variant="light" size="lg" radius="xl">
                Live Preview
              </Badge>
              <Title order={2} size="h1">
                See It in Action
              </Title>
              <Text c="dimmed" size="lg" maw={600}>
                Switch between theme templates and watch the components transform instantly
              </Text>
            </Stack>
          </motion.div>

          {/* Theme Template Selector */}
          <Group gap="sm" wrap="wrap" justify="center">
            {templates.map((template) => (
              <Tooltip key={template.id} label={template.name} withArrow>
                <Box
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: "50%",
                    cursor: "pointer",
                    background: template.preview.primaryColor,
                    border:
                      activeTemplateId === template.id
                        ? "3px solid white"
                        : "3px solid transparent",
                    boxShadow:
                      activeTemplateId === template.id
                        ? `0 0 12px ${template.preview.primaryColor}`
                        : "none",
                    transition: "all 0.2s ease",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                  onClick={() => onTemplateChange(template.id)}
                >
                  {activeTemplateId === template.id && (
                    <IconCheck size={18} color="white" stroke={3} />
                  )}
                </Box>
              </Tooltip>
            ))}
          </Group>

          {/* Active Template Info */}
          <Stack gap={4} align="center">
            <Text fw={700} size="xl">
              {activeTemplate?.name ?? "Default"}
            </Text>
            <Text c="dimmed" size="sm" ta="center" maw={400}>
              {activeTemplate?.description}
            </Text>
          </Stack>

          {/* Component Demo */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            viewport={{ once: true }}
            style={{ width: "100%" }}
          >
            <Paper
              shadow="xl"
              radius="lg"
              p="xl"
              style={{ background: "var(--mantine-color-dark-7)" }}
            >
              <Tabs defaultValue="overview">
                <Tabs.List grow mb="lg">
                  <Tabs.Tab value="overview" leftSection={<IconCode size={16} />}>
                    Overview
                  </Tabs.Tab>
                  <Tabs.Tab value="settings" leftSection={<IconSettings size={16} />}>
                    Settings
                  </Tabs.Tab>
                  <Tabs.Tab value="alerts" leftSection={<IconAlertCircle size={16} />}>
                    Alerts
                  </Tabs.Tab>
                </Tabs.List>

                <Tabs.Panel value="overview">
                  <Stack gap="lg">
                    <Group justify="space-between" wrap="wrap">
                      <Group>
                        <Avatar color="primary" radius="xl">
                          OV
                        </Avatar>
                        <Stack gap={0}>
                          <Text fw={500}>Overcore Project</Text>
                          <Text size="sm" c="dimmed">
                            Landing page demo
                          </Text>
                        </Stack>
                      </Group>
                      <Group>
                        <Badge variant="filled">Published</Badge>
                        <Badge variant="light" color="gray">
                          v1.0.0
                        </Badge>
                      </Group>
                    </Group>
                    <Divider />
                    <Progress.Root size="xl" radius="xl">
                      <Tooltip label="Components">
                        <Progress.Section value={40} color="primary">
                          <Progress.Label>40%</Progress.Label>
                        </Progress.Section>
                      </Tooltip>
                      <Tooltip label="Theming">
                        <Progress.Section value={25} color="cyan">
                          <Progress.Label>25%</Progress.Label>
                        </Progress.Section>
                      </Tooltip>
                      <Tooltip label="Testing">
                        <Progress.Section value={15} color="orange">
                          <Progress.Label>15%</Progress.Label>
                        </Progress.Section>
                      </Tooltip>
                    </Progress.Root>
                    <Group grow wrap="wrap">
                      <Button>Primary Action</Button>
                      <Button variant="light">Secondary</Button>
                      <Button variant="outline">Outline</Button>
                    </Group>
                  </Stack>
                </Tabs.Panel>

                <Tabs.Panel value="settings">
                  <Stack gap="lg">
                    <TextInput
                      label="Project Name"
                      placeholder="Enter project name"
                      defaultValue="My Awesome Project"
                    />
                    <Group justify="space-between">
                      <Text>Enable dark mode</Text>
                      <Switch defaultChecked />
                    </Group>
                    <Group justify="space-between">
                      <Text>Show notifications</Text>
                      <Switch />
                    </Group>
                    <Divider />
                    <Stack gap="xs">
                      <Text size="sm" fw={500}>
                        Animation Speed
                      </Text>
                      <Slider
                        defaultValue={50}
                        marks={[
                          { value: 0, label: "Slow" },
                          { value: 50, label: "Normal" },
                          { value: 100, label: "Fast" },
                        ]}
                      />
                    </Stack>
                    <Group justify="flex-end" mt="md">
                      <Button variant="subtle">Cancel</Button>
                      <Button>Save Changes</Button>
                    </Group>
                  </Stack>
                </Tabs.Panel>

                <Tabs.Panel value="alerts">
                  <Stack gap="md">
                    <Alert
                      icon={<ThemeIcon color="green" variant="light" radius="xl"><IconCheck size={16} /></ThemeIcon>}
                      title="Success"
                      color="green"
                      radius="md"
                    >
                      Your changes have been saved successfully!
                    </Alert>
                    <Alert
                      icon={<ThemeIcon color="blue" variant="light" radius="xl"><IconAlertCircle size={16} /></ThemeIcon>}
                      title="Information"
                      color="blue"
                      radius="md"
                    >
                      A new version of the editor is available.
                    </Alert>
                    <Alert
                      icon={<ThemeIcon color="orange" variant="light" radius="xl"><IconAlertCircle size={16} /></ThemeIcon>}
                      title="Warning"
                      color="orange"
                      radius="md"
                    >
                      Your session will expire in 5 minutes.
                    </Alert>
                    <Group justify="flex-end" mt="md">
                      <Button variant="light">Dismiss All</Button>
                    </Group>
                  </Stack>
                </Tabs.Panel>
              </Tabs>
            </Paper>
          </motion.div>
        </Stack>
      </Container>
    </Box>
  );
}
