import {
  Alert,
  Anchor,
  Button,
  Fieldset,
  FocusTrap,
  Group,
  Paper,
  PasswordInput,
  Stack,
  Text,
  Title,
} from "@mantine/core";
import { useTranslation } from "react-i18next";
import { notifications } from "@mantine/notifications";
import { IconArrowLeft, IconCheck, IconLock } from "@tabler/icons-react";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { Link, useSearchParams } from "react-router";
import { LogoText } from "./components/LogoText";
import { apiPost } from "@lib/api/api-client";
import { getErrorMessage } from "@lib/api/api-errors";

export function AuthResetPassword() {
  const { t } = useTranslation("auth");
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  
  const [passwordReset, setPasswordReset] = useState(false);

  const mutationResetPassword = useMutation({
    mutationKey: ["auth", "reset-password"],
    mutationFn: async (data: { token: string; password: string; confirmPassword: string; t: (key: string) => string }) => {
      if (data.password !== data.confirmPassword) {
        throw new Error(data.t("passwordsDoNotMatch"));
      }

      await new Promise((r) => setTimeout(r, 1000));

      return apiPost("/auth/reset-password", {
        token: data.token,
        password: data.password,
      });
    },
    onSuccess: () => {
      setPasswordReset(true);
    },
    onError: (error) => {
      notifications.show({
        id: "reset-password-error",
        color: "red",
        title: "Error",
        message: getErrorMessage(error),
        autoClose: 5000,
      });
    },
  });

  if (!token) {
    return (
      <Paper p={{ base: "md", md: "xl" }} shadow="xl" w={320}>
        <Stack gap={"lg"}>
          <LogoText />

          <Alert color="red" title={t("invalidLink")}>
            {t("invalidLinkMessage")}
          </Alert>

          <Anchor size="sm" component={Link} to={"/auth/forgot-password"}>
            <Group gap={"xs"}>
              <IconArrowLeft size={"1rem"} />
              <Text inherit>{t("requestNewLink")}</Text>
            </Group>
          </Anchor>
        </Stack>
      </Paper>
    );
  }

  if (passwordReset) {
    return (
      <Paper p={{ base: "md", md: "xl" }} shadow="xl" w={320}>
        <Stack gap={"lg"}>
          <LogoText />

          <Alert
            icon={<IconCheck size="1rem" />}
            title={t("passwordResetSuccess")}
            color="green"
          >
            {t("passwordResetSuccessMessage")}
          </Alert>

          <Anchor size="sm" component={Link} to={"/auth/login"}>
            <Group gap={"xs"}>
              <IconArrowLeft size={"1rem"} />
              <Text inherit>{t("goToLogin")}</Text>
            </Group>
          </Anchor>
        </Stack>
      </Paper>
    );
  }

  return (
    <Paper p={{ base: "md", md: "xl" }} shadow="xl" w={320}>
      <Stack gap={"lg"}>
        <LogoText />

        <Stack gap={"xs"}>
          <Title order={2}>{t("resetPassword")}</Title>

          <Text c={"dimmed"}>{t("setNewPasswordDescription")}</Text>
        </Stack>

        <form
          onSubmit={(e) => {
            e.preventDefault();

            if (mutationResetPassword.isPending) {
              return;
            }

            const formData = new FormData(e.currentTarget);
            const password = formData.get("password") as string;
            const confirmPassword = formData.get("confirmPassword") as string;

            void mutationResetPassword.mutateAsync({
              token: token!,
              password,
              confirmPassword,
              t,
            });
          }}
        >
          <FocusTrap>
            <Fieldset variant="unstyled">
              <Stack gap={"xl"}>
                <Stack>
                  <PasswordInput
                    name="password"
                    disabled={mutationResetPassword.isPending}
                    autoFocus
                    placeholder={t("newPasswordPlaceholder")}
                    leftSectionPointerEvents="none"
                    leftSection={<IconLock size={"1rem"} />}
                    withAsterisk
                  />

                  <PasswordInput
                    name="confirmPassword"
                    disabled={mutationResetPassword.isPending}
                    placeholder={t("confirmPasswordPlaceholder")}
                    leftSectionPointerEvents="none"
                    leftSection={<IconLock size={"1rem"} />}
                    withAsterisk
                  />
                </Stack>

                <Group justify="space-between">
                  <Anchor
                    c={mutationResetPassword.isPending ? "dimmed" : undefined}
                    size="sm"
                    component={Link}
                    to={"/auth/login"}
                    onClick={(e) => {
                      if (mutationResetPassword.isPending) {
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
                    loading={mutationResetPassword.isPending}
                    disabled={mutationResetPassword.isPending}
                    type="submit"
                  >
                    {t("resetPassword")}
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
