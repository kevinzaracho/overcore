import { ActionIcon, Tooltip } from "@mantine/core";
import { IconCopyMinus, IconCopyPlus } from "@tabler/icons-react";
import { useMemo } from "react";
import { ThemeSection } from "../types";

interface ExpandCollapseProps {
  expandedSections: ThemeSection[];
  onExpandAll: () => void;
  onCollapseAll: () => void;
  disabled?: boolean;
}

export function ExpandCollapse({
  expandedSections,
  onExpandAll,
  onCollapseAll,
  disabled,
}: ExpandCollapseProps) {
  const showCollapseAll = useMemo(() => {
    return expandedSections.length !== 0;
  }, [expandedSections]);

  const handleToggle = () => {
    if (showCollapseAll) {
      onCollapseAll();
    } else {
      onExpandAll();
    }
  };

  return (
    <Tooltip label={showCollapseAll ? "Collapse all" : "Expand all"}>
      <ActionIcon
        disabled={disabled}
        onClick={handleToggle}
        size="md"
        variant="subtle"
      >
        {showCollapseAll ? <IconCopyMinus size={"1rem"} /> : null}
        {!showCollapseAll ? <IconCopyPlus size={"1rem"} /> : null}
      </ActionIcon>
    </Tooltip>
  );
}
