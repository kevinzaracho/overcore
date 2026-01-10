/**
 * Header Widget
 * 
 * Site header with navigation, logo, and color scheme toggle.
 */

import {
  Button,
  Container,
  Group,
  Title,
  Paper,
} from "@mantine/core";
import { useWindowScroll } from "@mantine/hooks";
import { IconArrowRight } from "@tabler/icons-react";
import { Logo, ColorSchemeMenu } from "@/shared/ui";
import { APP_URL } from "@/shared/config";

export function Header() {
  const [scroll] = useWindowScroll();
  const scrolled = scroll.y > 20;

  return (
    <Paper
      component="header"
      pos="fixed"
      top={0}
      left={0}
      right={0}
      radius={0}
      style={{
        zIndex: 100,
        backgroundColor: scrolled ? "var(--mantine-color-body)" : "transparent",
        borderBottom: `1px solid ${scrolled ? "light-dark(var(--mantine-color-gray-3), var(--mantine-color-dark-4))" : "transparent"}`,
        transition: "background-color 0.2s, border-color 0.2s",
      }}
    >
      <Container size="lg" py="md">
        <Group justify="space-between">
          <Group
            gap="xs"
            style={{ cursor: "pointer" }}
            onClick={() => {
              window.scrollTo({ top: 0, behavior: "smooth" });
              history.replaceState(null, "", window.location.pathname);
            }}
          >
            <Logo size={32} />
            <Title order={3} fz="1.5rem" ff="'Nunito', sans-serif" fw="bold" visibleFrom="xs">
              Overcore
            </Title>
          </Group>

          {/* Desktop */}
          <Group gap="sm" visibleFrom="sm">
            <ColorSchemeMenu />
            <Button
              component="a"
              href={APP_URL}
              variant="gradient"
              rightSection={<IconArrowRight size={16} />}
              radius="xl"
            >
              Open App
            </Button>
          </Group>

          {/* Mobile - no hotkey, desktop handles it */}
          <Group gap="xs" hiddenFrom="sm">
            <ColorSchemeMenu disableHotkey />
            <Button
              component="a"
              href={APP_URL}
              variant="gradient"
              rightSection={<IconArrowRight size={14} />}
              radius="xl"
              size="xs"
            >
              Open App
            </Button>
          </Group>
        </Group>
      </Container>
    </Paper>
  );
}
