import {
  Alert,
  Anchor,
  Button,
  Fieldset,
  FocusTrap,
  Group,
  Paper,
  PasswordInput,
  PinInput,
  Stack,
  Text,
  TextInput,
  Title,
} from "@mantine/core";
import { useTranslation } from "react-i18next";
import { notifications } from "@mantine/notifications";
import { IconArrowLeft, IconCheck, IconLock, IconUser } from "@tabler/icons-react";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { Link, useSearchParams } from "react-router";
import { LogoText } from "./components/LogoText";
import { apiPost } from "@lib/api/api-client";
import { getErrorMessage } from "@lib/api/api-errors";

export function AuthResetPassword() {
  const { t } = useTranslation("auth");
  const [searchParams] = useSearchParams();
  const identifierFromParams = searchParams.get("identifier") ?? "";
  
  const [identifier, setIdentifier] = useState(identifierFromParams);
  const [code, setCode] = useState("");
  const [passwordReset, setPasswordReset] = useState(false);

  const mutationResetPassword = useMutation({
    mutationKey: ["auth", "reset-password"],
    mutationFn: async (data: { identifier: string; code: string; password: string; confirmPassword: string; t: (key: string) => string }) => {
      if (data.password !== data.confirmPassword) {
        throw new Error(data.t("passwordsDoNotMatch"));
      }

      if (data.code.length !== 6) {
        throw new Error(data.t("invalidCode"));
      }

      await new Promise((r) => setTimeout(r, 1000));

      return apiPost("/auth/reset-password", {
        identifier: data.identifier,
        code: data.code,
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

          <Text c={"dimmed"}>{t("enterCodeAndNewPassword")}</Text>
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
              identifier,
              code,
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
                  <TextInput
                    value={identifier}
                    onChange={(e) => setIdentifier(e.currentTarget.value)}
                    disabled={mutationResetPassword.isPending}
                    placeholder={t("emailOrUsernamePlaceholder")}
                    leftSectionPointerEvents="none"
                    leftSection={<IconUser size={"1rem"} />}
                    type="text"
                    withAsterisk
                    label={t("emailOrUsername")}
                  />

                  <Stack gap="xs">
                    <Text size="sm" fw={500}>
                      {t("verificationCode")} <Text span c="red">*</Text>
                    </Text>
                    <PinInput
                      length={6}
                      value={code}
                      onChange={setCode}
                      disabled={mutationResetPassword.isPending}
                      type="number"
                      oneTimeCode
                      aria-label={t("verificationCode")}
                    />
                  </Stack>

                  <PasswordInput
                    name="password"
                    disabled={mutationResetPassword.isPending}
                    placeholder={t("newPasswordPlaceholder")}
                    leftSectionPointerEvents="none"
                    leftSection={<IconLock size={"1rem"} />}
                    withAsterisk
                    label={t("newPassword")}
                  />

                  <PasswordInput
                    name="confirmPassword"
                    disabled={mutationResetPassword.isPending}
                    placeholder={t("confirmPasswordPlaceholder")}
                    leftSectionPointerEvents="none"
                    leftSection={<IconLock size={"1rem"} />}
                    withAsterisk
                    label={t("confirmPassword")}
                  />
                </Stack>

                <Group justify="space-between">
                  <Anchor
                    c={mutationResetPassword.isPending ? "dimmed" : undefined}
                    size="sm"
                    component={Link}
                    to={"/auth/forgot-password"}
                    onClick={(e) => {
                      if (mutationResetPassword.isPending) {
                        e.preventDefault();
                      }
                    }}
                  >
                    <Group gap={"xs"}>
                      <IconArrowLeft size={"1rem"} />
                      <Text inherit>{t("requestNewCode")}</Text>
                    </Group>
                  </Anchor>

                  <Button
                    loading={mutationResetPassword.isPending}
                    disabled={mutationResetPassword.isPending || code.length !== 6}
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
