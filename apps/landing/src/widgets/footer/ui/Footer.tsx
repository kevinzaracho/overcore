/**
 * Footer Widget
 *
 * Site footer with navigation links, social links, and legal modals.
 */

import { LegalContent } from "@/features/legal-modal";
import { OvercoreIcon } from "@overcore/brand";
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
import { useTranslation } from "react-i18next";
import { APP_URL } from "@/shared/config";

function openLegalModal(type: "terms" | "privacy") {
  modals.open({
    title: (
      <Group gap="xs">
        <OvercoreIcon size={28} />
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
  const { t } = useTranslation("landing");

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
              <OvercoreIcon size={28} />
              <Title order={4} ff="'Nunito', sans-serif" fw="bold">
                Overcore
              </Title>
            </Group>
            <Text size="sm" c="dimmed">
              {t("footer.tagline")}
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
                {t("footer.product")}
              </Text>
              <Anchor
                href="#features"
                size="sm"
                c="dimmed"
                underline="hover"
              >
                {t("footer.features")}
              </Anchor>
              <Anchor
                href="#demo"
                size="sm"
                c="dimmed"
                underline="hover"
              >
                {t("footer.playground")}
              </Anchor>
              <Anchor
                href={APP_URL}
                size="sm"
                c="dimmed"
                underline="hover"
              >
                {t("footer.openApp")}
              </Anchor>
            </Stack>

            <Stack gap="xs">
              <Text fw={600} size="sm" mb="xs">
                {t("footer.legal")}
              </Text>
              <Anchor
                component="button"
                size="sm"
                c="dimmed"
                underline="hover"
                onClick={() => openLegalModal("terms")}
              >
                {t("footer.terms")}
              </Anchor>
              <Anchor
                component="button"
                size="sm"
                c="dimmed"
                underline="hover"
                onClick={() => openLegalModal("privacy")}
              >
                {t("footer.privacy")}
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
            {t("footer.copyright", { year: new Date().getFullYear() })}
          </Text>
        </Box>
      </Container>
    </Box>
  );
}
