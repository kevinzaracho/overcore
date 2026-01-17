import { useState } from "react";
import {
  Button,
  PasswordInput,
  Stack,
  TextInput,
  Text,
  Alert,
  PinInput,
  Group,
} from "@mantine/core";
import { useForm } from "@mantine/form";
import { modals } from "@mantine/modals";
import { notifications } from "@mantine/notifications";
import { IconAlertCircle, IconCheck, IconMail } from "@tabler/icons-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { zod4Resolver } from "mantine-form-zod-resolver";
import { useTranslation } from "react-i18next";
import { ChangeEmailRequestSchema, ChangeEmailConfirmSchema, type ChangeEmailRequestData, type ChangeEmailConfirmData } from "@shared/schemas";
import { apiPost, apiPatch, ApiClientError } from "@lib/api";

export function ChangeEmailContent() {
  const { t } = useTranslation("account");
  const queryClient = useQueryClient();
  const [step, setStep] = useState<"request" | "confirm">("request");
  const [newEmail, setNewEmail] = useState("");
  
  const requestForm = useForm<ChangeEmailRequestData>({
    mode: "uncontrolled",
    initialValues: {
      newEmail: "",
      password: "",
    },
    validate: zod4Resolver(ChangeEmailRequestSchema),
  });

  const confirmForm = useForm<ChangeEmailConfirmData>({
    mode: "uncontrolled",
    initialValues: {
      code: "",
    },
    validate: zod4Resolver(ChangeEmailConfirmSchema),
  });

  const requestMutation = useMutation({
    mutationFn: async (data: ChangeEmailRequestData) => {
      return apiPost("/auth/change-email", data);
    },
    onSuccess: (_, variables) => {
      setNewEmail(variables.newEmail);
      setStep("confirm");
      notifications.show({
        title: t("verificationCodeSent"),
        message: t("verificationCodeSentMessage"),
        color: "blue",
        icon: <IconMail size={16} />,
      });
    },
    onError: (error: Error) => {
      const message = error instanceof ApiClientError 
        ? error.message 
        : t("emailChangeFailed");
      requestForm.setErrors({ newEmail: message });
    },
  });

  const confirmMutation = useMutation({
    mutationFn: async (data: ChangeEmailConfirmData) => {
      return apiPatch("/auth/change-email", data);
    },
    onSuccess: () => {
      notifications.show({
        title: t("emailChanged"),
        message: t("emailChangedMessage"),
        color: "green",
        icon: <IconCheck size={16} />,
      });
      queryClient.invalidateQueries({ queryKey: ["session-user"] });
      modals.close("change-email");
    },
    onError: (error: Error) => {
      const message = error instanceof ApiClientError 
        ? error.message 
        : t("invalidCode");
      confirmForm.setErrors({ code: message });
    },
  });

  const handleRequestSubmit = requestForm.onSubmit((values) => {
    requestMutation.mutate(values);
  });

  const handleConfirmSubmit = confirmForm.onSubmit((values) => {
    confirmMutation.mutate(values);
  });

  if (step === "confirm") {
    return (
      <form onSubmit={handleConfirmSubmit}>
        <Stack gap="md">
          <Text size="sm" c="dimmed">
            {t("verificationCodeSentTo", { email: newEmail })}
          </Text>

          <Group justify="center">
            <PinInput
              length={6}
              type="number"
              oneTimeCode
              key={confirmForm.key("code")}
              {...confirmForm.getInputProps("code")}
            />
          </Group>

          {confirmMutation.isError && (
            <Alert
              icon={<IconAlertCircle size={16} />}
              color="red"
              variant="light"
            >
              <Text size="sm">{confirmMutation.error.message}</Text>
            </Alert>
          )}

          <Button type="submit" loading={confirmMutation.isPending} fullWidth>
            {t("verifyAndChangeEmail")}
          </Button>

          <Button variant="subtle" onClick={() => setStep("request")}>
            {t("useDifferentEmail")}
          </Button>
        </Stack>
      </form>
    );
  }

  return (
    <form onSubmit={handleRequestSubmit}>
      <Stack gap="md">
        <TextInput
          label={t("newEmail")}
          placeholder={t("newEmailPlaceholder")}
          type="email"
          required
          withAsterisk
          key={requestForm.key("newEmail")}
          {...requestForm.getInputProps("newEmail")}
        />

        <PasswordInput
          label={t("password")}
          placeholder={t("passwordPlaceholder")}
          description={t("confirmWithPassword")}
          required
          withAsterisk
          key={requestForm.key("password")}
          {...requestForm.getInputProps("password")}
        />

        {requestMutation.isError && (
          <Alert
            icon={<IconAlertCircle size={16} />}
            color="red"
            variant="light"
          >
            <Text size="sm">{requestMutation.error.message}</Text>
          </Alert>
        )}

        <Button type="submit" loading={requestMutation.isPending} fullWidth>
          {t("sendVerificationCode")}
        </Button>
      </Stack>
    </form>
  );
}
