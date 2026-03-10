import {
  Anchor,
  Button,
  Paper,
  Stack,
  Text,
  TextInput,
  Title,
} from "@mantine/core";
import { notifications } from "@mantine/notifications";
import { IconMail } from "@tabler/icons-react";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { apiPost } from "@lib/api/api-client";

/**
 * Admin forgot password page - sends recovery code via email
 */
export function AdminForgotPassword() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");

  const forgotMutation = useMutation({
    mutationKey: ["admin", "forgot-password"],
    mutationFn: async () => {
      return apiPost<{ success: boolean }>("/admin/auth/forgot-password", {
        email,
      });
    },
    onSuccess: () => {
      notifications.show({
        title: "Recovery code sent",
        message: "If the email exists, you will receive a recovery code.",
        color: "blue",
      });
      navigate(`/reset-password?email=${encodeURIComponent(email)}`);
    },
    onError: (error: Error) => {
      notifications.show({
        title: "Error",
        message: error.message || "Please try again.",
        color: "red",
      });
    },
  });

  return (
    <Paper p="xl" radius="md" withBorder>
      <Stack>
        <Stack gap={4} ta="center">
          <IconMail
            size={48}
            style={{ margin: "0 auto" }}
            color="var(--mantine-color-blue-6)"
          />
          <Title order={2}>Forgot Password</Title>
          <Text size="sm" c="dimmed">
            Enter your admin email to receive a recovery code.
          </Text>
        </Stack>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            forgotMutation.mutate();
          }}
        >
          <Stack>
            <TextInput
              label="Email"
              placeholder="admin@example.com"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.currentTarget.value)}
              disabled={forgotMutation.isPending}
            />
            <Button
              type="submit"
              fullWidth
              loading={forgotMutation.isPending}
            >
              Send Recovery Code
            </Button>
          </Stack>
        </form>

        <Text ta="center" size="sm">
          <Anchor component={Link} to="/login">
            Back to Login
          </Anchor>
        </Text>
      </Stack>
    </Paper>
  );
}
