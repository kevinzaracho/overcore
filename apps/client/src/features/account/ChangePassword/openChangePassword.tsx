import { modals } from "@mantine/modals";
import { ChangePasswordContent } from "./ChangePasswordContent";

export function openChangePassword() {
  modals.open({
    modalId: "change-password",
    title: "Change Password",
    size: "md",
    children: <ChangePasswordContent />,
  });
}
