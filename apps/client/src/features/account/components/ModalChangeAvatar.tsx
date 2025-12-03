import { modals } from "@mantine/modals";
import { ModalChangeAvatarContent } from "./ModalChangeAvatarContent";

export function openModalChangeAvatar() {
  modals.open({
    title: "Change Avatar",
    size: "md",
    children: <ModalChangeAvatarContent />,
  });
}
