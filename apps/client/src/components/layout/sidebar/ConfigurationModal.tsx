/**
 * ConfigurationModal - User configuration modal with vertical tabs
 *
 * Tabs:
 * - Account: avatar, logout, login
 * - Devices: manage easy login devices
 * - Editor: editor preferences
 * - Hotkeys: keyboard shortcuts reference
 */

import {
  Avatar,
  Box,
  Button,
  Divider,
  Group,
  Kbd,
  Loader,
  Modal,
  ScrollArea,
  Stack,
  Tabs,
  Text,
  Title,
} from "@mantine/core";
import {
  IconDevices,
  IconKeyboard,
  IconLogin2,
  IconLogout,
  IconPencil,
  IconPhotoCircle,
  IconSettings,
  IconTrash,
  IconUser,
  IconUserQuestion,
} from "@tabler/icons-react";
import { useTranslation } from "react-i18next";
import { openChangePassword } from "@features/account/components/ChangePassword/openChangePassword";
import { openManageEasyLogin } from "@features/account/components/ManageEasyLogin/openManageEasyLogin";
import { openModalChangeAvatar } from "@features/account/components/ModalChangeAvatar";
import { openModalLogout } from "@features/account/components/openModalLogout";
import { useGuestMode } from "@features/auth/hooks/useGuestMode";
import { useQuerySessionUser } from "./useQuerySessionUser";

const authUrl = import.meta.env.VITE_AUTH_URL || "https://auth.overcore.dev";

interface ConfigurationModalProps {
  opened: boolean;
  onClose: () => void;
}

export function ConfigurationModal({ opened, onClose }: ConfigurationModalProps) {
  const { t } = useTranslation(["sidebar", "auth", "common"]);
  const { querySessionUser } = useQuerySessionUser();
  const { isGuestMode, isAuthenticated } = useGuestMode();

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title={t("sidebar:configuration")}
      size="lg"
      centered
    >
      <Tabs defaultValue="account" orientation="vertical">
        <Tabs.List w={160}>
          <Tabs.Tab value="account" leftSection={<IconUser size="1rem" />}>
            {t("sidebar:account")}
          </Tabs.Tab>
          <Tabs.Tab value="devices" leftSection={<IconDevices size="1rem" />}>
            {t("sidebar:devices")}
          </Tabs.Tab>
          <Tabs.Tab value="editor" leftSection={<IconSettings size="1rem" />}>
            {t("sidebar:editorSettings")}
          </Tabs.Tab>
          <Tabs.Tab value="hotkeys" leftSection={<IconKeyboard size="1rem" />}>
            {t("sidebar:hotkeys")}
          </Tabs.Tab>
        </Tabs.List>

        <Box pl="md" style={{ flex: 1 }}>
          {/* Account Tab */}
          <Tabs.Panel value="account">
            <ScrollArea h={400} offsetScrollbars>
              <Stack gap="md">
                <Title order={5}>{t("sidebar:account")}</Title>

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
                        <Avatar size={48} src={querySessionUser.data.avatarUrl} />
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
                    <Button
                      variant="light"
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
                      leftSection={<IconPencil size="1rem" />}
                      onClick={() => {
                        openChangePassword();
                        onClose();
                      }}
                    >
                      {t("sidebar:changePassword")}
                    </Button>

                    <Divider />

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
                      size="xs"
                      leftSection={<IconTrash size="0.875rem" />}
                    >
                      {t("sidebar:deleteAccount")}
                    </Button>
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
              </Stack>
            </ScrollArea>
          </Tabs.Panel>

          {/* Devices Tab */}
          <Tabs.Panel value="devices">
            <ScrollArea h={400} offsetScrollbars>
              <Stack gap="md">
                <Title order={5}>{t("sidebar:devices")}</Title>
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
            </ScrollArea>
          </Tabs.Panel>

          {/* Editor Tab */}
          <Tabs.Panel value="editor">
            <ScrollArea h={400} offsetScrollbars>
              <Stack gap="md">
                <Title order={5}>{t("sidebar:editorSettings")}</Title>
                <Text size="sm" c="dimmed">
                  {t("sidebar:editorSettingsDescription")}
                </Text>

                {/* Placeholder for future editor settings */}
                <Text size="sm" c="dimmed" fs="italic">
                  {t("sidebar:comingSoon")}
                </Text>
              </Stack>
            </ScrollArea>
          </Tabs.Panel>

          {/* Hotkeys Tab */}
          <Tabs.Panel value="hotkeys">
            <ScrollArea h={400} offsetScrollbars>
              <Stack gap="md">
                <Title order={5}>{t("sidebar:hotkeys")}</Title>
                <Text size="sm" c="dimmed">
                  {t("sidebar:hotkeysDescription")}
                </Text>

                <Stack gap="xs">
                  <HotkeyRow label={t("sidebar:hotkeysSave")} keys={["⌘", "S"]} />
                  <HotkeyRow label={t("sidebar:hotkeysUndo")} keys={["⌘", "Z"]} />
                  <HotkeyRow label={t("sidebar:hotkeysRedo")} keys={["⌘", "⇧", "Z"]} />
                  <HotkeyRow label={t("sidebar:hotkeysDuplicate")} keys={["⌘", "D"]} />
                  <HotkeyRow label={t("sidebar:hotkeysDelete")} keys={["⌫"]} />
                  <HotkeyRow label={t("sidebar:hotkeysEscape")} keys={["Esc"]} />
                </Stack>
              </Stack>
            </ScrollArea>
          </Tabs.Panel>
        </Box>
      </Tabs>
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
