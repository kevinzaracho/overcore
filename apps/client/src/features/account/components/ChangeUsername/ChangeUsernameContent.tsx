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
import { IconAlertCircle, IconCheck } from "@tabler/icons-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { zod4Resolver } from "mantine-form-zod-resolver";
import { useTranslation } from "react-i18next";
import { ChangeUsernameSchema, type ChangeUsernameData } from "@shared/schemas";
import { apiPost, ApiClientError } from "@lib/api";

export function ChangeUsernameContent() {
  const { t } = useTranslation("account");
  const queryClient = useQueryClient();
  
  const form = useForm<ChangeUsernameData>({
    mode: "uncontrolled",
    initialValues: {
      newUsername: "",
      password: "",
    },
    validate: zod4Resolver(ChangeUsernameSchema),
  });

  const mutation = useMutation({
    mutationFn: async (data: ChangeUsernameData) => {
      return apiPost("/auth/change-username", data);
    },
    onSuccess: () => {
      notifications.show({
        title: t("usernameChanged"),
        message: t("usernameChangedMessage"),
        color: "green",
        icon: <IconCheck size={16} />,
      });
      queryClient.invalidateQueries({ queryKey: ["session-user"] });
      modals.close("change-username");
    },
    onError: (error: Error) => {
      const message = error instanceof ApiClientError 
        ? error.message 
        : t("usernameChangeFailed");
      form.setErrors({ newUsername: message });
    },
  });

  const handleSubmit = form.onSubmit((values) => {
    mutation.mutate(values);
  });

  return (
    <form onSubmit={handleSubmit}>
      <Stack gap="md">
        <TextInput
          label={t("newUsername")}
          placeholder={t("newUsernamePlaceholder")}
          description={t("usernameRequirements")}
          required
          withAsterisk
          key={form.key("newUsername")}
          {...form.getInputProps("newUsername")}
        />

        <PasswordInput
          label={t("password")}
          placeholder={t("passwordPlaceholder")}
          description={t("confirmWithPassword")}
          required
          withAsterisk
          key={form.key("password")}
          {...form.getInputProps("password")}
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
          {t("changeUsername")}
        </Button>
      </Stack>
    </form>
  );
}
