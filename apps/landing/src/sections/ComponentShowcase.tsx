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
  Divider,
  ThemeIcon,
  Box,
  Alert,
  SimpleGrid,
  Tooltip,
  useMantineTheme,
  getGradient,
  useComputedColorScheme,
} from "@mantine/core";
import {
  IconCode,
  IconSettings,
  IconAlertCircle,
  IconCheck,
  IconArrowRight,
} from "@tabler/icons-react";
import type { ThemeTemplate } from "@overcore/templates";
import { useFontById, useTemplateFont } from "@overcore/fonts";

const APP_URL = import.meta.env.VITE_APP_URL ?? "https://app.overcore.dev";

function CreateYourOwnCard() {
  const theme = useMantineTheme();
  const gradientStyle = getGradient(theme.defaultGradient, theme);

  return (
    <Paper
      component="a"
      href={APP_URL}
      p="sm"
      radius="md"
      style={{
        cursor: "pointer",
        background: gradientStyle,
        border: "2px solid transparent",
        transition: "all 0.2s ease",
        textDecoration: "none",
        fontFamily: "'Nunito', sans-serif",
      }}
    >
      <Group gap="sm" wrap="nowrap">
        <Box
          style={{
            width: 32,
            height: 32,
            borderRadius: "50%",
            background: "rgba(255,255,255,0.2)",
            flexShrink: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <IconArrowRight size={16} color="white" stroke={2.5} />
        </Box>
        <Stack gap={2} style={{ minWidth: 0 }}>
          <Text size="sm" fw={600} c="white" truncate>
            Create yours
          </Text>
          <Text size="xs" c="rgba(255,255,255,0.7)" truncate>
            Start building
          </Text>
        </Stack>
      </Group>
    </Paper>
  );
}

interface ThemeCardProps {
  template: ThemeTemplate;
  isActive: boolean;
  onClick: () => void;
}

function ThemeCard({ template, isActive, onClick }: ThemeCardProps) {
  const colorScheme = useComputedColorScheme("light");
  const isDark = colorScheme === "dark";
  
  // Load the theme's font
  const fontId = typeof template.theme?.fontFamily === "string" 
    ? template.theme.fontFamily 
    : undefined;
  const { fontFamilyCss } = useTemplateFont(fontId);
  const { data: fontData } = useFontById(fontId);
  
  const fontName = fontData?.family ?? (fontId ? null : "System");
  const primaryColor = template.preview.primaryColor;
  
  // Get background and text colors based on color scheme
  // Use theme's colors array: gray[0] for light, dark[7] for dark
  // This ensures consistency regardless of whether the theme is "dark-first" or "light-first"
  const darkColors = template.theme?.colors?.dark;
  const grayColors = template.theme?.colors?.gray;
  
  const bgColor = isDark
    ? (darkColors?.[7] ?? "#1A1B1E") // dark[7] = body background in dark mode
    : (grayColors?.[0] ?? darkColors?.[0] ?? "#F8F9FA"); // gray[0] or dark[0] = lightest color
  
  const textColor = isDark
    ? (darkColors?.[0] ?? "#C1C2C5") // dark[0] = text color in dark mode (light)
    : (darkColors?.[9] ?? grayColors?.[9] ?? "#212529"); // dark[9] or gray[9] = darkest color for text
  
  // Get gradient from template or use primary color
  const gradient = template.theme?.defaultGradient;
  const gradientStyle = gradient 
    ? `linear-gradient(${gradient.deg ?? 45}deg, ${gradient.from}, ${gradient.to})`
    : primaryColor;
  
  return (
    <Paper
      p="sm"
      radius="md"
      onClick={onClick}
      style={{
        cursor: "pointer",
        background: bgColor,
        border: `2px solid ${isActive ? primaryColor : `${primaryColor}40`}`,
        transition: "all 0.2s ease",
        fontFamily: fontFamilyCss,
      }}
    >
      <Group gap="sm" wrap="nowrap">
        {/* Gradient swatch */}
        <Box
          style={{
            width: 32,
            height: 32,
            borderRadius: "50%",
            background: gradientStyle,
            flexShrink: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {isActive && <IconCheck size={16} color="white" stroke={3} />}
        </Box>
        
        {/* Theme info */}
        <Stack gap={2} style={{ minWidth: 0 }}>
          <Text 
            size="sm" 
            fw={600} 
            truncate 
            ff={fontFamilyCss}
            style={{ color: textColor }}
          >
            {template.name}
          </Text>
          <Text 
            size="xs" 
            truncate
            ff={fontFamilyCss}
            style={{ 
              color: textColor,
              opacity: 0.6,
            }}
          >
            {fontName ?? "Loading..."}
          </Text>
        </Stack>
      </Group>
    </Paper>
  );
}

interface ComponentShowcaseProps {
  templates: ThemeTemplate[];
  activeTemplateId: string;
  onTemplateChange: (templateId: string) => void;
}

/**
 * Calculate optimal columns for even distribution
 * Given N items and max M columns, returns columns that minimize empty cells in last row
 */
function getBalancedCols(count: number, max: number): number {
  if (count <= max) return count;
  const rows = Math.ceil(count / max);
  return Math.ceil(count / rows);
}

export function ComponentShowcase({
  templates,
  activeTemplateId,
  onTemplateChange,
}: ComponentShowcaseProps) {
  const activeTemplate = templates.find((t) => t.id === activeTemplateId);
  
  // Calculate balanced columns for each breakpoint (+1 for CTA card)
  const count = templates.length + 1;
  const cols = {
    base: getBalancedCols(count, 2),
    xs: getBalancedCols(count, 3),
    sm: getBalancedCols(count, 4),
    md: getBalancedCols(count, 6),
  };

  return (
    <Box py={80} id="demo" style={{ background: "light-dark(var(--mantine-color-gray-1), var(--mantine-color-dark-8))" }}>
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
          <SimpleGrid cols={cols} spacing="sm" w="100%">
            {templates.map((template) => (
              <ThemeCard
                key={template.id}
                template={template}
                isActive={activeTemplateId === template.id}
                onClick={() => onTemplateChange(template.id)}
              />
            ))}
            <CreateYourOwnCard />
          </SimpleGrid>

          {/* Active Template Description */}
          <Text c="dimmed" size="sm" ta="center" maw={500}>
            {activeTemplate?.description}
          </Text>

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
              style={{ background: "light-dark(var(--mantine-color-gray-0), var(--mantine-color-dark-7))" }}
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
