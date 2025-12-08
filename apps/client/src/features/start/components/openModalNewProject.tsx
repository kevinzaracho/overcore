import { modals } from "@mantine/modals";
import i18n from "i18next";
import { ModalContentNewProject } from "./ModalContentNewProject";

export function openModalNewProject() {
  modals.open({
    modalId: "new-project",
    title: i18n.t("start:createProject"),
    children: <ModalContentNewProject />,
  });
}
