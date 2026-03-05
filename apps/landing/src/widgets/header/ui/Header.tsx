/**
 * Header Widget
 *
 * Site header with navigation, logo, and color scheme toggle.
 */

import { Button, Container, Group, Title, Paper } from "@mantine/core";
import { useWindowScroll } from "@mantine/hooks";
import { IconArrowRight } from "@tabler/icons-react";
import { useTranslation } from "react-i18next";
import { ColorSchemeMenu, LanguageMenu } from "@/shared/ui";
import { OvercoreIcon } from "@overcore/brand";
import { APP_URL } from "@/shared/config";

export function Header() {
  const { t } = useTranslation("common");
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
      <Container size="lg" py="xs">
        <Group justify="space-between">
          {/* Left side - Logo */}
          <Paper
            px={"sm"}
            /* h={36} */
            py={"xs"}
            radius="xl"
            shadow={scrolled ? undefined : "sm"}
            style={{
              cursor: "pointer",
              backgroundColor: scrolled ? "transparent" : undefined,
              transition: "background-color 0.2s, box-shadow 0.2s",
            }}
            onClick={() => {
              window.scrollTo({ top: 0, behavior: "smooth" });
              history.replaceState(null, "", window.location.pathname);
            }}
          >
            <Group gap="xs" align="center" h={"100%"}>
              <OvercoreIcon size={28} />
              <Title
                order={3}
                fz="1.25rem"
                ff="'Nunito', sans-serif"
                fw="bold"
                visibleFrom="xs"
              >
                Overcore
              </Title>
            </Group>
          </Paper>

          {/* Desktop - Right side */}
          <Paper
            pl={"sm"}
            radius="xl"
            shadow={scrolled ? undefined : "sm"}
            visibleFrom="sm"
            style={{
              backgroundColor: scrolled ? "transparent" : undefined,
              transition: "background-color 0.2s, box-shadow 0.2s",
            }}
          >
            <Group gap="xs">
              <LanguageMenu />
              <ColorSchemeMenu />

              <Button
                component="a"
                href={APP_URL}
                variant="gradient"
                rightSection={<IconArrowRight size={16} />}
                radius="xl"
                size="sm"
              >
                {t("openApp")}
              </Button>
            </Group>
          </Paper>

          {/* Mobile - Right side */}
          <Paper
            pl={"sm"}
            radius="xl"
            shadow={scrolled ? undefined : "sm"}
            hiddenFrom="sm"
            style={{
              backgroundColor: scrolled ? "transparent" : undefined,
              transition: "background-color 0.2s, box-shadow 0.2s",
            }}
          >
            <Group gap="xs">
              <LanguageMenu />
              <ColorSchemeMenu disableHotkey />
              <Button
                component="a"
                href={APP_URL}
                variant="gradient"
                rightSection={<IconArrowRight size={14} />}
                radius="xl"
                size="xs"
              >
                {t("openApp")}
              </Button>
            </Group>
          </Paper>
        </Group>
      </Container>
    </Paper>
  );
}
