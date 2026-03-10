import {
  Anchor,
  Button,
  Paper,
  PasswordInput,
  Stack,
  Text,
  TextInput,
  Title,
} from "@mantine/core";
import { notifications } from "@mantine/notifications";
import { IconLock } from "@tabler/icons-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { apiPost } from "@lib/api/api-client";
import { useAdminSetupStatus } from "@/hooks/useAdminSetupStatus";

/**
 * Admin login page
 */
export function AdminLogin() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: setupStatus, isLoading: statusLoading } =
    useAdminSetupStatus();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const loginMutation = useMutation({
    mutationKey: ["admin", "login"],
    mutationFn: async () => {
      return apiPost<{ success: boolean; message?: string }>(
        "/admin/auth/sign-in",
        { email, password }
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "auth-check"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "session"] });
      navigate("/");
    },
    onError: (error: Error) => {
      notifications.show({
        title: "Login failed",
        message: error.message || "Invalid credentials.",
        color: "red",
      });
    },
  });

  // If no admin exists, redirect to setup
  if (!statusLoading && setupStatus && !setupStatus.adminExists) {
    navigate("/setup");
    return null;
  }

  return (
    <Paper p="xl" radius="md" withBorder>
      <Stack>
        <Stack gap={4} ta="center">
          <IconLock
            size={48}
            style={{ margin: "0 auto" }}
            color="var(--mantine-color-blue-6)"
          />
          <Title order={2}>Admin Login</Title>
          <Text size="sm" c="dimmed">
            Sign in to the administration panel.
          </Text>
        </Stack>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            loginMutation.mutate();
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
              disabled={loginMutation.isPending}
            />
            <PasswordInput
              label="Password"
              placeholder="Your password"
              required
              value={password}
              onChange={(e) => setPassword(e.currentTarget.value)}
              disabled={loginMutation.isPending}
            />
            <Button
              type="submit"
              fullWidth
              loading={loginMutation.isPending}
            >
              Sign In
            </Button>
          </Stack>
        </form>

        <Text ta="center" size="sm">
          <Anchor component={Link} to="/forgot-password">
            Forgot password?
          </Anchor>
        </Text>
      </Stack>
    </Paper>
  );
}
