import {
  Button,
  PasswordInput,
  Stack,
  Switch,
  Text,
  Alert,
} from "@mantine/core";
import { useForm } from "@mantine/form";
import { modals } from "@mantine/modals";
import { notifications } from "@mantine/notifications";
import { IconAlertCircle, IconCheck } from "@tabler/icons-react";
import { useMutation } from "@tanstack/react-query";
import { zod4Resolver } from "mantine-form-zod-resolver";
import { ChangePasswordSchema, type ChangePasswordData } from "@shared/schemas";

export function ChangePasswordContent() {
  const form = useForm<ChangePasswordData>({
    mode: "uncontrolled",
    initialValues: {
      currentPassword: "",
      newPassword: "",
      revokeOtherSessions: false,
    },
    validate: zod4Resolver(ChangePasswordSchema),
  });

  const mutation = useMutation({
    mutationFn: async (data: ChangePasswordData) => {
      const response = await fetch(
        import.meta.env.VITE_API_URL + "/auth/change-password",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(data),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to change password");
      }

      return response.json();
    },
    onSuccess: () => {
      notifications.show({
        title: "Password changed",
        message: "Your password has been updated successfully.",
        color: "green",
        icon: <IconCheck size={16} />,
      });
      modals.close("change-password");
    },
    onError: (error: Error) => {
      form.setErrors({ currentPassword: error.message });
    },
  });

  const handleSubmit = form.onSubmit((values) => {
    mutation.mutate(values);
  });

  return (
    <form onSubmit={handleSubmit}>
      <Stack gap="md">
        <PasswordInput
          label="Current Password"
          placeholder="Enter your current password"
          required
          key={form.key("currentPassword")}
          {...form.getInputProps("currentPassword")}
        />

        <PasswordInput
          label="New Password"
          placeholder="Enter your new password"
          description="At least 6 characters with uppercase, lowercase, number, and special character"
          required
          key={form.key("newPassword")}
          {...form.getInputProps("newPassword")}
        />

        <Switch
          label="Sign out from all other devices"
          description="This will revoke all other active sessions"
          key={form.key("revokeOtherSessions")}
          {...form.getInputProps("revokeOtherSessions", { type: "checkbox" })}
        />

        {mutation.isError && (
          <Alert
            icon={<IconAlertCircle size={16} />}
            color="red"
            variant="light"
          >
            <Text size="sm">{mutation.error.message}</Text>
          </Alert>
        )}

        <Button type="submit" loading={mutation.isPending} fullWidth>
          Change Password
        </Button>
      </Stack>
    </form>
  );
}
