/**
 * Page Editor Sidebar
 *
 * Sidebar for the page editor with:
 * - Node tree with infinite nesting
 * - Preview panel
 * - Add root component button
 * 
 * Note: Header with menu is now provided via Shell's sidebarHeader prop.
 */

import {
  Box,
  Divider,
  ScrollArea,
} from "@mantine/core";
import { useCallback } from "react";
import { useTranslation } from "react-i18next";
import { usePageEditorContext } from "../context/PageEditorContext";
import { PageNodeTree } from "@features/pages/components/PageNodeTree";
import { AddComponentPopup } from "@features/pages/components/AddComponentPopup";
import { createNodeWithDefaults } from "@features/pages/default-props";
import { PreviewPanel } from "./PreviewPanel";

export function PageEditorSidebar() {
  const { t } = useTranslation("editor");
  const {
    pageId,
    addNode,
  } = usePageEditorContext();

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
      style={{ gridTemplateRows: "1fr auto auto auto" }}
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

      {/* Preview Panel */}
      <PreviewPanel pageId={pageId} />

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
}
