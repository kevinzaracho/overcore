import { modals } from "@mantine/modals";
import i18n from "i18next";
import { ManageEasyLogin } from "./ManageEasyLogin";

export function openManageEasyLogin() {
  modals.open({
    modalId: "manage-easysignin",
    title: i18n.t("devicesTitle", { ns: "account" }),
    size: "lg",
    children: <ManageEasyLogin />,
  });
}
