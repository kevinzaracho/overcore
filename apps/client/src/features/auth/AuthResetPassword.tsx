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
import { notifications } from "@mantine/notifications";
import { IconArrowLeft, IconCheck, IconLock } from "@tabler/icons-react";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { Link, useSearchParams } from "react-router";
import { LogoText } from "./LogoText";
import { isApiError, getErrorMessage } from "../utils/api-errors";

export function AuthResetPassword() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  
  const [passwordReset, setPasswordReset] = useState(false);

  const mutationResetPassword = useMutation({
    mutationKey: ["auth", "reset-password"],
    mutationFn: async (data: { token: string; password: string; confirmPassword: string }) => {
      if (data.password !== data.confirmPassword) {
        throw new Error("Passwords do not match");
      }

      await new Promise((r) => setTimeout(r, 1000));

      const response = await fetch(
        import.meta.env.VITE_API_URL + "/auth/reset-password",
        {
          body: JSON.stringify({
            token: data.token,
            password: data.password,
          }),
          headers: {
            "Content-Type": "application/json",
          },
          method: "POST",
          credentials: "include",
        }
      );

      const json = await response.json();

      if (!response.ok || isApiError(json)) {
        throw new Error(getErrorMessage(json));
      }

      return json;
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

          <Alert color="red" title="Invalid link">
            This password reset link is invalid or has expired. Please request a
            new one.
          </Alert>

          <Anchor size="sm" component={Link} to={"/auth/forgot-password"}>
            <Group gap={"xs"}>
              <IconArrowLeft size={"1rem"} />
              <Text inherit>Request new link</Text>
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
            title="Password reset successful"
            color="green"
          >
            Your password has been reset successfully. You can now log in with
            your new password.
          </Alert>

          <Anchor size="sm" component={Link} to={"/auth/login"}>
            <Group gap={"xs"}>
              <IconArrowLeft size={"1rem"} />
              <Text inherit>Go to login</Text>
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
          <Title order={2}>Reset password</Title>

          <Text c={"dimmed"}>Enter your new password below.</Text>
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
                    placeholder="New password"
                    leftSectionPointerEvents="none"
                    leftSection={<IconLock size={"1rem"} />}
                    withAsterisk
                  />

                  <PasswordInput
                    name="confirmPassword"
                    disabled={mutationResetPassword.isPending}
                    placeholder="Confirm new password"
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
                      <Text inherit>Back to login</Text>
                    </Group>
                  </Anchor>

                  <Button
                    loading={mutationResetPassword.isPending}
                    disabled={mutationResetPassword.isPending}
                    type="submit"
                  >
                    Reset password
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
