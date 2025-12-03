import { Text } from "@mantine/core";
import { modals } from "@mantine/modals";
import { LogoutTitle } from "./LogoutTitle";

export function openModalLogout() {
  modals.openConfirmModal({
    modalId: "logout-confirmation",
    title: "Ready to sign out?",
    size: "md",
    withCloseButton: false,
    children: (
      <>
        <Text size="sm">
          Your work is safely stored in the cloud, so you can pick up where you
          left off after logging back in.
        </Text>
        <Text size="xs" c="dimmed" mt="xs">
          You can sign back in anytime with your credentials.
        </Text>
      </>
    ),
    labels: { confirm: "Log out", cancel: "Stay signed in" },
    confirmProps: { color: "red", fw: 600 },
    cancelProps: { variant: "subtle" },
    closeOnConfirm: false,
    onConfirm: () => {
      modals.updateModal({
        modalId: "logout-confirmation",
        title: <LogoutTitle />,
        children: <Text size="sm">Please wait a moment.</Text>,
        labels: { confirm: null, cancel: null },
        closeOnConfirm: false,
        withCloseButton: false,
        closeOnClickOutside: false,
        closeOnEscape: false,
        cancelProps: {
          display: "none",
        },
        confirmProps: {
          display: "none",
        },
      });
    },
  });
}
