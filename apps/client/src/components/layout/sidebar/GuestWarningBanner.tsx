import { Alert, Button, Group, Text } from "@mantine/core";
import { IconAlertTriangle } from "@tabler/icons-react";
import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import { useGuestMode } from "@features/auth/hooks/useGuestMode";

/**
 * Banner that shows a warning when the user is in guest mode.
 * Displayed in the sidebar to remind users that their data is only local.
 */
export function GuestWarningBanner() {
  const { isGuestMode, isAuthenticated } = useGuestMode();
  const { t } = useTranslation(["sidebar", "auth"]);

  // Don't show if authenticated or not in guest mode
  if (isAuthenticated || !isGuestMode) {
    return null;
  }

  return (
    <Alert
      variant="light"
      color="orange"
      radius="md"
      icon={<IconAlertTriangle size="1rem" />}
      p="xs"
    >
      <Text size="xs" fw={500} mb={4}>
        {t("sidebar:guestWarningShort")}
      </Text>
      <Text size="xs" c="dimmed" mb="xs">
        {t("sidebar:guestModeDescription")}
      </Text>
      <Group gap="xs">
        <Button
          component={Link}
          to="/auth"
          size="compact-xs"
          variant="filled"
          color="orange"
        >
          {t("auth:login")}
        </Button>
        <Button
          component={Link}
          to="/auth/new"
          size="compact-xs"
          variant="light"
          color="orange"
        >
          {t("auth:createAccount")}
        </Button>
      </Group>
    </Alert>
  );
}
