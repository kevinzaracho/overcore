import { ActionIcon, Tooltip } from "@mantine/core";
import { modals } from "@mantine/modals";
import { IconPlus } from "@tabler/icons-react";
import { PageCreateContent } from "./PageCreateContent";

interface PageCreateProps {
  projectId: string;
}

export function PageCreate({ projectId }: PageCreateProps) {
  const openModal = () => {
    modals.open({
      modalId: "create-page",
      title: "Create Page",
      size: "lg",
      children: <PageCreateContent projectId={projectId} />,
    });
  };

  return (
    <Tooltip label="Create page">
      <ActionIcon
        disabled={!projectId}
        onClick={openModal}
        size="md"
        variant="subtle"
      >
        <IconPlus size="1rem" />
      </ActionIcon>
    </Tooltip>
  );
}
