import { modals } from "@mantine/modals";
import { ModalContentNewProject } from "./ModalContentNewProject";

export function openModalNewProject() {
  modals.open({
    modalId: "new-project",
    title: "Create Project",
    children: <ModalContentNewProject />,
  });
}
