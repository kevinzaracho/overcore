import {
  Button,
  PasswordInput,
  Stack,
  TextInput,
  Text,
  Alert,
} from "@mantine/core";
import { useForm } from "@mantine/form";
import { modals } from "@mantine/modals";
import { notifications } from "@mantine/notifications";
import { IconAlertTriangle, IconTrash } from "@tabler/icons-react";
import { useMutation } from "@tanstack/react-query";
import { zod4Resolver } from "mantine-form-zod-resolver";
import { useTranslation } from "react-i18next";
import { DeleteAccountSchema, type DeleteAccountData } from "@shared/schemas";
import { apiPost, ApiClientError } from "@lib/api";

const authUrl = import.meta.env.VITE_AUTH_URL || "https://auth.overcore.dev";

export function DeleteAccountContent() {
  const { t } = useTranslation("account");
  
  const form = useForm<DeleteAccountData>({
    mode: "uncontrolled",
    initialValues: {
      password: "",
      confirmText: "" as "DELETE",
    },
    validate: zod4Resolver(DeleteAccountSchema),
  });

  const mutation = useMutation({
    mutationFn: async (data: DeleteAccountData) => {
      return apiPost("/auth/delete-account", data);
    },
    onSuccess: () => {
      notifications.show({
        title: t("accountDeleted"),
        message: t("accountDeletedMessage"),
        color: "red",
        icon: <IconTrash size={16} />,
      });
      modals.close("delete-account");
      // Redirect to auth page
      window.location.href = authUrl;
    },
    onError: (error: Error) => {
      const message = error instanceof ApiClientError 
        ? error.message 
        : t("deleteAccountFailed");
      form.setErrors({ password: message });
    },
  });

  const handleSubmit = form.onSubmit((values) => {
    mutation.mutate(values);
  });

  return (
    <form onSubmit={handleSubmit}>
      <Stack gap="md">
        <Alert
          icon={<IconAlertTriangle size={16} />}
          color="red"
          variant="light"
        >
          <Text size="sm" fw={500}>{t("deleteAccountWarning")}</Text>
          <Text size="xs" c="dimmed" mt={4}>
            {t("deleteAccountWarningMessage")}
          </Text>
        </Alert>

        <PasswordInput
          label={t("password")}
          placeholder={t("passwordPlaceholder")}
          description={t("confirmWithPassword")}
          required
          withAsterisk
          key={form.key("password")}
          {...form.getInputProps("password")}
        />

        <TextInput
          label={t("typeDeleteToConfirm")}
          placeholder="DELETE"
          description={t("typeDeleteDescription")}
          required
          withAsterisk
          key={form.key("confirmText")}
          {...form.getInputProps("confirmText")}
        />

        <Button 
          type="submit" 
          loading={mutation.isPending} 
          fullWidth 
          color="red"
          leftSection={<IconTrash size={16} />}
        >
          {t("deleteAccountPermanently")}
        </Button>
      </Stack>
    </form>
  );
}
