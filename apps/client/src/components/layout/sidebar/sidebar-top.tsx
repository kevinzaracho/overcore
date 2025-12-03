import {
  ActionIcon,
  Avatar,
  Box,
  Button,
  Group,
  Indicator,
  Loader,
  Menu,
  MenuDivider,
  MenuDropdown,
  MenuItem,
  MenuLabel,
  MenuSub,
  MenuSubDropdown,
  MenuSubItem,
  MenuSubTarget,
  MenuTarget,
  Stack,
  Title,
  Tooltip,
} from "@mantine/core";
import { modals } from "@mantine/modals";
import {
  IconDevices,
  IconDotsVertical,
  IconInfoCircle,
  IconLicense,
  IconLock,
  IconLogin2,
  IconLogout,
  IconPhotoCircle,
  IconScript,
  IconTrash,
  IconUserX,
} from "@tabler/icons-react";
import { Link } from "react-router";
import { openChangePassword } from "@features/account/components/ChangePassword/openChangePassword";
import { openManageEasyLogin } from "@features/account/components/ManageEasyLogin/openManageEasyLogin";
import { openModalChangeAvatar } from "@features/account/components/ModalChangeAvatar";
import { openModalLogout } from "@features/account/components/openModalLogout";
import { LogoText } from "@features/auth/components/LogoText";
import { openLicensesModal } from "@features/auth/openLicensesModal";
import { TermsOrPrivacy } from "@features/auth/TermsOrPrivacy";
import { localFonts } from "@hooks/fonts/local-fonts";
import { AboutModalContent } from "./about";
import { RenderMainFavicon } from "./render-main-favicon";
import { useQuerySessionUser } from "./useQuerySessionUser";
import { OperationsIndicators } from "./OperationsIndicators";
import { UpdateIndicator } from "./UpdateIndicator";

export function SidebarTop() {
  return (
    <Group p={"sm"} justify="space-between" align="center">
      <LogoButton />

      <Group gap={"xs"}>
        <OperationsIndicators />

        <UpdateIndicator />

        <ButtonAccount />
      </Group>
    </Group>
  );
}

export function LogoButton() {
  return (
    <Tooltip label="Go to Start Page" openDelay={500}>
      <Button
        component={Link}
        to={"/"}
        variant="subtle"
        px={"xs"}
        py={"0.25rem"}
        style={{
          boxSizing: "content-box",
        }}
      >
        <Group align="center">
          <Box w={"2rem"} h={"2rem"}>
            <RenderMainFavicon />
          </Box>

          <Stack gap={0}>
            <Title
              order={3}
              fz={"1.5rem"}
              ff={localFonts.dosis.fontFamily}
              fw={"bold"}
            >
              Studio
            </Title>
          </Stack>
        </Group>
      </Button>
    </Tooltip>
  );
}

function ButtonAccount() {
  const { querySessionUser } = useQuerySessionUser();

  return (
    <Menu>
      <MenuTarget>
        <ActionIcon w={32} h={32} variant="transparent" radius={"100%"}>
          <Indicator color="green" withBorder>
            <Box w={32} h={32}>
              {querySessionUser.isPending ? (
                <Avatar variant="default" size={32}>
                  <Loader size={"xs"} />
                </Avatar>
              ) : querySessionUser.data?.avatarUrl ? (
                <Avatar size={32} src={querySessionUser.data.avatarUrl} />
              ) : querySessionUser.data?.username ? (
                <Avatar
                  variant="gradient"
                  size={32}
                  name={querySessionUser.data.username}
                  color="initials"
                />
              ) : (
                <Avatar variant="default" size={32}>
                  <IconUserX size={"1rem"} />
                </Avatar>
              )}
            </Box>
          </Indicator>
        </ActionIcon>
      </MenuTarget>

      <MenuDropdown>
        {!querySessionUser.data?.username ? (
          <MenuLabel>Account</MenuLabel>
        ) : (
          <MenuLabel>{querySessionUser.data.username}</MenuLabel>
        )}

        {querySessionUser.isPending ? (
          <MenuItem disabled leftSection={<Loader size={"1rem"} />}>
            Wait a moment
          </MenuItem>
        ) : querySessionUser.data?.username ? (
          <>
            <MenuItem
              onClick={() => {
                openModalChangeAvatar();
              }}
              leftSection={<IconPhotoCircle size={"1rem"} />}
            >
              Change Avatar
            </MenuItem>

            <MenuItem
              onClick={() => {
                openModalLogout();
              }}
              color="red"
              leftSection={<IconLogout size={"1rem"} />}
            >
              Logout
            </MenuItem>

            <MenuSub>
              <MenuSubTarget>
                <MenuSubItem leftSection={<IconDotsVertical size={"1rem"} />}>
                  More
                </MenuSubItem>
              </MenuSubTarget>

              <MenuSubDropdown>
                <MenuItem
                  onClick={() => {
                    openManageEasyLogin();
                  }}
                  leftSection={<IconDevices size={"1rem"} />}
                >
                  Devices
                </MenuItem>

                <MenuItem
                  onClick={() => {
                    openChangePassword();
                  }}
                  leftSection={<IconLock size={"1rem"} />}
                >
                  Change Password
                </MenuItem>

                <MenuItem color="red" leftSection={<IconTrash size={"1rem"} />}>
                  Delete Account
                </MenuItem>
              </MenuSubDropdown>
            </MenuSub>
          </>
        ) : (
          <MenuItem leftSection={<IconLogin2 size={"1rem"} />}>Login</MenuItem>
        )}

        <MenuDivider />

        <MenuLabel>Other</MenuLabel>

        <MenuItemAbout />

        <MenuItem
          leftSection={<IconScript size={"1rem"} />}
          onClick={() => {
            modals.open({
              overlayProps: {
                backgroundOpacity: 1,
              },
              title: <LogoText />,
              size: "xl",
              children: <TermsOrPrivacy toLoad="terms" />,
            });
          }}
        >
          Terms of Service
        </MenuItem>

        <MenuItem
          leftSection={<IconScript size={"1rem"} />}
          onClick={() => {
            modals.open({
              overlayProps: {
                backgroundOpacity: 1,
              },
              title: <LogoText />,
              size: "xl",
              children: <TermsOrPrivacy toLoad="privacy" />,
            });
          }}
        >
          Privacy Policy
        </MenuItem>

        <MenuItem
          leftSection={<IconLicense size={"1rem"} />}
          onClick={openLicensesModal}
        >
          Open Source Licenses
        </MenuItem>
      </MenuDropdown>
    </Menu>
  );
}

function MenuItemAbout() {
  function openModalAbout() {
    modals.open({
      modalId: "about-modal",
      centered: true,
      size: "xs",
      withCloseButton: false,
      children: <AboutModalContent />,
      padding: 0,
      radius: "lg",
      styles: {
        content: {
          overflow: "hidden",
        },
      },
    });
  }

  return (
    <MenuItem
      onClick={openModalAbout}
      leftSection={<IconInfoCircle size={"1rem"} />}
    >
      About
    </MenuItem>
  );
}
