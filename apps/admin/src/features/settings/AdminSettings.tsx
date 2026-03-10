import {
  Button,
  Card,
  PasswordInput,
  Stack,
  Text,
  Title,
} from "@mantine/core";
import { notifications } from "@mantine/notifications";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { apiPost } from "@lib/api/api-client";
import { useAdminSession } from "@/hooks/useAdminSession";

/**
 * Admin settings page - change password
 */
export function AdminSettings() {
  const { data: session } = useAdminSession();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const changeMutation = useMutation({
    mutationKey: ["admin", "change-password"],
    mutationFn: async () => {
      return apiPost<{ success: boolean }>(
        "/admin/auth/change-password",
        { currentPassword, newPassword }
      );
    },
    onSuccess: () => {
      notifications.show({
        title: "Password updated",
        message: "Your password has been changed successfully.",
        color: "green",
      });
      setCurrentPassword("");
      setNewPassword("");
    },
    onError: (error: Error) => {
      notifications.show({
        title: "Error",
        message: error.message || "Could not change password.",
        color: "red",
      });
    },
  });

  return (
    <Stack>
      <Title order={2}>Settings</Title>

      <Card withBorder p="md" radius="md" maw={500}>
        <Stack>
          <Stack gap={2}>
            <Title order={4}>Account</Title>
            {session && (
              <Text size="sm" c="dimmed">
                Signed in as <b>{session.username}</b> ({session.email})
              </Text>
            )}
          </Stack>

          <Title order={5}>Change Password</Title>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              changeMutation.mutate();
            }}
          >
            <Stack>
              <PasswordInput
                label="Current Password"
                required
                value={currentPassword}
                onChange={(e) =>
                  setCurrentPassword(e.currentTarget.value)
                }
                disabled={changeMutation.isPending}
              />
              <PasswordInput
                label="New Password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.currentTarget.value)}
                disabled={changeMutation.isPending}
              />
              <Button
                type="submit"
                loading={changeMutation.isPending}
                w="fit-content"
              >
                Update Password
              </Button>
            </Stack>
          </form>
        </Stack>
      </Card>
    </Stack>
  );
}
