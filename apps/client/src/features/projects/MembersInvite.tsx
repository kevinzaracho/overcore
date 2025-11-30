import { ActionIcon, Tooltip } from "@mantine/core";
import { modals } from "@mantine/modals";
import { IconPlus } from "@tabler/icons-react";

export function MembersInvite() {
  const openModal = () => {
    modals.open({
      modalId: "invite-members-modal",
      title: "Invite Members",
      children: <MembersInviteContent />,
      size: "lg",
    });
  };

  return (
    <Tooltip label="Invite members">
      <ActionIcon onClick={openModal} size="md" variant="subtle">
        <IconPlus size={"1rem"} />
      </ActionIcon>
    </Tooltip>
  );
}

function MembersInviteContent() {
  return <div>WIP</div>;
}
