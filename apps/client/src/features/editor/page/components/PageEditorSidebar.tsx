/**
 * Page Editor Sidebar
 *
 * Sidebar for the page editor with:
 * - Node tree with infinite nesting
 * - Add root component button
 * 
 * Note: Header with menu is now provided via Shell's sidebarHeader prop.
 * Note: Preview button is now in the header via PreviewPopoverButton.
 */

import {
  Box,
  Divider,
  ScrollArea,
} from "@mantine/core";
import { memo, useCallback } from "react";
import { useTranslation } from "react-i18next";
import { usePageEditorContext } from "../context/PageEditorContext";
import { PageNodeTree } from "@features/pages/components/PageNodeTree";
import { AddComponentPopup } from "@features/pages/components/AddComponentPopup";
import { createNodeWithDefaults } from "@features/pages/default-props";

export const PageEditorSidebar = memo(function PageEditorSidebar() {
  const { t } = useTranslation("editor");
  const { addNode } = usePageEditorContext();

  const handleAddRootComponent = useCallback(
    (type: string) => {
      const newNode = createNodeWithDefaults(type);
      addNode(null, newNode);
    },
    [addNode]
  );

  return (
    <Box
      h="100%"
      display="grid"
      style={{ gridTemplateRows: "1fr auto auto" }}
    >
      {/* Scrollable Component Tree */}
      <ScrollArea
        w="100%"
        h="100%"
        overscrollBehavior="contain"
        type="hover"
        offsetScrollbars
      >
        <Box p={"md"} style={{ minWidth: "max-content" }}>
          <PageNodeTree showAddButton={false} />
        </Box>
      </ScrollArea>

      {/* Divider */}
      <Divider />

      {/* Add Component - fixed */}
      <Box p="md">
        <AddComponentPopup
          onSelect={handleAddRootComponent}
          buttonVariant="button"
          buttonLabel={t("addComponent")}
          fullWidth
        />
      </Box>
    </Box>
  );
});
