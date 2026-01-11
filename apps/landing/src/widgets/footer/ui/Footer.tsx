/**
 * Footer Widget
 *
 * Site footer with navigation links, social links, and legal modals.
 */

import { LegalContent } from "@/features/legal-modal";
import { Logo } from "@/shared/ui";
import {
  Anchor,
  Box,
  Container,
  Group,
  Stack,
  Text,
  Title,
} from "@mantine/core";
import { modals } from "@mantine/modals";
import { IconBrandX, IconWorldWww } from "@tabler/icons-react";
import { footerLinks } from "../lib/footer-links";

function openLegalModal(type: "terms" | "privacy") {
  modals.open({
    title: (
      <Group gap="xs">
        <Logo size={28} />
        <Title order={4} ff="'Nunito', sans-serif" fw="bold">
          Overcore
        </Title>
      </Group>
    ),
    size: "xl",
    children: <LegalContent type={type} />,
  });
}

export function Footer() {
  return (
    <Box
      component="footer"
      py="xl"
      bg="light-dark(var(--mantine-color-gray-1), var(--mantine-color-dark-8))"
    >
      <Container size="lg">
        <Group justify="space-between" align="flex-start" wrap="wrap" gap="xl">
          <Stack gap="md">
            <Group gap="xs">
              <Logo size={28} />
              <Title order={4} ff="'Nunito', sans-serif" fw="bold">
                Overcore
              </Title>
            </Group>
            <Text size="sm" c="dimmed">
              The visual platform for building real Mantine UI.
            </Text>
            <Group gap="md">
              <Anchor
                href="https://kevinzaracho.com/"
                target="_blank"
                c="dimmed"
              >
                <IconWorldWww size={20} />
              </Anchor>
              <Anchor href="https://x.com/kvnzrch" target="_blank" c="dimmed">
                <IconBrandX size={20} />
              </Anchor>
            </Group>
          </Stack>

          <Group gap={60} align="flex-start">
            <Stack gap="xs">
              <Text fw={600} size="sm" mb="xs">
                Product
              </Text>
              {footerLinks.product.map((link) => (
                <Anchor
                  key={link.label}
                  href={link.href}
                  size="sm"
                  c="dimmed"
                  underline="hover"
                >
                  {link.label}
                </Anchor>
              ))}
            </Stack>

            <Stack gap="xs">
              <Text fw={600} size="sm" mb="xs">
                Legal
              </Text>
              <Anchor
                component="button"
                size="sm"
                c="dimmed"
                underline="hover"
                onClick={() => openLegalModal("terms")}
              >
                Terms
              </Anchor>
              <Anchor
                component="button"
                size="sm"
                c="dimmed"
                underline="hover"
                onClick={() => openLegalModal("privacy")}
              >
                Privacy
              </Anchor>
            </Stack>
          </Group>
        </Group>

        <Box
          mt="xl"
          pt="xl"
          style={{
            borderTop:
              "1px solid light-dark(var(--mantine-color-gray-3), var(--mantine-color-dark-5))",
          }}
        >
          <Text size="xs" c="dimmed" ta="center">
            © {new Date().getFullYear()} Overcore. All rights reserved.
          </Text>
        </Box>
      </Container>
    </Box>
  );
}
