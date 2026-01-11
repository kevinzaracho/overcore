/**
 * Playground
 *
 * Main playground component that combines the mini-editor parts:
 * - Sidebar: Component palette
 * - Canvas: Render area with selection
 * - Inspector: Property editor
 *
 * This is a self-contained mini-editor demo for the landing page.
 */

import { useState, useEffect, useRef } from "react";
import {
  Box,
  Container,
  Stack,
  Title,
  Text,
  Badge,
  Paper,
  SimpleGrid,
  getGradient,
  useMantineTheme,
  useComputedColorScheme,
  Overlay,
  Alert,
  Button,
  Center,
} from "@mantine/core";
import { useInViewport } from "@mantine/hooks";
import { motion, AnimatePresence } from "framer-motion";
import { IconArrowRight, IconCheck, IconInfoCircle } from "@tabler/icons-react";
import type { ThemeTemplate } from "@overcore/templates";
import { useFontById, useTemplateFont } from "@overcore/fonts";
import { DEFAULT_THEME_SERIALIZABLE } from "@overcore/shared";

import { PlaygroundProvider } from "../model";
import { PlaygroundCanvas } from "./PlaygroundCanvas";
import { PlaygroundSidebar } from "./PlaygroundSidebar";
import { PlaygroundInspector } from "./PlaygroundInspector";

const APP_URL = import.meta.env.VITE_APP_URL ?? "https://app.overcore.dev";

/**
 * PlaygroundWithOverlay
 *
 * Wraps the playground with an overlay that appears after 5 seconds
 * to inform users this is a simplified demo version.
 */
function PlaygroundWithOverlay() {
  const { ref, inViewport } = useInViewport();
  const [showOverlay, setShowOverlay] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    // Si ya se cerró con "Got it!", no volver a mostrar nunca
    if (dismissed) return;
    // Si el overlay está visible, no reiniciar timer
    if (showOverlay) return;

    if (inViewport) {
      // Entró en viewport: iniciar timer de 5 segundos
      timerRef.current = setTimeout(() => {
        setShowOverlay(true);
      }, 5000);
    } else {
      // Salió del viewport: cancelar timer
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    }

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [inViewport, showOverlay, dismissed]);

  const handleDismiss = () => {
    setShowOverlay(false);
    setDismissed(true);
  };

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, scale: 0.95 }}
      whileInView={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      viewport={{ once: true }}
      style={{ width: "100%" }}
    >
      <Paper
        withBorder
        shadow="xl"
        radius="lg"
        style={{
          overflow: "hidden",
          background:
            "light-dark(var(--mantine-color-gray-0), var(--mantine-color-dark-7))",
          position: "relative",
        }}
      >
        <PlaygroundProvider>
          <Box
            display="grid"
            style={{
              gridTemplateColumns: "240px 1fr 240px",
              minHeight: 400,
            }}
          >
            <PlaygroundSidebar />
            <PlaygroundCanvas />
            <PlaygroundInspector />
          </Box>
        </PlaygroundProvider>

        <AnimatePresence>
          {showOverlay && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              style={{
                position: "absolute",
                inset: 0,
                zIndex: 200,
              }}
            >
              <Overlay
                color="#000"
                backgroundOpacity={0.6}
                blur={2}
                radius="lg"
              />
              <Center
                style={{
                  position: "absolute",
                  inset: 0,
                  zIndex: 201,
                  padding: "var(--mantine-spacing-md)",
                }}
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.3, delay: 0.1 }}
                >
                  <Alert
                    icon={<IconInfoCircle size={20} />}
                    title="Preview Mode"
                    color="blue"
                    radius="md"
                    style={{ maxWidth: 420 }}
                    variant="filled"
                  >
                    <Stack gap="sm">
                      <Text size="sm">
                        This is a lightweight preview of the Overcore editor.
                        The full version includes advanced theming, more
                        components, team collaboration, and version history.
                      </Text>
                      <Button
                        size="xs"
                        variant="default"
                        onClick={handleDismiss}
                      >
                        Got it!
                      </Button>
                    </Stack>
                  </Alert>
                </motion.div>
              </Center>
            </motion.div>
          )}
        </AnimatePresence>
      </Paper>
    </motion.div>
  );
}

/**
 * Calculate optimal columns for even distribution
 */
function getBalancedCols(count: number, max: number): number {
  if (count <= max) return count;
  const rows = Math.ceil(count / max);
  return Math.ceil(count / rows);
}

function CreateYourOwnCard() {
  const theme = useMantineTheme();
  const gradientStyle = getGradient(theme.defaultGradient, theme);

  return (
    <Paper
      component="a"
      href={APP_URL}
      p="sm"
      radius="md"
      h="100%"
      display="flex"
      style={{
        cursor: "pointer",
        background: gradientStyle,
        transition: "all 0.2s ease",
        textDecoration: "none",
        fontFamily: "'Nunito', sans-serif",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Stack gap={2} align="center">
        <Box
          style={{
            width: 32,
            height: 32,
            borderRadius: "50%",
            background: "rgba(255,255,255,0.2)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <IconArrowRight size={16} color="white" stroke={2.5} />
        </Box>
        <Text size="sm" fw={600} c="white">
          Create Your Own
        </Text>
      </Stack>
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

  const fontId =
    typeof template.theme?.fontFamily === "string"
      ? template.theme.fontFamily
      : undefined;
  const { fontFamilyCss } = useTemplateFont(fontId);
  const { data: fontData } = useFontById(fontId);

  const fontName = fontData?.family ?? (fontId ? null : "System");
  const primaryColor = template.preview.primaryColor;

  const darkColors = template.theme?.colors?.dark;
  const grayColors = template.theme?.colors?.gray;

  const bgColor = isDark
    ? (darkColors?.[7] ?? "#1A1B1E")
    : (grayColors?.[0] ?? darkColors?.[0] ?? "#F8F9FA");

  const textColor = isDark
    ? (darkColors?.[0] ?? "#C1C2C5")
    : (darkColors?.[9] ?? grayColors?.[9] ?? "#212529");

  const gradient =
    template.theme?.defaultGradient ??
    DEFAULT_THEME_SERIALIZABLE.defaultGradient;
  const gradientStyle = gradient
    ? `linear-gradient(${gradient.deg ?? 45}deg, var(--mantine-color-${gradient.from}-filled), var(--mantine-color-${gradient.to}-filled))`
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
      <Stack gap={2} align="center">
        <Box
          style={{
            width: 32,
            height: 32,
            borderRadius: "50%",
            background: gradientStyle,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {isActive && <IconCheck size={16} color="white" stroke={3} />}
        </Box>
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
    </Paper>
  );
}

interface PlaygroundProps {
  templates: ThemeTemplate[];
  activeTemplateId: string;
  onTemplateChange: (templateId: string) => void;
}

export function Playground({
  templates,
  activeTemplateId,
  onTemplateChange,
}: PlaygroundProps) {
  const activeTemplate = templates.find((t) => t.id === activeTemplateId);

  const count = templates.length + 1;
  const cols = {
    base: getBalancedCols(count, 3),
    xs: getBalancedCols(count, 4),
    sm: getBalancedCols(count, 5),
    md: getBalancedCols(count, 8),
  };

  return (
    <Box
      py={80}
      id="demo"
      style={{
        background:
          "light-dark(var(--mantine-color-gray-0), var(--mantine-color-dark-9))",
      }}
    >
      <Container size="xl">
        <Stack gap="xl" align="center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
          >
            <Stack gap="sm" align="center" ta="center">
              <Badge variant="light" size="lg" radius="xl">
                Preview Mode
              </Badge>
              <Title order={2} size="h1">
                Experience the Overcore workflow
              </Title>
              <Text c="dimmed" size="lg" maw={600}>
                Add components, tweak their props, and see instant results. This
                preview shows the core workflow behind Overcore.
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

          {/* Mini Editor */}
          <PlaygroundWithOverlay />
        </Stack>
      </Container>
    </Box>
  );
}
