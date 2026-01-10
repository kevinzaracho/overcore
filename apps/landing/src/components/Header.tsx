import {
  Box,
  Button,
  Container,
  Group,
  Text,
  Burger,
  Drawer,
  Stack,
} from "@mantine/core";
import { useDisclosure, useWindowScroll } from "@mantine/hooks";
import { IconArrowRight } from "@tabler/icons-react";
import { Logo } from "./Logo";
import classes from "./Header.module.css";

const APP_URL = import.meta.env.VITE_APP_URL ?? "https://app.overcore.dev";

const links = [
  { label: "Features", href: "#features" },
  { label: "Components", href: "#components" },
  { label: "Docs", href: "https://github.com/kvnzrch/overcore" },
];

export function Header() {
  const [opened, { toggle, close }] = useDisclosure(false);
  const [scroll] = useWindowScroll();
  const scrolled = scroll.y > 20;

  return (
    <Box
      component="header"
      className={classes.header}
      data-scrolled={scrolled || undefined}
    >
      <Container size="lg" className={classes.inner}>
        <Group gap="xs">
          <Logo size={28} />
          <Text fw={600} size="lg" className={classes.logoText}>
            overcore
          </Text>
        </Group>

        <Group gap="xl" visibleFrom="sm">
          {links.map((link) => (
            <Text
              key={link.label}
              component="a"
              href={link.href}
              className={classes.link}
              size="sm"
            >
              {link.label}
            </Text>
          ))}
        </Group>

        <Group gap="sm" visibleFrom="sm">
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
          color="white"
        />
      </Container>

      <Drawer
        opened={opened}
        onClose={close}
        size="100%"
        padding="md"
        hiddenFrom="sm"
        zIndex={1000000}
        styles={{
          body: { backgroundColor: "#0a0a0a" },
          header: { backgroundColor: "#0a0a0a" },
        }}
      >
        <Stack gap="lg" pt="xl">
          {links.map((link) => (
            <Text
              key={link.label}
              component="a"
              href={link.href}
              size="lg"
              fw={500}
              c="white"
              onClick={close}
              style={{ textDecoration: "none" }}
            >
              {link.label}
            </Text>
          ))}
          <Button
            component="a"
            href={APP_URL}
            variant="gradient"
            gradient={{ from: "blue", to: "cyan", deg: 90 }}
            rightSection={<IconArrowRight size={16} />}
            radius="xl"
            size="lg"
            fullWidth
            mt="md"
          >
            Open App
          </Button>
        </Stack>
      </Drawer>
    </Box>
  );
}
