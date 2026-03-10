import {
  Alert,
  Button,
  Paper,
  PasswordInput,
  Stack,
  Text,
  TextInput,
  Title,
} from "@mantine/core";
import { notifications } from "@mantine/notifications";
import { IconAlertCircle, IconShieldCheck } from "@tabler/icons-react";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { useNavigate } from "react-router";
import { apiPost } from "@lib/api/api-client";
import { useAdminSetupStatus } from "@/hooks/useAdminSetupStatus";

/**
 * First-run admin setup page — creates the initial admin account
 */
export function AdminSetup() {
  const navigate = useNavigate();
  const { data: setupStatus, isLoading: statusLoading } =
    useAdminSetupStatus();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const setupMutation = useMutation({
    mutationKey: ["admin", "setup"],
    mutationFn: async () => {
      return apiPost<{ success: boolean; message?: string }>(
        "/admin/auth/setup",
        { username, email, password }
      );
    },
    onSuccess: () => {
      notifications.show({
        title: "Account created",
        message: "Check your email for the verification code.",
        color: "green",
      });
      navigate(`/setup/confirm?email=${encodeURIComponent(email)}`);
    },
    onError: (error: Error) => {
      notifications.show({
        title: "Setup failed",
        message: error.message || "Could not create admin account.",
        color: "red",
      });
    },
  });

  // If admin already exists, show message and redirect to login
  if (setupStatus?.adminExists) {
    return (
      <Paper p="xl" radius="md" withBorder>
        <Stack>
          <Alert
            icon={<IconAlertCircle size={16} />}
            color="yellow"
            title="Admin already exists"
          >
            An admin account has already been configured. Please sign in.
          </Alert>
          <Button onClick={() => navigate("/login")} fullWidth>
            Go to Login
          </Button>
        </Stack>
      </Paper>
    );
  }

  return (
    <Paper p="xl" radius="md" withBorder>
      <Stack>
        <Stack gap={4} ta="center">
          <IconShieldCheck
            size={48}
            style={{ margin: "0 auto" }}
            color="var(--mantine-color-blue-6)"
          />
          <Title order={2}>Admin Setup</Title>
          <Text size="sm" c="dimmed">
            Create the first administrator account for your platform.
          </Text>
        </Stack>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            setupMutation.mutate();
          }}
        >
          <Stack>
            <TextInput
              label="Username"
              placeholder="admin"
              required
              value={username}
              onChange={(e) => setUsername(e.currentTarget.value)}
              disabled={setupMutation.isPending}
            />
            <TextInput
              label="Email"
              placeholder="admin@example.com"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.currentTarget.value)}
              disabled={setupMutation.isPending}
            />
            <PasswordInput
              label="Password"
              placeholder="Strong password"
              required
              value={password}
              onChange={(e) => setPassword(e.currentTarget.value)}
              disabled={setupMutation.isPending}
            />
            <Button
              type="submit"
              fullWidth
              loading={setupMutation.isPending}
              disabled={statusLoading}
            >
              Create Admin Account
            </Button>
          </Stack>
        </form>
      </Stack>
    </Paper>
  );
}
