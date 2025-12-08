import { ActionIcon, Tooltip } from "@mantine/core";
import { IconCopyMinus, IconCopyPlus } from "@tabler/icons-react";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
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
  const { t } = useTranslation("editor");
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
    <Tooltip label={showCollapseAll ? t("collapseAll") : t("expandAll")}>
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
