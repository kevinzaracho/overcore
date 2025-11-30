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
import { notifications } from "@mantine/notifications";
import { IconArrowLeft, IconCheck, IconMail } from "@tabler/icons-react";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { Link } from "react-router";
import { LogoText } from "./LogoText";
import { isApiError, getErrorMessage } from "../utils/api-errors";

export function AuthForgotPassword() {
  const [emailSent, setEmailSent] = useState(false);
  const [sentToEmail, setSentToEmail] = useState("");

  const mutationForgotPassword = useMutation({
    mutationKey: ["auth", "forgot-password"],
    mutationFn: async (data: { email: string }) => {
      await new Promise((r) => setTimeout(r, 1000));

      const response = await fetch(
        import.meta.env.VITE_API_URL + "/auth/forgot-password",
        {
          body: JSON.stringify(data),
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
            title="Check your email"
            color="green"
          >
            We sent a password reset link to{" "}
            <Text span fw={700}>
              {sentToEmail}
            </Text>
            . Click the link in the email to reset your password.
          </Alert>

          <Text size="sm" c="dimmed">
            Didn't receive the email? Check your spam folder or try again.
          </Text>

          <Group justify="space-between">
            <Anchor size="sm" component={Link} to={"/auth"}>
              <Group gap={"xs"}>
                <IconArrowLeft size={"1rem"} />
                <Text inherit>Back to login</Text>
              </Group>
            </Anchor>

            <Button
              variant="light"
              onClick={() => {
                setEmailSent(false);
                setSentToEmail("");
              }}
            >
              Try again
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
          <Title order={2}>Forgot password?</Title>

          <Text c={"dimmed"}>
            Enter your email and we'll send you a link to reset your password.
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
                  placeholder="Email"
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
                    to={"/auth/login"}
                    onClick={(e) => {
                      if (mutationForgotPassword.isPending) {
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
                    loading={mutationForgotPassword.isPending}
                    disabled={mutationForgotPassword.isPending}
                    type="submit"
                  >
                    Send reset link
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
