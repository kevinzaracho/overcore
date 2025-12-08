import { ActionIcon, Tooltip } from "@mantine/core";
import { modals } from "@mantine/modals";
import { IconPlus } from "@tabler/icons-react";
import { useTranslation } from "react-i18next";

export function MembersInvite() {
  const { t } = useTranslation("projects");

  const openModal = () => {
    modals.open({
      modalId: "invite-members-modal",
      title: t("inviteMembers"),
      children: <MembersInviteContent />,
      size: "lg",
    });
  };

  return (
    <Tooltip label={t("inviteMembers")}>
      <ActionIcon onClick={openModal} size="md" variant="subtle">
        <IconPlus size={"1rem"} />
      </ActionIcon>
    </Tooltip>
  );
}

function MembersInviteContent() {
  const { t } = useTranslation("projects");
  return <div>{t("wip")}</div>;
}
