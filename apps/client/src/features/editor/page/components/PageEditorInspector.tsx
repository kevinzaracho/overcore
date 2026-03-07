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

import { getComponentIcon } from "@features/pages/component-icons";
import { AddComponentPopup } from "@features/pages/components/AddComponentPopup";
import { createNodeWithDefaults } from "@features/pages/default-props";
import {
  getComponentSpecificProps,
  getLayoutProps,
  getResponsiveProps,
  getStyleProps,
  type PropDefinition,
} from "@features/pages/mantine-props";
import { findNodeById, usePageEditorStore } from "@features/pages/store/pageEditorStore";
import {
  ActionIcon,
  Badge,
  Box,
  Button,
  Collapse,
  Divider,
  Group,
  Highlight,
  Menu,
  Paper,
  ScrollArea,
  SegmentedControl,
  Stack,
  Text,
  TextInput,
  ThemeIcon,
  Tooltip,
} from "@mantine/core";
import { modals } from "@mantine/modals";
import { getAllComponentCssVariables, getComponentStylesApi } from "@shared/constants";
import type { PageNode } from "@shared/schemas";
import {
  IconArrowBarToDown,
  IconArrowBarToUp,
  IconArrowDown,
  IconArrowUp,
  IconBrush,
  IconChevronDown,
  IconCode,
  IconCopy,
  IconDevices,
  IconDotsVertical,
  IconEye,
  IconEyeOff,
  IconList,
  IconPalette,
  IconPencil,
  IconPhoto,
  IconSearch,
  IconSettings,
  IconTrash,
} from "@tabler/icons-react";
import fuzzysort from "fuzzysort";
import React, { memo, useCallback, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { DesignerStyleProps, useStylePropsMode } from "../controls/designer";

// Import prop controls
import {
  BooleanPropControl,
  BorderPropControl,
  ClassNamesPropControl,
  ColorPropControl,
  ComboboxDataPropControl,
  CssVariablesPropControl,
  FlexPropControl,
  FontFamilyPropControl,
  FontSizePropControl,
  GradientPropControl,
  IconPropControlLazy,
  IconSizePropControl,
  StylePropControl as InlineStylePropControl,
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
  StylesPropControl,
  type ComboboxData,
  type GradientValue,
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
  highlight,
  onPreview,
  onClearPreview,
}: {
  prop: PropDefinition;
  value: unknown;
  onChange: (value: unknown) => void;
  highlight?: string;
  onPreview?: (value: unknown) => void;
  onClearPreview?: () => void;
}) {
  return (
    <Group justify="space-between" wrap="nowrap">
      <Stack gap={0} style={{ flex: "0 0 auto", minWidth: 0 }}>
        {highlight ? (
          <Highlight size="sm" fw={500} highlight={highlight}>
            {prop.name}
          </Highlight>
        ) : (
          <Text size="sm" fw={500}>
            {prop.name}
          </Text>
        )}
        {prop.cssProperty && (
          highlight ? (
            <Highlight size="xs" c="dimmed" highlight={highlight}>
              {prop.cssProperty}
            </Highlight>
          ) : (
            <Text size="xs" c="dimmed">
              {prop.cssProperty}
            </Text>
          )
        )}
      </Stack>
      <PropControlInner 
        prop={prop} 
        value={value} 
        onChange={onChange}
        onPreview={onPreview}
        onClearPreview={onClearPreview}
      />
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
  onPreview,
  onClearPreview,
}: {
  prop: PropDefinition;
  value: unknown;
  onChange: (value: unknown) => void;
  onPreview?: (value: unknown) => void;
  onClearPreview?: () => void;
}) {
  const handleChange = (v: unknown) => {
    onChange(v);
  };

  const handlePreview = (v: unknown) => {
    onPreview?.(v);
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
          onPreview={handlePreview as (v: number | undefined) => void}
          onClearPreview={onClearPreview}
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
          onPreview={handlePreview as (v: string | undefined) => void}
          onClearPreview={onClearPreview}
        />
      );

    case "border":
      return (
        <BorderPropControl
          value={value as string | undefined}
          onChange={handleChange}
          onPreview={handlePreview as (v: string | undefined) => void}
          onClearPreview={onClearPreview}
        />
      );

    case "size":
      return (
        <SizePropControl
          value={value as string | undefined}
          onChange={handleChange}
          onPreview={handlePreview as (v: string | undefined) => void}
          onClearPreview={onClearPreview}
        />
      );

    case "sizing":
      return (
        <SizingPropControl
          value={value as string | undefined}
          onChange={handleChange}
          onPreview={handlePreview as (v: string | undefined) => void}
          onClearPreview={onClearPreview}
        />
      );

    case "position":
      return (
        <PositionPropControl
          value={value as string | undefined}
          onChange={handleChange}
          onPreview={handlePreview as (v: string | undefined) => void}
          onClearPreview={onClearPreview}
        />
      );

    case "fontSize":
      return (
        <FontSizePropControl
          value={value as string | undefined}
          onChange={handleChange}
          onPreview={handlePreview as (v: string | undefined) => void}
          onClearPreview={onClearPreview}
        />
      );

    case "flex":
      return (
        <FlexPropControl
          value={value as string | undefined}
          onChange={handleChange}
          onPreview={handlePreview as (v: string | undefined) => void}
          onClearPreview={onClearPreview}
        />
      );

    case "spacing":
      return (
        <SpacingPropControl
          value={value as string | undefined}
          onChange={handleChange}
          onPreview={handlePreview as (v: string | undefined) => void}
          onClearPreview={onClearPreview}
        />
      );

    case "fontFamily":
      return (
        <FontFamilyPropControl
          value={value as string | undefined}
          onChange={handleChange}
          onPreview={handlePreview as (v: string | undefined) => void}
          onClearPreview={onClearPreview}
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
  onPreview,
  onClearPreview,
  nodeId,
}: {
  prop: PropDefinition;
  value: unknown;
  onChange: (value: unknown) => void;
  onPreview?: (value: unknown) => void;
  onClearPreview?: () => void;
  nodeId?: string;
}) {
  const handleChange = (v: unknown) => {
    onChange(v);
  };

  const handlePreview = (v: unknown) => {
    onPreview?.(v);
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
          nodeId={nodeId}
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
          onPreview={handlePreview as (v: number | undefined) => void}
          onClearPreview={onClearPreview}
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
          onPreview={handlePreview as (v: string | undefined) => void}
          onClearPreview={onClearPreview}
        />
      );

    case "border":
      return (
        <BorderPropControl
          label={prop.label}
          value={value as string | undefined}
          onChange={handleChange}
          description={prop.description}
          onPreview={handlePreview as (v: string | undefined) => void}
          onClearPreview={onClearPreview}
        />
      );

    case "size":
      return (
        <SizePropControl
          label={prop.label}
          value={value as string | undefined}
          onChange={handleChange}
          description={prop.description}
          onPreview={handlePreview as (v: string | undefined) => void}
          onClearPreview={onClearPreview}
        />
      );

    case "sizing":
      return (
        <SizingPropControl
          label={prop.label}
          value={value as string | undefined}
          onChange={handleChange}
          description={prop.description}
          onPreview={handlePreview as (v: string | undefined) => void}
          onClearPreview={onClearPreview}
        />
      );

    case "position":
      return (
        <PositionPropControl
          label={prop.label}
          value={value as string | undefined}
          onChange={handleChange}
          description={prop.description}
          onPreview={handlePreview as (v: string | undefined) => void}
          onClearPreview={onClearPreview}
        />
      );

    case "fontSize":
      return (
        <FontSizePropControl
          label={prop.label}
          value={value as string | undefined}
          onChange={handleChange}
          description={prop.description}
          onPreview={handlePreview as (v: string | undefined) => void}
          onClearPreview={onClearPreview}
        />
      );

    case "flex":
      return (
        <FlexPropControl
          label={prop.label}
          value={value as string | undefined}
          onChange={handleChange}
          description={prop.description}
          onPreview={handlePreview as (v: string | undefined) => void}
          onClearPreview={onClearPreview}
        />
      );

    case "spacing":
      return (
        <SpacingPropControl
          label={prop.label}
          value={value as string | undefined}
          onChange={handleChange}
          description={prop.description}
          onPreview={handlePreview as (v: string | undefined) => void}
          onClearPreview={onClearPreview}
        />
      );

    case "fontFamily":
      return (
        <FontFamilyPropControl
          label={prop.label}
          value={value as string | undefined}
          onChange={handleChange}
          description={prop.description}
          onPreview={handlePreview as (v: string | undefined) => void}
          onClearPreview={onClearPreview}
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

    case "gradient":
      return (
        <GradientPropControl
          label={prop.label}
          value={value as GradientValue | undefined}
          onChange={handleChange}
          description={prop.description}
          onPreview={handlePreview as (v: GradientValue | undefined) => void}
          onClearPreview={onClearPreview}
        />
      );

    case "comboboxData":
      return (
        <ComboboxDataPropControl
          label={prop.label}
          value={value as ComboboxData | undefined}
          onChange={handleChange}
          description={prop.description}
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
 * Style props group definitions for Fieldset organization
 */
const stylePropsGroups = [
  { 
    id: "margin", 
    label: "Margin", 
    props: ["m", "mt", "mb", "ml", "mr", "ms", "me", "mx", "my"] 
  },
  { 
    id: "padding", 
    label: "Padding", 
    props: ["p", "pt", "pb", "pl", "pr", "ps", "pe", "px", "py"] 
  },
  { 
    id: "sizing", 
    label: "Sizing", 
    props: ["w", "miw", "maw", "h", "mih", "mah"] 
  },
  { 
    id: "position", 
    label: "Position", 
    props: ["pos", "top", "left", "bottom", "right", "inset"] 
  },
  { 
    id: "display", 
    label: "Display & Flex", 
    props: ["display", "flex"] 
  },
  { 
    id: "border", 
    label: "Border", 
    props: ["bd", "bdrs"] 
  },
  { 
    id: "colors", 
    label: "Colors", 
    props: ["bg", "c", "opacity"] 
  },
  { 
    id: "typography", 
    label: "Typography", 
    props: ["ff", "fz", "fw", "lts", "ta", "lh", "fs", "tt", "td"] 
  },
  { 
    id: "background", 
    label: "Background", 
    props: ["bgsz", "bgp", "bgr", "bga"] 
  },
] as const;

/**
 * Style Props Section with fuzzy search and Fieldset grouping
 */
function StylePropsSection({
  layoutProps,
  styleProps,
  currentProps,
  onPropChange,
  onPropPreview,
  onClearPreview,
  componentType,
}: {
  layoutProps: PropDefinition[];
  styleProps: PropDefinition[];
  currentProps: Record<string, unknown>;
  onPropChange: (propName: string, value: unknown) => void;
  onPropPreview?: (propName: string, value: unknown) => void;
  onClearPreview?: () => void;
  componentType?: string;
}) {
  const { t } = useTranslation("editor");
  const [expanded, setExpanded] = useState(true);
  const [search, setSearch] = useState("");
  const [mode, setMode] = useStylePropsMode();

  // Combine all style-related props for filtering
  const allProps = useMemo(() => [...layoutProps, ...styleProps], [layoutProps, styleProps]);

  // Create a map for quick prop lookup
  const propsMap = useMemo(() => {
    const map = new Map<string, PropDefinition>();
    allProps.forEach(prop => map.set(prop.name, prop));
    return map;
  }, [allProps]);

  // Filter props using fuzzysort
  const filteredProps = useMemo(() => {
    if (!search.trim()) {
      return allProps;
    }

    return fuzzysort
      .go(search, allProps, {
        keys: ["name", "label", "cssProperty"],
        threshold: 0.3,
      })
      .map((result) => result.obj);
  }, [search, allProps]);

  // Create a set of filtered prop names for quick lookup
  const filteredPropNames = useMemo(() => 
    new Set(filteredProps.map(p => p.name)), 
    [filteredProps]
  );

  // Group filtered props by their groups
  const groupedProps = useMemo(() => {
    const groups: { id: string; label: string; props: PropDefinition[] }[] = [];
    const usedProps = new Set<string>();

    for (const group of stylePropsGroups) {
      const groupProps: PropDefinition[] = [];
      for (const propName of group.props) {
        if (filteredPropNames.has(propName)) {
          const prop = propsMap.get(propName);
          if (prop) {
            groupProps.push(prop);
            usedProps.add(propName);
          }
        }
      }
      if (groupProps.length > 0) {
        groups.push({ id: group.id, label: group.label, props: groupProps });
      }
    }

    // Add any remaining props that weren't in any group
    const remainingProps = filteredProps.filter(p => !usedProps.has(p.name));
    if (remainingProps.length > 0) {
      groups.push({ id: "other", label: t("other"), props: remainingProps });
    }

    return groups;
  }, [filteredProps, filteredPropNames, propsMap, t]);

  const isSearching = search.trim().length > 0;

  return (
    <Paper shadow="xs">
      <Stack gap={0}>
        <Group gap={0} wrap="nowrap">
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
                <IconPalette size="1rem" />
                <Text size="sm">{t("styleProps")}</Text>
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
          
          {/* Mode toggle: Designer (visual) vs Developer (key-value) */}
          <Box px={6} style={{ flexShrink: 0 }}>
            <SegmentedControl
              size="xs"
              value={mode}
              onChange={(val) => setMode(val as "designer" | "developer")}
              data={[
                {
                  value: "designer",
                  label: (
                    <Tooltip label="Designer mode" openDelay={600}>
                      <Group gap={0} justify="center">
                        <IconBrush size="0.875rem" />
                      </Group>
                    </Tooltip>
                  ),
                },
                {
                  value: "developer",
                  label: (
                    <Tooltip label="Developer mode" openDelay={600}>
                      <Group gap={0} justify="center">
                        <IconList size="0.875rem" />
                      </Group>
                    </Tooltip>
                  ),
                },
              ]}
              onClick={(e) => e.stopPropagation()}
            />
          </Box>
        </Group>

        <Collapse in={expanded}>
          {mode === "designer" ? (
            <Stack p="xs" gap="sm">
              <DesignerStyleProps
                currentProps={currentProps}
                onPropChange={onPropChange}
                componentType={componentType}
              />
            </Stack>
          ) : (
          <Stack p="xs" gap="sm">
            {/* Search input */}
            <TextInput
              placeholder={t("searchStyleProps")}
              size="xs"
              leftSection={<IconSearch size="0.875rem" />}
              value={search}
              onChange={(e) => setSearch(e.currentTarget.value)}
            />

            {/* Grouped props */}
            {groupedProps.length > 0 ? (
              groupedProps.map((group) => (
                <Stack key={group.id} gap="xs">
                  <Divider 
                    label={group.label} 
                    labelPosition="left"
                    styles={{
                      label: { fontSize: "var(--mantine-font-size-xs)", fontWeight: 500 },
                    }}
                  />
                  {group.props.map((prop) => (
                    <StylePropControl
                      key={prop.name}
                      prop={prop}
                      value={currentProps[prop.name]}
                      onChange={(v) => onPropChange(prop.name, v)}
                      highlight={isSearching ? search.trim() : undefined}
                      onPreview={onPropPreview ? (v) => onPropPreview(prop.name, v) : undefined}
                      onClearPreview={onClearPreview}
                    />
                  ))}
                </Stack>
              ))
            ) : (
              <Text size="sm" c="dimmed" ta="center" py="sm">
                {t("noPropsFound")}
              </Text>
            )}
          </Stack>
          )}
        </Collapse>
      </Stack>
    </Paper>
  );
}

/**
 * Check if a prop should be visible based on its showWhen condition
 */
function shouldShowProp(prop: PropDefinition, currentProps: Record<string, unknown>): boolean {
  if (!prop.showWhen) {
    return true; // No condition, always show
  }

  const { prop: conditionProp, equals } = prop.showWhen;
  const currentValue = currentProps[conditionProp];

  // Check if the current value matches the condition
  if (Array.isArray(equals)) {
    return equals.includes(currentValue as string);
  }
  return currentValue === equals;
}

/**
 * Props editor organized by sections:
 * - Component-specific props
 * - Responsive props (hiddenFrom, visibleFrom, lightHidden, darkHidden)
 * - Style Props (colors, typography, etc.)
 * - Layout Props (margin, padding, sizing, etc.)
 * 
 * NOTE: Not memoized because node reference changes on every edit
 * and we want the component to re-render with the new props.
 */
function PropsEditor({ node }: { node: PageNode }) {
  const { t } = useTranslation("editor");
  
  // Use Zustand directly for actions - stable references
  const updateNodeProps = usePageEditorStore((s) => s.updateNodeProps);
  const setPreviewProps = usePageEditorStore((s) => s.setPreviewProps);
  const clearPreviewProps = usePageEditorStore((s) => s.clearPreviewProps);
  
  // Get current props that are set (moved up so we can filter based on them)
  const currentProps = useMemo(() => node.props ?? {}, [node.props]);

  // Get and filter component-specific props based on showWhen conditions
  const componentSpecificProps = useMemo(
    () => getComponentSpecificProps(node.type).filter(prop => shouldShowProp(prop, currentProps)),
    [node.type, currentProps]
  );

  const responsiveProps = useMemo(
    () => getResponsiveProps(node.type).filter(prop => shouldShowProp(prop, currentProps)),
    [node.type, currentProps]
  );

  const styleProps = useMemo(
    () => getStyleProps(node.type).filter(prop => shouldShowProp(prop, currentProps)),
    [node.type, currentProps]
  );

  const layoutProps = useMemo(
    () => getLayoutProps(node.type).filter(prop => shouldShowProp(prop, currentProps)),
    [node.type, currentProps]
  );

  // Styles API info for this component
  const stylesApiInfo = useMemo(() => getComponentStylesApi(node.type), [node.type]);
  const stylesApiCssVars = useMemo(() => getAllComponentCssVariables(node.type), [node.type]);

  const handlePropChange = useCallback(
    (propName: string, value: unknown) => {
      updateNodeProps(node.id, { [propName]: value });
    },
    [updateNodeProps, node.id]
  );

  const handlePropPreview = useCallback(
    (propName: string, value: unknown) => {
      setPreviewProps(node.id, { [propName]: value });
    },
    [setPreviewProps, node.id]
  );

  const handleClearPreview = useCallback(() => {
    clearPreviewProps();
  }, [clearPreviewProps]);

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
              onPreview={(v) => handlePropPreview(prop.name, v)}
              onClearPreview={handleClearPreview}
              nodeId={node.id}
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
              onPreview={(v) => handlePropPreview(prop.name, v)}
              onClearPreview={handleClearPreview}
              nodeId={node.id}
            />
          ))}
        </PropsSection>
      )}

      {/* Style Props (includes layout props) with search */}
      {(styleProps.length > 0 || layoutProps.length > 0) && (
        <StylePropsSection
          layoutProps={layoutProps}
          styleProps={styleProps}
          currentProps={currentProps}
          onPropChange={handlePropChange}
          onPropPreview={handlePropPreview}
          onClearPreview={handleClearPreview}
          componentType={node.type}
        />
      )}

      {/* Styles API Section (classNames, styles, vars, style, className) */}
      {stylesApiInfo && (
        <StylesApiSection
          selectors={stylesApiInfo.selectors}
          cssVariables={stylesApiCssVars}
          currentProps={currentProps}
          onPropChange={handlePropChange}
        />
      )}
    </Stack>
  );
}

/**
 * Styles API Section
 * 
 * Collapsible section for Mantine Styles API props:
 * - style: Inline styles on root element
 * - className: CSS class on root element  
 * - classNames: CSS classes for inner elements
 * - styles: Inline styles for inner elements
 * - vars: CSS variable overrides per selector
 * 
 * @see https://mantine.dev/styles/styles-api/
 */
function StylesApiSection({
  selectors,
  cssVariables,
  currentProps,
  onPropChange,
}: {
  selectors: string[];
  cssVariables: Record<string, string[]>;
  currentProps: Record<string, unknown>;
  onPropChange: (propName: string, value: unknown) => void;
}) {
  const { t } = useTranslation("editor");
  const [expanded, setExpanded] = useState(false);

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
              <IconCode size="1rem" />
              <Text size="sm">{t("stylesApi", "Styles API")}</Text>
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
          <Stack p="xs" gap="md">
            {/* style prop - inline styles on root */}
            <InlineStylePropControl
              label="style"
              value={currentProps.style as Record<string, string | number> | undefined}
              onChange={(v) => onPropChange("style", v)}
              description="Inline CSS properties on root element"
            />

            <Divider />

            {/* className prop - CSS class on root */}
            <Stack gap="xs">
              <Text size="sm" fw={500}>className</Text>
              <StringPropControl
                value={currentProps.className as string | undefined}
                onChange={(v) => onPropChange("className", v)}
              />
            </Stack>

            <Divider />

            {/* classNames prop - per-selector class names */}
            <ClassNamesPropControl
              label="classNames"
              value={currentProps.classNames as Record<string, string> | undefined}
              onChange={(v) => onPropChange("classNames", v)}
              description="CSS classes for component inner elements"
              selectors={selectors}
            />

            <Divider />

            {/* styles prop - per-selector inline styles */}
            <StylesPropControl
              label="styles"
              value={currentProps.styles as Record<string, Record<string, string | number>> | undefined}
              onChange={(v) => onPropChange("styles", v)}
              description="Inline styles for component inner elements"
              selectors={selectors}
            />

            {/* vars prop - per-selector CSS variable overrides */}
            {Object.keys(cssVariables).length > 0 && (
              <>
                <Divider />
                <CssVariablesPropControl
                  label="vars"
                  value={currentProps.vars as Record<string, Record<string, string>> | undefined}
                  onChange={(v) => onPropChange("vars", v)}
                  description="CSS variable overrides per selector"
                  selectors={selectors}
                  cssVariables={cssVariables}
                />
              </>
            )}
          </Stack>
        </Collapse>
      </Stack>
    </Paper>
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
 * 
 * PERFORMANCE OPTIMIZED:
 * - Uses Zustand selectors for granular reactivity
 * - Actions are stable references from the store
 */
export const PageEditorInspector = memo(function PageEditorInspector() {
  const { t } = useTranslation("editor");
  
  // Use Zustand selectors for granular reactivity
  const selectedNodeId = usePageEditorStore((s) => s.selectedNodeId);
  
  // REACTIVE selector for selectedNode - subscribes to nodesJson changes
  const selectedNode = usePageEditorStore((s) => 
    s.selectedNodeId ? findNodeById(s.nodesJson, s.selectedNodeId) : null
  );
  
  // Get stable action references from store
  const addNode = usePageEditorStore((s) => s.addNode);
  const removeNode = usePageEditorStore((s) => s.removeNode);
  const updateNodeMeta = usePageEditorStore((s) => s.updateNodeMeta);
  const selectNode = usePageEditorStore((s) => s.selectNode);
  const duplicateNode = usePageEditorStore((s) => s.duplicateNode);
  const toggleNodeVisibility = usePageEditorStore((s) => s.toggleNodeVisibility);
  const getNodeIndex = usePageEditorStore((s) => s.getNodeIndex);
  const getNodeSiblings = usePageEditorStore((s) => s.getNodeSiblings);
  const getParentNode = usePageEditorStore((s) => s.getParentNode);
  const moveNode = usePageEditorStore((s) => s.moveNode);
  const getSlotInfo = usePageEditorStore((s) => s.getSlotInfo);
  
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
          {/* key forces remount when node changes, flushing pending edits */}
          <PropsEditor key={selectedNode.id} node={selectedNode} />
        </Stack>
      </ScrollArea>
    </Box>
  );
});
