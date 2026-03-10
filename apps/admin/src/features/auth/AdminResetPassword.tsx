import {
  Anchor,
  Button,
  Paper,
  PasswordInput,
  PinInput,
  Stack,
  Text,
  Title,
} from "@mantine/core";
import { notifications } from "@mantine/notifications";
import { IconKeyOff } from "@tabler/icons-react";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { apiPost } from "@lib/api/api-client";

/**
 * Admin reset password page - validates recovery code and sets new password
 */
export function AdminResetPassword() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const email = searchParams.get("email") ?? "";
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");

  const resetMutation = useMutation({
    mutationKey: ["admin", "reset-password"],
    mutationFn: async () => {
      return apiPost<{ success: boolean }>("/admin/auth/reset-password", {
        email,
        code,
        password,
      });
    },
    onSuccess: () => {
      notifications.show({
        title: "Password reset",
        message: "Your password has been updated. Please sign in.",
        color: "green",
      });
      navigate("/login");
    },
    onError: (error: Error) => {
      notifications.show({
        title: "Reset failed",
        message: error.message || "Invalid or expired code.",
        color: "red",
      });
    },
  });

  if (!email) {
    navigate("/forgot-password");
    return null;
  }

  return (
    <Paper p="xl" radius="md" withBorder>
      <Stack>
        <Stack gap={4} ta="center">
          <IconKeyOff
            size={48}
            style={{ margin: "0 auto" }}
            color="var(--mantine-color-orange-6)"
          />
          <Title order={2}>Reset Password</Title>
          <Text size="sm" c="dimmed">
            Enter the 6-digit code sent to <b>{email}</b> and your new
            password.
          </Text>
        </Stack>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            resetMutation.mutate();
          }}
        >
          <Stack>
            <PinInput
              length={6}
              type="number"
              value={code}
              onChange={setCode}
              oneTimeCode
              style={{ justifyContent: "center" }}
              disabled={resetMutation.isPending}
            />
            <PasswordInput
              label="New Password"
              placeholder="Strong password"
              required
              value={password}
              onChange={(e) => setPassword(e.currentTarget.value)}
              disabled={resetMutation.isPending}
            />
            <Button
              type="submit"
              fullWidth
              loading={resetMutation.isPending}
              disabled={code.length !== 6}
            >
              Reset Password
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
