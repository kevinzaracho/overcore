import {
  Button,
  PasswordInput,
  Stack,
  Switch,
  Text,
  Alert,
} from "@mantine/core";
import { useForm } from "@mantine/form";
import { modals } from "@mantine/modals";
import { notifications } from "@mantine/notifications";
import { IconAlertCircle, IconCheck } from "@tabler/icons-react";
import { useMutation } from "@tanstack/react-query";
import { zod4Resolver } from "mantine-form-zod-resolver";
import { useTranslation } from "react-i18next";
import { ChangePasswordSchema, type ChangePasswordData } from "@shared/schemas";
import { apiPost, ApiClientError } from "@lib/api";

export function ChangePasswordContent() {
  const { t } = useTranslation("account");
  
  const form = useForm<ChangePasswordData>({
    mode: "uncontrolled",
    initialValues: {
      currentPassword: "",
      newPassword: "",
      revokeOtherSessions: false,
    },
    validate: zod4Resolver(ChangePasswordSchema),
  });

  const mutation = useMutation({
    mutationFn: async (data: ChangePasswordData) => {
      return apiPost("/auth/change-password", data);
    },
    onSuccess: () => {
      notifications.show({
        title: t("passwordChanged"),
        message: t("passwordChangedMessage"),
        color: "green",
        icon: <IconCheck size={16} />,
      });
      modals.close("change-password");
    },
    onError: (error: Error) => {
      const message = error instanceof ApiClientError 
        ? error.message 
        : t("passwordChangeFailed");
      form.setErrors({ currentPassword: message });
    },
  });

  const handleSubmit = form.onSubmit((values) => {
    mutation.mutate(values);
  });

  return (
    <form onSubmit={handleSubmit}>
      <Stack gap="md">
        <PasswordInput
          label={t("currentPassword")}
          placeholder={t("currentPasswordPlaceholder")}
          required
          withAsterisk
          key={form.key("currentPassword")}
          {...form.getInputProps("currentPassword")}
        />

        <PasswordInput
          label={t("newPassword")}
          placeholder={t("newPasswordPlaceholder")}
          description={t("atLeastSixChars")}
          required
          withAsterisk
          key={form.key("newPassword")}
          {...form.getInputProps("newPassword")}
        />

        <Switch
          label={t("signOutFromOtherDevices")}
          description={t("signOutFromOtherDevicesDescription")}
          key={form.key("revokeOtherSessions")}
          {...form.getInputProps("revokeOtherSessions", { type: "checkbox" })}
        />

        {mutation.isError && (
          <Alert
            icon={<IconAlertCircle size={16} />}
            color="red"
            variant="light"
          >
            <Text size="sm">{mutation.error.message}</Text>
          </Alert>
        )}

        <Button type="submit" loading={mutation.isPending} fullWidth>
          {t("changePassword")}
        </Button>
      </Stack>
    </form>
  );
}
