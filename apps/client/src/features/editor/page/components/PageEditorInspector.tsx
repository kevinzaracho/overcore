/**
 * Page Editor Inspector (Aside)
 * 
 * Inspector panel for editing selected node properties.
 * Redesigned to match the theme editor style with Paper components.
 * 
 * Structure:
 * - Header: component icon, name/label, menu, add children button
 * - Component-specific props: Main props from the component definition
 * - Box props: Layout and style props inherited from Box
 */

import {
  ActionIcon,
  Badge,
  Box,
  Button,
  Collapse,
  Group,
  Menu,
  Paper,
  ScrollArea,
  Stack,
  Text,
  TextInput,
  ThemeIcon,
  Tooltip,
} from "@mantine/core";
import { modals } from "@mantine/modals";
import {
  IconChevronDown,
  IconCopy,
  IconDevices,
  IconDotsVertical,
  IconEye,
  IconEyeOff,
  IconPalette,
  IconPencil,
  IconPhoto,
  IconSettings,
  IconTrash,
  IconArrowUp,
  IconArrowDown,
  IconArrowBarToUp,
  IconArrowBarToDown,
} from "@tabler/icons-react";
import React, { useState, useMemo, useCallback } from "react";
import { useTranslation } from "react-i18next";
import { usePageEditorContext } from "../context/PageEditorContext";
import { usePageEditorStore } from "@features/pages/store/pageEditorStore";
import { getComponentIcon } from "@features/pages/component-icons";
import { AddComponentPopup } from "@features/pages/components/AddComponentPopup";
import { createNodeWithDefaults } from "@features/pages/default-props";
import {
  getComponentSpecificProps,
  getResponsiveProps,
  getStyleProps,
  getLayoutProps,
  type PropDefinition,
} from "@features/pages/mantine-props";
import type { PageNode } from "@shared/schemas";

// Import prop controls
import {
  BooleanPropControl,
  BorderPropControl,
  ColorPropControl,
  FlexPropControl,
  FontFamilyPropControl,
  FontSizePropControl,
  IconPropControlLazy,
  IconSizePropControl,
  NumberPropControl,
  NumberSelectPropControl,
  OpacityPropControl,
  PositionPropControl,
  ReactNodePropControl,
  SelectPropControl,
  SizePropControl,
  SizingPropControl,
  SpacingPropControl,
  StringPropControl,
  type SlotValue,
} from "../controls";

/**
 * Component Icon wrapper to avoid "component created during render" warning
 */
function ComponentIcon({ type, size }: { type: string; size: string }) {
  const Icon = getComponentIcon(type);
  return React.createElement(Icon, { size });
}

/**
 * Style Prop Control - displays prop with its CSS property mapping
 * Layout: Label on left, control on right (space-between)
 */
function StylePropControl({
  prop,
  value,
  onChange,
}: {
  prop: PropDefinition;
  value: unknown;
  onChange: (value: unknown) => void;
}) {
  return (
    <Group justify="space-between" wrap="nowrap">
      <Stack gap={0} style={{ flex: "0 0 auto", minWidth: 0 }}>
        <Text size="sm" fw={500}>
          {prop.name}
        </Text>
        {prop.cssProperty && (
          <Text size="xs" c="dimmed">
            {prop.cssProperty}
          </Text>
        )}
      </Stack>
      <PropControlInner prop={prop} value={value} onChange={onChange} />
    </Group>
  );
}

/**
 * Renders the appropriate control for a prop definition (inner, without label)
 */
function PropControlInner({
  prop,
  value,
  onChange,
}: {
  prop: PropDefinition;
  value: unknown;
  onChange: (value: unknown) => void;
}) {
  const handleChange = (v: unknown) => {
    onChange(v);
  };

  switch (prop.type) {
    case "children":
    case "string":
      return (
        <StringPropControl
          value={value as string | undefined}
          onChange={handleChange}
          multiline={prop.name === "children"}
        />
      );

    case "number":
      return (
        <NumberPropControl
          value={value as number | undefined}
          onChange={handleChange}
        />
      );

    case "opacity":
      return (
        <OpacityPropControl
          value={value as number | undefined}
          onChange={handleChange}
        />
      );

    case "boolean":
      return (
        <BooleanPropControl
          value={value as boolean | undefined}
          onChange={handleChange}
        />
      );

    case "color":
      return (
        <ColorPropControl
          value={value as string | undefined}
          onChange={handleChange}
        />
      );

    case "border":
      return (
        <BorderPropControl
          value={value as string | undefined}
          onChange={handleChange}
        />
      );

    case "size":
      return (
        <SizePropControl
          value={value as string | undefined}
          onChange={handleChange}
        />
      );

    case "sizing":
      return (
        <SizingPropControl
          value={value as string | undefined}
          onChange={handleChange}
        />
      );

    case "position":
      return (
        <PositionPropControl
          value={value as string | undefined}
          onChange={handleChange}
        />
      );

    case "fontSize":
      return (
        <FontSizePropControl
          value={value as string | undefined}
          onChange={handleChange}
        />
      );

    case "flex":
      return (
        <FlexPropControl
          value={value as string | undefined}
          onChange={handleChange}
        />
      );

    case "spacing":
      return (
        <SpacingPropControl
          value={value as string | undefined}
          onChange={handleChange}
        />
      );

    case "fontFamily":
      return (
        <FontFamilyPropControl
          value={value as string | undefined}
          onChange={handleChange}
        />
      );

    case "select":
    case "breakpoint":
      return (
        <SelectPropControl
          value={value as string | undefined}
          onChange={handleChange}
          options={prop.options ?? []}
        />
      );

    default:
      return (
        <StringPropControl
          value={String(value ?? "")}
          onChange={handleChange}
        />
      );
  }
}

/**
 * Renders the appropriate control for a prop definition
 */
function PropControl({
  prop,
  value,
  onChange,
}: {
  prop: PropDefinition;
  value: unknown;
  onChange: (value: unknown) => void;
}) {
  const handleChange = (v: unknown) => {
    onChange(v);
  };

  switch (prop.type) {
    case "children":
    case "string":
      return (
        <StringPropControl
          label={prop.label}
          value={value as string | undefined}
          onChange={handleChange}
          description={prop.description}
          multiline={prop.name === "children"}
        />
      );

    case "number":
      return (
        <NumberPropControl
          label={prop.label}
          value={value as number | undefined}
          onChange={handleChange}
          description={prop.description}
        />
      );

    case "opacity":
      return (
        <OpacityPropControl
          label={prop.label}
          value={value as number | undefined}
          onChange={handleChange}
          description={prop.description}
        />
      );

    case "boolean":
      return (
        <BooleanPropControl
          label={prop.label}
          value={value as boolean | undefined}
          onChange={handleChange}
          description={prop.description}
        />
      );

    case "color":
      return (
        <ColorPropControl
          label={prop.label}
          value={value as string | undefined}
          onChange={handleChange}
          description={prop.description}
        />
      );

    case "border":
      return (
        <BorderPropControl
          label={prop.label}
          value={value as string | undefined}
          onChange={handleChange}
          description={prop.description}
        />
      );

    case "size":
      return (
        <SizePropControl
          label={prop.label}
          value={value as string | undefined}
          onChange={handleChange}
          description={prop.description}
        />
      );

    case "sizing":
      return (
        <SizingPropControl
          label={prop.label}
          value={value as string | undefined}
          onChange={handleChange}
          description={prop.description}
        />
      );

    case "position":
      return (
        <PositionPropControl
          label={prop.label}
          value={value as string | undefined}
          onChange={handleChange}
          description={prop.description}
        />
      );

    case "fontSize":
      return (
        <FontSizePropControl
          label={prop.label}
          value={value as string | undefined}
          onChange={handleChange}
          description={prop.description}
        />
      );

    case "flex":
      return (
        <FlexPropControl
          label={prop.label}
          value={value as string | undefined}
          onChange={handleChange}
          description={prop.description}
        />
      );

    case "spacing":
      return (
        <SpacingPropControl
          label={prop.label}
          value={value as string | undefined}
          onChange={handleChange}
          description={prop.description}
        />
      );

    case "fontFamily":
      return (
        <FontFamilyPropControl
          label={prop.label}
          value={value as string | undefined}
          onChange={handleChange}
          description={prop.description}
        />
      );

    case "select":
      return (
        <SelectPropControl
          label={prop.label}
          value={value as string | undefined}
          onChange={handleChange}
          description={prop.description}
          options={prop.options ?? []}
        />
      );

    case "numberSelect":
      return (
        <NumberSelectPropControl
          label={prop.label}
          value={value as number | undefined}
          onChange={handleChange}
          description={prop.description}
          options={prop.numberOptions ?? []}
        />
      );

    case "icon":
      return (
        <IconPropControlLazy
          label={prop.label}
          value={value as string | undefined}
          onChange={handleChange}
          description={prop.description}
        />
      );

    case "iconSize":
      return (
        <IconSizePropControl
          label={prop.label}
          value={value as string | undefined}
          onChange={handleChange}
          description={prop.description}
          options={prop.options}
        />
      );

    case "slot":
      return (
        <ReactNodePropControl
          label={prop.label}
          value={value as SlotValue | undefined}
          onChange={handleChange}
          description={prop.description}
        />
      );

    case "breakpoint":
      return (
        <SelectPropControl
          label={prop.label}
          value={value as string | undefined}
          onChange={handleChange}
          description={prop.description}
          options={prop.options ?? []}
        />
      );

    default:
      return (
        <StringPropControl
          label={prop.label}
          value={String(value ?? "")}
          onChange={handleChange}
          description={prop.description}
        />
      );
  }
}

/**
 * Node Header with icon, name, and menu
 */
function NodeHeader({
  node,
  slotName,
  onDelete,
  onAddChild,
  onUpdateLabel,
  onDuplicate,
  onToggleVisibility,
  onMoveUp,
  onMoveDown,
  onMoveToStart,
  onMoveToEnd,
  canMoveUp,
  canMoveDown,
  canMove,
  isHidden,
}: {
  node: PageNode;
  slotName?: string | null;
  onDelete: () => void;
  onAddChild: (type: string) => void;
  onUpdateLabel: (label: string) => void;
  onDuplicate: () => void;
  onToggleVisibility: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onMoveToStart: () => void;
  onMoveToEnd: () => void;
  canMoveUp: boolean;
  canMoveDown: boolean;
  canMove: boolean;
  isHidden: boolean;
}) {
  const { t } = useTranslation("editor");
  const { t: tPages } = useTranslation("pages");
  const [menuOpened, setMenuOpened] = useState(false);

  const handleOpenRename = useCallback(() => {
    setMenuOpened(false);
    
    let currentLabel = node.meta?.label ?? "";
    
    modals.open({
      modalId: `rename-node-inspector-${node.id}`,
      title: t("renameComponent"),
      children: (
        <Stack gap="md">
          <TextInput
            label={t("label")}
            placeholder={t("enterLabel")}
            defaultValue={currentLabel}
            onChange={(e) => { currentLabel = e.currentTarget.value; }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                onUpdateLabel(currentLabel.trim());
                modals.close(`rename-node-inspector-${node.id}`);
              }
            }}
            data-autofocus
          />
          <Group justify="flex-end">
            <Button variant="default" onClick={() => modals.close(`rename-node-inspector-${node.id}`)}>
              {t("cancel")}
            </Button>
            <Button onClick={() => {
              onUpdateLabel(currentLabel.trim());
              modals.close(`rename-node-inspector-${node.id}`);
            }}>
              {t("set")}
            </Button>
          </Group>
        </Stack>
      ),
    });
  }, [node.meta?.label, node.id, onUpdateLabel, t]);

  return (
    <Paper shadow="xs" p="md">
      <Group justify="space-between" wrap="nowrap">
        <Group gap="xs" wrap="nowrap" style={{ flex: 1, minWidth: 0 }}>
          <ThemeIcon size="lg" variant="light" color="gray">
            <ComponentIcon type={node.type} size="1rem" />
          </ThemeIcon>

          <Box style={{ flex: 1, minWidth: 0 }}>
            <Stack gap={0}>
              {/* Slot badge above name if this is a slot prop */}
              {slotName && (
                <Badge size="xs" variant="light" color="blue" mb={2}>
                  {slotName}
                </Badge>
              )}
              {node.meta?.label ? (
                <>
                  <Text size="sm" fw={600} lineClamp={1}>
                    {node.meta.label}
                  </Text>
                  <Text size="xs" c="dimmed">
                    {node.type}
                  </Text>
                </>
              ) : (
                <Text size="sm" fw={600}>
                  {node.type}
                </Text>
              )}
            </Stack>
          </Box>
        </Group>

        <Group gap={4} wrap="nowrap">
          {/* Hidden indicator - show when node is manually hidden (yellow like responsive) */}
          {isHidden && (
            <Tooltip label={tPages("componentHidden")}>
              <ThemeIcon size="md" variant="subtle" color="yellow">
                <IconEyeOff size="0.875rem" />
              </ThemeIcon>
            </Tooltip>
          )}

          {/* Menu */}
          <Menu position="bottom-end" withinPortal opened={menuOpened} onChange={setMenuOpened}>
            <Menu.Target>
              <Tooltip label={t("options")}>
                <ActionIcon size="md" variant="subtle">
                  <IconDotsVertical size="1rem" />
                </ActionIcon>
              </Tooltip>
            </Menu.Target>

            <Menu.Dropdown>
              <Menu.Item
                leftSection={<IconPencil size="0.875rem" />}
                onClick={handleOpenRename}
              >
                {t("rename")}
              </Menu.Item>

              <Menu.Item
                leftSection={isHidden ? <IconEye size="0.875rem" /> : <IconEyeOff size="0.875rem" />}
                onClick={() => {
                  setMenuOpened(false);
                  onToggleVisibility();
                }}
              >
                {isHidden ? tPages("showComponent") : tPages("hideComponent")}
              </Menu.Item>

              <Menu.Item
                leftSection={<IconCopy size="0.875rem" />}
                onClick={() => {
                  setMenuOpened(false);
                  onDuplicate();
                }}
              >
                {tPages("duplicate")}
              </Menu.Item>

              {canMove && (
                <Menu position="left-start" trigger="hover" withinPortal>
                  <Menu.Target>
                    <Menu.Item rightSection={<IconChevronDown size="0.75rem" style={{ transform: "rotate(-90deg)" }} />}>
                      {tPages("move")}
                    </Menu.Item>
                  </Menu.Target>
                  <Menu.Dropdown>
                    <Menu.Item
                      leftSection={<IconArrowUp size="0.875rem" />}
                      onClick={() => {
                        setMenuOpened(false);
                        onMoveUp();
                      }}
                      disabled={!canMoveUp}
                    >
                      {tPages("moveUp")}
                    </Menu.Item>
                    <Menu.Item
                      leftSection={<IconArrowDown size="0.875rem" />}
                      onClick={() => {
                        setMenuOpened(false);
                        onMoveDown();
                      }}
                      disabled={!canMoveDown}
                    >
                      {tPages("moveDown")}
                    </Menu.Item>
                    <Menu.Divider />
                    <Menu.Item
                      leftSection={<IconArrowBarToUp size="0.875rem" />}
                      onClick={() => {
                        setMenuOpened(false);
                        onMoveToStart();
                      }}
                      disabled={!canMoveUp}
                    >
                      {tPages("moveToStart")}
                    </Menu.Item>
                    <Menu.Item
                      leftSection={<IconArrowBarToDown size="0.875rem" />}
                      onClick={() => {
                        setMenuOpened(false);
                        onMoveToEnd();
                      }}
                      disabled={!canMoveDown}
                    >
                      {tPages("moveToEnd")}
                    </Menu.Item>
                  </Menu.Dropdown>
                </Menu>
              )}

              <Menu.Divider />

              <Menu.Item
                color="red"
                leftSection={<IconTrash size="0.875rem" />}
                onClick={() => {
                  modals.openConfirmModal({
                    title: t("deleteComponent"),
                    children: (
                      <Text size="sm">
                        {t("deleteComponentConfirm", { name: node.meta?.label || node.type })}
                      </Text>
                    ),
                    labels: { confirm: t("delete"), cancel: t("cancel") },
                    confirmProps: { color: "red" },
                    onConfirm: onDelete,
                  });
                }}
              >
                {t("delete")}
              </Menu.Item>
            </Menu.Dropdown>
          </Menu>

          <AddComponentPopup
            onSelect={onAddChild}
            tooltipLabel={t("addChildComponent")}
            submenuPosition="left"
          />
        </Group>
      </Group>
    </Paper>
  );
}

/**
 * Collapsible section for props
 */
function PropsSection({
  title,
  icon: Icon,
  children,
  defaultExpanded = true,
}: {
  title: string;
  icon: React.ComponentType<{ size: string | number }>;
  children: React.ReactNode;
  defaultExpanded?: boolean;
}) {
  const [expanded, setExpanded] = useState(defaultExpanded);

  return (
    <Paper shadow="xs">
      <Stack gap={0}>
        <Button
          onClick={() => setExpanded(!expanded)}
          px="xs"
          w="100%"
          variant="transparent"
          color="dimmed"
          c="bright"
          fullWidth
          display="block"
          styles={{
            inner: {
              justifyContent: "unset",
              width: "100%",
              display: "block",
            },
          }}
        >
          <Group justify="space-between" w="100%">
            <Group gap="xs">
              <Icon size="1rem" />
              <Text size="sm">{title}</Text>
            </Group>

            <ThemeIcon size="sm" variant="subtle" c="dimmed">
              <IconChevronDown
                size="1rem"
                style={{
                  transition: "rotate 200ms ease",
                  rotate: expanded ? "180deg" : undefined,
                }}
              />
            </ThemeIcon>
          </Group>
        </Button>

        <Collapse in={expanded}>
          <Stack p="xs" gap="sm">
            {children}
          </Stack>
        </Collapse>
      </Stack>
    </Paper>
  );
}

/**
 * Props editor organized by sections:
 * - Component-specific props
 * - Responsive props (hiddenFrom, visibleFrom, lightHidden, darkHidden)
 * - Style Props (colors, typography, etc.)
 * - Layout Props (margin, padding, sizing, etc.)
 */
function PropsEditor({ node }: { node: PageNode }) {
  const { t } = useTranslation("editor");
  const { updateNodeProps } = usePageEditorContext();
  
  const componentSpecificProps = useMemo(
    () => getComponentSpecificProps(node.type),
    [node.type]
  );

  const responsiveProps = useMemo(
    () => getResponsiveProps(node.type),
    [node.type]
  );

  const styleProps = useMemo(
    () => getStyleProps(node.type),
    [node.type]
  );

  const layoutProps = useMemo(
    () => getLayoutProps(node.type),
    [node.type]
  );

  const handlePropChange = useCallback(
    (propName: string, value: unknown) => {
      updateNodeProps(node.id, { [propName]: value });
    },
    [updateNodeProps, node.id]
  );

  // Get current props that are set
  const currentProps = useMemo(() => node.props ?? {}, [node.props]);

  return (
    <Stack gap="md">
      {/* Component-specific props */}
      {componentSpecificProps.length > 0 && (
        <PropsSection title={t("component")} icon={IconSettings} defaultExpanded={true}>
          {componentSpecificProps.map((prop) => (
            <PropControl
              key={prop.name}
              prop={prop}
              value={currentProps[prop.name]}
              onChange={(v) => handlePropChange(prop.name, v)}
            />
          ))}
        </PropsSection>
      )}

      {/* Responsive props */}
      {responsiveProps.length > 0 && (
        <PropsSection title={t("responsive")} icon={IconDevices} defaultExpanded={true}>
          {responsiveProps.map((prop) => (
            <PropControl
              key={prop.name}
              prop={prop}
              value={currentProps[prop.name]}
              onChange={(v) => handlePropChange(prop.name, v)}
            />
          ))}
        </PropsSection>
      )}

      {/* Style Props (includes layout props) */}
      {(styleProps.length > 0 || layoutProps.length > 0) && (
        <PropsSection title={t("styleProps")} icon={IconPalette} defaultExpanded={true}>
          {layoutProps.map((prop) => (
            <StylePropControl
              key={prop.name}
              prop={prop}
              value={currentProps[prop.name]}
              onChange={(v) => handlePropChange(prop.name, v)}
            />
          ))}
          {styleProps.map((prop) => (
            <StylePropControl
              key={prop.name}
              prop={prop}
              value={currentProps[prop.name]}
              onChange={(v) => handlePropChange(prop.name, v)}
            />
          ))}
        </PropsSection>
      )}
    </Stack>
  );
}

/**
 * Canvas Settings Component
 * Shown when no node is selected
 */
function CanvasSettings() {
  const { t } = useTranslation("editor");
  const canvasSettings = usePageEditorStore((s) => s.canvasSettings);
  const updateCanvasSettings = usePageEditorStore((s) => s.updateCanvasSettings);

  const handleBackgroundChange = useCallback((value: string | undefined) => {
    updateCanvasSettings({ backgroundColor: value || "body" });
  }, [updateCanvasSettings]);

  return (
    <PropsSection title={t("canvas")} icon={IconPhoto} defaultExpanded={true}>
      <ColorPropControl
        label={t("background")}
        value={canvasSettings.backgroundColor === "body" ? undefined : canvasSettings.backgroundColor}
        onChange={handleBackgroundChange}
        description={t("canvasBackgroundColor")}
      />
    </PropsSection>
  );
}

/**
 * Main Inspector Component
 */
export function PageEditorInspector() {
  const { t } = useTranslation("editor");
  const { 
    selectedNodeId, 
    addNode, 
    removeNode, 
    updateNodeMeta, 
    selectNode,
    duplicateNode,
    toggleNodeVisibility,
    getNodeIndex,
    getNodeSiblings,
    getParentNode,
    moveNode,
  } = usePageEditorContext();
  const getNodeById = usePageEditorStore((s) => s.getNodeById);
  const getSlotInfo = usePageEditorStore((s) => s.getSlotInfo);
  
  const selectedNode = selectedNodeId ? getNodeById(selectedNodeId) : null;
  
  // Get slot info for the selected node (if it's inside a slot prop)
  const slotInfo = useMemo(() => selectedNodeId ? getSlotInfo(selectedNodeId) : null, [getSlotInfo, selectedNodeId]);
  
  // Get move position info
  const nodeIndex = useMemo(() => selectedNodeId ? getNodeIndex(selectedNodeId) : 0, [getNodeIndex, selectedNodeId]);
  const siblings = useMemo(() => selectedNodeId ? getNodeSiblings(selectedNodeId) : [], [getNodeSiblings, selectedNodeId]);
  const canMoveUp = nodeIndex > 0;
  const canMoveDown = nodeIndex < siblings.length - 1;
  const canMove = siblings.length > 1;
  const isHidden = selectedNode?.meta?._hidden === true;

  const handleUpdateLabel = useCallback((label: string) => {
    if (!selectedNodeId) return;
    updateNodeMeta(selectedNodeId, { label: label || undefined });
  }, [updateNodeMeta, selectedNodeId]);

  const handleDelete = useCallback(() => {
    if (!selectedNodeId) return;
    removeNode(selectedNodeId);
    selectNode(null);
  }, [removeNode, selectedNodeId, selectNode]);

  const handleDuplicate = useCallback(() => {
    if (!selectedNodeId) return;
    const newNodeId = duplicateNode(selectedNodeId);
    if (newNodeId) {
      selectNode(newNodeId);
    }
  }, [duplicateNode, selectedNodeId, selectNode]);

  const handleToggleVisibility = useCallback(() => {
    if (!selectedNodeId) return;
    toggleNodeVisibility(selectedNodeId);
  }, [toggleNodeVisibility, selectedNodeId]);

  const handleMoveUp = useCallback(() => {
    if (!selectedNodeId) return;
    const parent = getParentNode(selectedNodeId);
    moveNode(selectedNodeId, parent?.id ?? null, nodeIndex - 1);
  }, [getParentNode, moveNode, selectedNodeId, nodeIndex]);

  const handleMoveDown = useCallback(() => {
    if (!selectedNodeId) return;
    const parent = getParentNode(selectedNodeId);
    moveNode(selectedNodeId, parent?.id ?? null, nodeIndex + 1);
  }, [getParentNode, moveNode, selectedNodeId, nodeIndex]);

  const handleMoveToStart = useCallback(() => {
    if (!selectedNodeId) return;
    const parent = getParentNode(selectedNodeId);
    moveNode(selectedNodeId, parent?.id ?? null, 0);
  }, [getParentNode, moveNode, selectedNodeId]);

  const handleMoveToEnd = useCallback(() => {
    if (!selectedNodeId) return;
    const parent = getParentNode(selectedNodeId);
    moveNode(selectedNodeId, parent?.id ?? null, siblings.length - 1);
  }, [getParentNode, moveNode, selectedNodeId, siblings.length]);

  const handleAddChild = useCallback(
    (type: string) => {
      if (!selectedNodeId) return;
      
      const newNode = createNodeWithDefaults(type);
      addNode(selectedNodeId, newNode);
    },
    [addNode, selectedNodeId]
  );

  if (!selectedNode) {
    return (
      <Box h="100%">
        <ScrollArea h="100%">
          <Stack p="md" gap="md">
            {/* Message */}
            <Paper shadow="xs" p="xl">
              <Text size="sm" c="dimmed" ta="center">
                {t("selectComponentToEdit")}
              </Text>
            </Paper>

            {/* Canvas Settings */}
            <CanvasSettings />
          </Stack>
        </ScrollArea>
      </Box>
    );
  }

  return (
    <Box h="100%">
      <ScrollArea h="100%">
        <Stack p="md" gap="md">
          <NodeHeader
            node={selectedNode}
            slotName={slotInfo?.slotName}
            onDelete={handleDelete}
            onAddChild={handleAddChild}
            onUpdateLabel={handleUpdateLabel}
            onDuplicate={handleDuplicate}
            onToggleVisibility={handleToggleVisibility}
            onMoveUp={handleMoveUp}
            onMoveDown={handleMoveDown}
            onMoveToStart={handleMoveToStart}
            onMoveToEnd={handleMoveToEnd}
            canMoveUp={canMoveUp}
            canMoveDown={canMoveDown}
            canMove={canMove}
            isHidden={isHidden}
          />
          <PropsEditor node={selectedNode} />
        </Stack>
      </ScrollArea>
    </Box>
  );
}
