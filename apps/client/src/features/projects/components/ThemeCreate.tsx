import { ActionIcon, ScrollAreaAutosize, Tooltip } from "@mantine/core";
import { modals } from "@mantine/modals";
import { IconPlus } from "@tabler/icons-react";
import { ThemeCreateContent } from "./ThemeCreateContent";
import { useQueryProjectDetails } from "../api/queryProjectDetails";

export function ThemeCreate() {

  const { queryProjectDetails } = useQueryProjectDetails();

  const openModal = () => {
    modals.open({
      modalId: "create-theme",
      title: "Create Theme",
      children: <ThemeCreateContent projectId={queryProjectDetails.data?.projectId ?? ""} />,
      size: "xl",
      scrollAreaComponent: ScrollAreaAutosize,
    });
  };

  return (
    <Tooltip label="Create theme">
      <ActionIcon disabled={!queryProjectDetails.data} onClick={openModal} size="md" variant="subtle">
        <IconPlus size={"1rem"} />
      </ActionIcon>
    </Tooltip>
  );
}
