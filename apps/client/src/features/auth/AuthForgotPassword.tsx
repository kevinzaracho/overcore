import {
  Alert,
  Anchor,
  Button,
  Fieldset,
  FocusTrap,
  Group,
  Paper,
  Stack,
  Text,
  TextInput,
  Title,
} from "@mantine/core";
import { useTranslation } from "react-i18next";
import { notifications } from "@mantine/notifications";
import { IconArrowLeft, IconCheck, IconMail } from "@tabler/icons-react";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { Link } from "react-router";
import { LogoText } from "./components/LogoText";
import { useAuthRedirect } from "./hooks/useAuthRedirect";
import { apiPost } from "@lib/api/api-client";
import { getErrorMessage } from "@lib/api/api-errors";

export function AuthForgotPassword() {
  const { t } = useTranslation("auth");
  const [emailSent, setEmailSent] = useState(false);
  const [sentToEmail, setSentToEmail] = useState("");
  const { getAuthPath } = useAuthRedirect();

  const mutationForgotPassword = useMutation({
    mutationKey: ["auth", "forgot-password"],
    mutationFn: async (data: { email: string }) => {
      await new Promise((r) => setTimeout(r, 1000));

      return apiPost("/auth/forgot-password", data);
    },
    onSuccess: (_data, variables) => {
      setEmailSent(true);
      setSentToEmail(variables.email);
    },
    onError: (error) => {
      notifications.show({
        id: "forgot-password-error",
        color: "red",
        title: "Error",
        message: getErrorMessage(error),
        autoClose: 5000,
      });
    },
  });

  if (emailSent) {
    return (
      <Paper p={{ base: "md", md: "xl" }} shadow="xl" w={320}>
        <Stack gap={"lg"}>
          <LogoText />

          <Alert
            icon={<IconCheck size="1rem" />}
            title={t("resetEmailSent")}
            color="green"
          >
            We sent a password reset link to{" "}
            <Text span fw={700}>
              {sentToEmail}
            </Text>
            . Click the link in the email to reset your password.
          </Alert>

          <Text size="sm" c="dimmed">
            {t("didntReceiveEmail")}
          </Text>

          <Group justify="space-between">
            <Anchor size="sm" component={Link} to={getAuthPath("/auth")}>
              <Group gap={"xs"}>
                <IconArrowLeft size={"1rem"} />
                <Text inherit>{t("backToLogin")}</Text>
              </Group>
            </Anchor>

            <Button
              variant="light"
              onClick={() => {
                setEmailSent(false);
                setSentToEmail("");
              }}
            >
              {t("tryAgain")}
            </Button>
          </Group>
        </Stack>
      </Paper>
    );
  }

  return (
    <Paper p={{ base: "md", md: "xl" }} shadow="xl" w={320}>
      <Stack gap={"lg"}>
        <LogoText />

        <Stack gap={"xs"}>
          <Title order={2}>{t("forgotPassword")}</Title>

          <Text c={"dimmed"}>
            {t("resetPasswordDescription")}
          </Text>
        </Stack>

        <form
          onSubmit={(e) => {
            e.preventDefault();

            if (mutationForgotPassword.isPending) {
              return;
            }

            const formData = new FormData(e.currentTarget);
            const email = formData.get("email") as string;

            void mutationForgotPassword.mutateAsync({ email });
          }}
        >
          <FocusTrap>
            <Fieldset variant="unstyled">
              <Stack gap={"xl"}>
                <TextInput
                  name="email"
                  disabled={mutationForgotPassword.isPending}
                  autoFocus
                  placeholder={t("emailPlaceholder")}
                  leftSectionPointerEvents="none"
                  leftSection={<IconMail size={"1rem"} />}
                  type="email"
                  withAsterisk
                />

                <Group justify="space-between">
                  <Anchor
                    c={mutationForgotPassword.isPending ? "dimmed" : undefined}
                    size="sm"
                    component={Link}
                    to={getAuthPath("/auth/login")}
                    onClick={(e) => {
                      if (mutationForgotPassword.isPending) {
                        e.preventDefault();
                      }
                    }}
                  >
                    <Group gap={"xs"}>
                      <IconArrowLeft size={"1rem"} />
                      <Text inherit>{t("backToLogin")}</Text>
                    </Group>
                  </Anchor>

                  <Button
                    loading={mutationForgotPassword.isPending}
                    disabled={mutationForgotPassword.isPending}
                    type="submit"
                  >
                    {t("sendResetLink")}
                  </Button>
                </Group>
              </Stack>
            </Fieldset>
          </FocusTrap>
        </form>
      </Stack>
    </Paper>
  );
}
