import { modals } from "@mantine/modals";
import i18n from "i18next";
import { ModalContentNewLocalProject } from "./ModalContentNewLocalProject";

export function openModalNewLocalProject() {
  modals.open({
    modalId: "new-local-project",
    title: i18n.t("start:createProject"),
    children: <ModalContentNewLocalProject />,
  });
}
