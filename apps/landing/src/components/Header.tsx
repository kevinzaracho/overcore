import {
  Button,
  Container,
  Group,
  Title,
  Burger,
  Drawer,
  Stack,
  Anchor,
  Paper,
} from "@mantine/core";
import { useDisclosure, useWindowScroll } from "@mantine/hooks";
import { IconArrowRight } from "@tabler/icons-react";
import { Logo } from "./Logo";
import { ColorSchemeMenu } from "./ColorSchemeMenu";

const APP_URL = import.meta.env.VITE_APP_URL ?? "https://app.overcore.dev";

const links = [
  { label: "Features", href: "#features" },
  { label: "Components", href: "#components" },
];

export function Header() {
  const [opened, { toggle, close }] = useDisclosure(false);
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
        borderBottom: scrolled ? "1px solid var(--mantine-color-dark-4)" : "none",
        transition: "background-color 0.2s, border-bottom 0.2s",
      }}
    >
      <Container size="lg" py="md">
        <Group justify="space-between">
          <Group gap="xs">
            <Logo size={32} />
            <Title order={3} fz="1.5rem" ff="'Nunito', sans-serif" fw="bold">
              Overcore
            </Title>
          </Group>

          <Group gap="xl" visibleFrom="sm">
            {links.map((link) => (
              <Anchor
                key={link.label}
                href={link.href}
                c="dimmed"
                size="sm"
                underline="hover"
              >
                {link.label}
              </Anchor>
            ))}
          </Group>

          <Group gap="sm" visibleFrom="sm">
            <ColorSchemeMenu />
            <Button
              component="a"
              href={APP_URL}
              variant="gradient"
              gradient={{ from: "blue", to: "cyan", deg: 90 }}
              rightSection={<IconArrowRight size={16} />}
              radius="xl"
            >
              Open App
            </Button>
          </Group>

          <Burger
            opened={opened}
            onClick={toggle}
            hiddenFrom="sm"
            size="sm"
          />
        </Group>
      </Container>

      <Drawer
        opened={opened}
        onClose={close}
        size="100%"
        padding="md"
        title={
          <Group gap="xs">
            <Logo size={28} />
            <Title order={4} ff="'Nunito', sans-serif" fw="bold">
              Overcore
            </Title>
          </Group>
        }
        hiddenFrom="sm"
      >
        <Stack gap="lg" mt="xl">
          {links.map((link) => (
            <Anchor
              key={link.label}
              href={link.href}
              size="lg"
              c="dimmed"
              onClick={close}
            >
              {link.label}
            </Anchor>
          ))}
          <Group justify="space-between" align="center">
            <ColorSchemeMenu />
          </Group>
          <Button
            component="a"
            href={APP_URL}
            variant="gradient"
            gradient={{ from: "blue", to: "cyan", deg: 90 }}
            rightSection={<IconArrowRight size={16} />}
            radius="xl"
            fullWidth
          >
            Open App
          </Button>
        </Stack>
      </Drawer>
    </Paper>
  );
}
