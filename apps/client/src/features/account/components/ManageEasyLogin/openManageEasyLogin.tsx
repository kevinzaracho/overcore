import { modals } from "@mantine/modals";
import { ManageEasyLogin } from "./ManageEasyLogin";

export function openManageEasyLogin() {
  modals.open({
    modalId: "manage-easysignin",
    title: "Devices",
    size: "lg",
    children: <ManageEasyLogin />,
  });
}
