import { Box, Container, Group, Stack, Text, Anchor } from "@mantine/core";
import { IconBrandGithub, IconBrandTwitter } from "@tabler/icons-react";
import { Logo } from "./Logo";
import classes from "./Footer.module.css";

const APP_URL = import.meta.env.VITE_APP_URL ?? "https://app.overcore.dev";

const footerLinks = {
  product: [
    { label: "Features", href: "#features" },
    { label: "Components", href: "#components" },
    { label: "Open App", href: APP_URL },
  ],
  resources: [
    { label: "Documentation", href: "https://github.com/kvnzrch/overcore" },
    { label: "GitHub", href: "https://github.com/kvnzrch/overcore" },
  ],
  legal: [
    { label: "Terms", href: `${APP_URL}/terms` },
    { label: "Privacy", href: `${APP_URL}/privacy` },
  ],
};

export function Footer() {
  return (
    <Box component="footer" className={classes.footer}>
      <Container size="lg">
        <div className={classes.inner}>
          <div className={classes.brand}>
            <Group gap="xs" mb="md">
              <Logo size={24} />
              <Text fw={600} size="lg" c="white">
                overcore
              </Text>
            </Group>
            <Text size="sm" c="dimmed" maw={300}>
              Visual design system editor for Mantine. Build themes, construct
              pages, and ship production-ready UI.
            </Text>
            <Group gap="md" mt="lg">
              <Anchor
                href="https://github.com/kvnzrch/overcore"
                target="_blank"
                c="dimmed"
                className={classes.socialLink}
              >
                <IconBrandGithub size={20} />
              </Anchor>
              <Anchor
                href="https://x.com/kvnzrch"
                target="_blank"
                c="dimmed"
                className={classes.socialLink}
              >
                <IconBrandTwitter size={20} />
              </Anchor>
            </Group>
          </div>

          <div className={classes.groups}>
            <Stack gap="xs">
              <Text fw={600} size="sm" c="white" mb="xs">
                Product
              </Text>
              {footerLinks.product.map((link) => (
                <Anchor
                  key={link.label}
                  href={link.href}
                  size="sm"
                  c="dimmed"
                  className={classes.link}
                >
                  {link.label}
                </Anchor>
              ))}
            </Stack>

            <Stack gap="xs">
              <Text fw={600} size="sm" c="white" mb="xs">
                Resources
              </Text>
              {footerLinks.resources.map((link) => (
                <Anchor
                  key={link.label}
                  href={link.href}
                  target="_blank"
                  size="sm"
                  c="dimmed"
                  className={classes.link}
                >
                  {link.label}
                </Anchor>
              ))}
            </Stack>

            <Stack gap="xs">
              <Text fw={600} size="sm" c="white" mb="xs">
                Legal
              </Text>
              {footerLinks.legal.map((link) => (
                <Anchor
                  key={link.label}
                  href={link.href}
                  size="sm"
                  c="dimmed"
                  className={classes.link}
                >
                  {link.label}
                </Anchor>
              ))}
            </Stack>
          </div>
        </div>

        <Box className={classes.bottom}>
          <Text size="xs" c="dimmed">
            © {new Date().getFullYear()} Kevin Zaracho. MIT License.
          </Text>
        </Box>
      </Container>
    </Box>
  );
}
