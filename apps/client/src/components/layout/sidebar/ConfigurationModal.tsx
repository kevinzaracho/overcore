/**
 * ConfigurationModal - User configuration modal with scroll-based navigation
 *
 * Sections:
 * - Account: avatar, logout, login
 * - Devices: manage easy login devices
 * - Editor: editor preferences
 * - Hotkeys: keyboard shortcuts reference
 *
 * Uses manual scroll tracking for ToC navigation within ScrollArea
 */

import { openChangePassword } from "@features/account/components/ChangePassword/openChangePassword";
import { openManageEasyLogin } from "@features/account/components/ManageEasyLogin/openManageEasyLogin";
import { openModalChangeAvatar } from "@features/account/components/ModalChangeAvatar";
import { openModalLogout } from "@features/account/components/openModalLogout";
import { useGuestMode } from "@features/auth/hooks/useGuestMode";
import {
  Avatar,
  Box,
  Button,
  Divider,
  Group,
  Kbd,
  Loader,
  Modal,
  Paper,
  ScrollArea,
  Stack,
  Text,
  Title,
  UnstyledButton,
} from "@mantine/core";
import {
  IconDevices,
  IconKeyboard,
  IconLock,
  IconLogin2,
  IconLogout,
  IconMail,
  IconPencil,
  IconPhotoCircle,
  IconSettings,
  IconTrash,
  IconUser,
  IconUserQuestion,
} from "@tabler/icons-react";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import classes from "./ConfigurationModal.module.css";
import { useQuerySessionUser } from "./useQuerySessionUser";

const authUrl = import.meta.env.VITE_AUTH_URL || "https://auth.overcore.dev";

interface ConfigurationModalProps {
  opened: boolean;
  onClose: () => void;
}

export function ConfigurationModal({
  opened,
  onClose,
}: ConfigurationModalProps) {
  const { t } = useTranslation(["sidebar", "auth", "common"]);
  const { querySessionUser } = useQuerySessionUser();
  const { isGuestMode, isAuthenticated } = useGuestMode();

  // Viewport ref for ScrollArea
  const viewportRef = useRef<HTMLDivElement>(null);

  // Sections for fallback display
  const sections = [
    { id: "account", label: t("sidebar:account"), icon: IconUser },
    { id: "devices", label: t("sidebar:devices"), icon: IconDevices },
    { id: "editor", label: t("sidebar:editorSettings"), icon: IconSettings },
    { id: "hotkeys", label: t("sidebar:hotkeys"), icon: IconKeyboard },
  ];

  // Refs for each section to enable click-to-scroll
  const accountRef = useRef<HTMLHeadingElement>(null);
  const devicesRef = useRef<HTMLHeadingElement>(null);
  const editorRef = useRef<HTMLHeadingElement>(null);
  const hotkeysRef = useRef<HTMLHeadingElement>(null);
  const sectionRefs = [accountRef, devicesRef, editorRef, hotkeysRef];

  // Track active section manually based on scroll position
  const [activeIndex, setActiveIndex] = useState(0);

  // Handle scroll to update active section
  const handleScroll = (_position: { x: number; y: number }) => {
    if (!viewportRef.current) return;

    const viewport = viewportRef.current;
    const viewportHeight = viewport.clientHeight;

    // Find which section is most visible
    let newActiveIndex = 0;
    for (let i = sectionRefs.length - 1; i >= 0; i--) {
      const ref = sectionRefs[i];
      if (ref.current) {
        const rect = ref.current.getBoundingClientRect();
        const viewportRect = viewport.getBoundingClientRect();
        const relativeTop = rect.top - viewportRect.top;

        // If the section title is in the top half of the viewport, it's active
        if (relativeTop <= viewportHeight / 3) {
          newActiveIndex = i;
          break;
        }
      }
    }

    setActiveIndex(newActiveIndex);
  };

  // Scroll to section when clicking ToC item
  const scrollToSection = (index: number) => {
    const ref = sectionRefs[index];
    if (ref.current && viewportRef.current) {
      ref.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title={t("sidebar:configuration")}
      size="lg"
      centered
    >
      <Group align="flex-start" gap="md" wrap="nowrap">
        {/* Table of Contents - Left side */}
        <Paper
          shadow="md"
          withBorder
          p="sm"
          radius="md"
          w={"auto"}
          style={{ flexShrink: 0 }}
        >
          <Stack gap={4}>
            {sections.map((section, index) => {
              const Icon = section.icon;
              return (
                <UnstyledButton
                  key={section.id}
                  className={classes.control}
                  data-active={activeIndex === index || undefined}
                  onClick={() => scrollToSection(index)}
                >
                  <Group gap="xs" wrap="nowrap">
                    <Icon size="1rem" />
                    <Text size="sm">{section.label}</Text>
                  </Group>
                </UnstyledButton>
              );
            })}
          </Stack>
        </Paper>

        {/* Scrollable Content - Right side */}
        <ScrollArea
          h={450}
          offsetScrollbars
          style={{ flex: 1 }}
          viewportRef={viewportRef}
          onScrollPositionChange={handleScroll}
        >
          <Stack gap="xl" pr="md">
            {/* Account Section */}
            <Box>
              <Group gap="xs" mb="xs">
                <IconUser size="1rem" />
                <Title
                  ref={accountRef}
                  order={5}
                  data-config-heading={t("sidebar:account")}
                  style={{ scrollMarginTop: "1rem" }}
                >
                  {t("sidebar:account")}
                </Title>
              </Group>
              <Paper shadow="md" p="md" radius="md" withBorder>
                {/* Guest mode */}
                {isGuestMode && !isAuthenticated ? (
                  <Stack gap="sm">
                    <Group gap="sm">
                      <Avatar variant="light" color="orange" size={48}>
                        <IconUserQuestion size="1.5rem" />
                      </Avatar>
                      <Stack gap={2}>
                        <Text fw={600} c="orange">
                          {t("sidebar:guestModeTitle")}
                        </Text>
                        <Text size="xs" c="dimmed">
                          {t("sidebar:guestModeDescription")}
                        </Text>
                      </Stack>
                    </Group>

                    <Divider />

                    <Button
                      component="a"
                      href={authUrl}
                      leftSection={<IconLogin2 size="1rem" />}
                    >
                      {t("auth:login")}
                    </Button>
                    <Button
                      component="a"
                      href={`${authUrl}/auth/new`}
                      variant="light"
                      leftSection={<IconLogin2 size="1rem" />}
                    >
                      {t("auth:createAccount")}
                    </Button>
                  </Stack>
                ) : querySessionUser.isPending ? (
                  <Group justify="center" py="xl">
                    <Loader size="sm" />
                  </Group>
                ) : querySessionUser.data?.username ? (
                  <Stack gap="sm">
                    {/* User info */}
                    <Group gap="sm">
                      {querySessionUser.data.avatarUrl ? (
                        <Avatar
                          size={48}
                          src={querySessionUser.data.avatarUrl}
                        />
                      ) : (
                        <Avatar
                          variant="gradient"
                          size={48}
                          name={querySessionUser.data.username}
                          color="initials"
                        />
                      )}
                      <Stack gap={2}>
                        <Text fw={600}>{querySessionUser.data.username}</Text>
                        <Text size="xs" c="dimmed">
                          {querySessionUser.data.email || t("sidebar:noEmail")}
                        </Text>
                      </Stack>
                    </Group>

                    <Divider />

                    {/* Actions */}
                    <Group grow>
                      <Button
                        variant="light"
                        color="blue"
                        leftSection={<IconPhotoCircle size="1rem" />}
                        onClick={() => {
                          openModalChangeAvatar();
                          onClose();
                        }}
                      >
                        {t("sidebar:changeAvatar")}
                      </Button>

                      <Button
                        variant="light"
                        color="blue"
                        leftSection={<IconPencil size="1rem" />}
                        onClick={() => {
                          // TODO: openChangeUsername()
                          onClose();
                        }}
                      >
                        {t("sidebar:changeUsername")}
                      </Button>
                    </Group>

                    <Group grow>
                      <Button
                        variant="light"
                        color="yellow"
                        leftSection={<IconMail size="1rem" />}
                        onClick={() => {
                          // TODO: openChangeEmail()
                          onClose();
                        }}
                      >
                        {t("sidebar:changeEmail")}
                      </Button>

                      <Button
                        variant="light"
                        color="yellow"
                        leftSection={<IconLock size="1rem" />}
                        onClick={() => {
                          openChangePassword();
                          onClose();
                        }}
                      >
                        {t("sidebar:changePassword")}
                      </Button>
                    </Group>

                    <Group grow>
                      <Button
                        variant="light"
                        color="red"
                        leftSection={<IconLogout size="1rem" />}
                        onClick={() => {
                          openModalLogout();
                          onClose();
                        }}
                      >
                        {t("auth:logout")}
                      </Button>

                      <Button
                        variant="subtle"
                        color="red"
                        leftSection={<IconTrash size="1rem" />}
                        onClick={() => {
                          // TODO: openDeleteAccount()
                          onClose();
                        }}
                      >
                        {t("sidebar:deleteAccount")}
                      </Button>
                    </Group>
                  </Stack>
                ) : (
                  <Stack gap="sm">
                    <Text c="dimmed">{t("sidebar:notLoggedIn")}</Text>
                    <Button
                      component="a"
                      href={authUrl}
                      leftSection={<IconLogin2 size="1rem" />}
                    >
                      {t("auth:login")}
                    </Button>
                  </Stack>
                )}
              </Paper>
            </Box>

            {/* Devices Section */}
            <Box>
              <Group gap="xs" mb="xs">
                <IconDevices size="1rem" />
                <Title
                  ref={devicesRef}
                  order={5}
                  data-config-heading={t("sidebar:devices")}
                  style={{ scrollMarginTop: "1rem" }}
                >
                  {t("sidebar:devices")}
                </Title>
              </Group>
              <Paper shadow="md" p="md" radius="md" withBorder>
                <Stack gap="md">
                  <Text size="sm" c="dimmed">
                    {t("sidebar:devicesDescription")}
                  </Text>

                  {isAuthenticated ? (
                    <Button
                      variant="light"
                      leftSection={<IconDevices size="1rem" />}
                      onClick={() => {
                        openManageEasyLogin();
                        onClose();
                      }}
                    >
                      {t("sidebar:manageDevices")}
                    </Button>
                  ) : (
                    <Text size="sm" c="dimmed">
                      {t("sidebar:loginToManageDevices")}
                    </Text>
                  )}
                </Stack>
              </Paper>
            </Box>

            {/* Editor Section */}
            <Box>
              <Group gap="xs" mb="xs">
                <IconSettings size="1rem" />
                <Title
                  ref={editorRef}
                  order={5}
                  data-config-heading={t("sidebar:editorSettings")}
                  style={{ scrollMarginTop: "1rem" }}
                >
                  {t("sidebar:editorSettings")}
                </Title>
              </Group>
              <Paper shadow="md" p="md" radius="md" withBorder>
                <Stack gap="md">
                  <Text size="sm" c="dimmed">
                    {t("sidebar:editorSettingsDescription")}
                  </Text>

                  {/* Placeholder for future editor settings */}
                  <Text size="sm" c="dimmed" fs="italic">
                    {t("sidebar:comingSoon")}
                  </Text>
                </Stack>
              </Paper>
            </Box>

            {/* Hotkeys Section */}
            <Box>
              <Group gap="xs" mb="xs">
                <IconKeyboard size="1rem" />
                <Title
                  ref={hotkeysRef}
                  order={5}
                  data-config-heading={t("sidebar:hotkeys")}
                  style={{ scrollMarginTop: "1rem" }}
                >
                  {t("sidebar:hotkeys")}
                </Title>
              </Group>
              <Paper shadow="md" p="md" radius="md" withBorder>
                <Stack gap="md">
                  <Text size="sm" c="dimmed">
                    {t("sidebar:hotkeysDescription")}
                  </Text>

                  <Stack gap="xs">
                    <HotkeyRow
                      label={t("sidebar:hotkeysSave")}
                      keys={["⌘", "S"]}
                    />
                    <HotkeyRow
                      label={t("sidebar:hotkeysUndo")}
                      keys={["⌘", "Z"]}
                    />
                    <HotkeyRow
                      label={t("sidebar:hotkeysRedo")}
                      keys={["⌘", "⇧", "Z"]}
                    />
                    <HotkeyRow
                      label={t("sidebar:hotkeysDuplicate")}
                      keys={["⌘", "D"]}
                    />
                    <HotkeyRow
                      label={t("sidebar:hotkeysDelete")}
                      keys={["⌫"]}
                    />
                    <HotkeyRow
                      label={t("sidebar:hotkeysEscape")}
                      keys={["Esc"]}
                    />
                  </Stack>
                </Stack>
              </Paper>
            </Box>

            {/* Bottom spacing */}
            <Box h={20} />
          </Stack>
        </ScrollArea>
      </Group>
    </Modal>
  );
}

function HotkeyRow({ label, keys }: { label: string; keys: string[] }) {
  return (
    <Group justify="space-between">
      <Text size="sm">{label}</Text>
      <Group gap={4}>
        {keys.map((key, i) => (
          <Kbd key={i} size="sm">
            {key}
          </Kbd>
        ))}
      </Group>
    </Group>
  );
}
