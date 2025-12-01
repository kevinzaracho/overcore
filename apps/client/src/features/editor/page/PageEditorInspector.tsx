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
  Box,
  Button,
  Collapse,
  Group,
  Menu,
  Paper,
  Popover,
  ScrollArea,
  Stack,
  Text,
  TextInput,
  ThemeIcon,
  Tooltip,
  UnstyledButton,
} from "@mantine/core";
import { modals } from "@mantine/modals";
import {
  IconChevronDown,
  IconDotsVertical,
  IconLayoutGrid,
  IconPencil,
  IconPlus,
  IconSearch,
  IconSettings,
  IconTrash,
} from "@tabler/icons-react";
import React, { useState, useMemo, useCallback } from "react";
import { usePageEditorContext } from "./PageEditorContext";
import { usePageEditorStore } from "../../pages/pageEditorStore";
import { getComponentIcon } from "../../pages/component-icons";
import { AddComponentPopup } from "../../pages/AddComponentPopup";
import { createNodeWithDefaults } from "../../pages/default-props";
import {
  getComponentSpecificProps,
  getBoxProps,
  getAvailableProps,
  type PropDefinition,
} from "../../pages/mantine-props";
import type { PageNode } from "@shared/schemas";

// Import prop controls
import {
  BooleanPropControl,
  ColorPropControl,
  FontFamilyPropControl,
  IconPropControl,
  IconSizePropControl,
  NumberPropControl,
  NumberSelectPropControl,
  SelectPropControl,
  SizePropControl,
  SlotPropControl,
  SpacingPropControl,
  StringPropControl,
  type SlotValue,
} from "./controls";

/**
 * Component Icon wrapper to avoid "component created during render" warning
 */
function ComponentIcon({ type, size }: { type: string; size: string }) {
  const Icon = getComponentIcon(type);
  return React.createElement(Icon, { size });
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

    case "size":
      return (
        <SizePropControl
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
        <IconPropControl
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
        <SlotPropControl
          label={prop.label}
          value={value as SlotValue | undefined}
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
 * Add Property Popup
 */
function AddPropertyPopup({
  componentType,
  currentProps,
  onAdd,
}: {
  componentType: string;
  currentProps: Record<string, unknown>;
  onAdd: (propName: string) => void;
}) {
  const [opened, setOpened] = useState(false);
  const [search, setSearch] = useState("");

  const availableProps = useMemo(() => {
    const props = getAvailableProps(componentType, currentProps);
    if (!search.trim()) return props;
    
    const searchLower = search.toLowerCase();
    return props.filter(
      (p) =>
        p.name.toLowerCase().includes(searchLower) ||
        p.label.toLowerCase().includes(searchLower)
    );
  }, [componentType, currentProps, search]);

  const handleSelect = (propName: string) => {
    onAdd(propName);
    setOpened(false);
    setSearch("");
  };

  // Group by category
  const groupedProps = useMemo(() => {
    const groups: Record<string, PropDefinition[]> = {};
    for (const prop of availableProps) {
      if (!groups[prop.category]) {
        groups[prop.category] = [];
      }
      groups[prop.category].push(prop);
    }
    return groups;
  }, [availableProps]);

  return (
    <Popover
      opened={opened}
      onChange={setOpened}
      position="bottom-start"
      width={280}
      shadow="md"
    >
      <Popover.Target>
        <Button
          size="xs"
          variant="light"
          leftSection={<IconPlus size="0.875rem" />}
          onClick={() => setOpened(!opened)}
          fullWidth
        >
          Add Property
        </Button>
      </Popover.Target>

      <Popover.Dropdown p={0}>
        <Box p="xs" style={{ borderBottom: "1px solid var(--mantine-color-default-border)" }}>
          <TextInput
            placeholder="Search properties..."
            size="xs"
            leftSection={<IconSearch size="0.875rem" />}
            value={search}
            onChange={(e) => setSearch(e.currentTarget.value)}
            autoFocus
          />
        </Box>

        <ScrollArea.Autosize mah={300}>
          <Stack gap={0} p="xs">
            {Object.entries(groupedProps).map(([category, props]) => (
              <Box key={category}>
                <Text size="xs" fw={600} c="dimmed" tt="capitalize" py="xs">
                  {category}
                </Text>
                <Stack gap={2}>
                  {props.map((prop) => (
                    <UnstyledButton
                      key={prop.name}
                      onClick={() => handleSelect(prop.name)}
                      p="xs"
                      style={{ borderRadius: "var(--mantine-radius-sm)" }}
                      className="hover-bg"
                    >
                      <Group gap="xs">
                        <Text size="sm">{prop.label}</Text>
                        <Text size="xs" c="dimmed">
                          {prop.name}
                        </Text>
                      </Group>
                    </UnstyledButton>
                  ))}
                </Stack>
              </Box>
            ))}

            {Object.keys(groupedProps).length === 0 && (
              <Text size="sm" c="dimmed" ta="center" py="md">
                No more properties available
              </Text>
            )}
          </Stack>
        </ScrollArea.Autosize>
      </Popover.Dropdown>
    </Popover>
  );
}

/**
 * Node Header with icon, name, and menu
 */
function NodeHeader({
  node,
  onDelete,
  onAddChild,
  onUpdateLabel,
}: {
  node: PageNode;
  onDelete: () => void;
  onAddChild: (type: string) => void;
  onUpdateLabel: (label: string) => void;
}) {
  const [menuOpened, setMenuOpened] = useState(false);

  const handleOpenRename = useCallback(() => {
    setMenuOpened(false);
    
    let currentLabel = node.meta?.label ?? "";
    
    modals.open({
      modalId: `rename-node-inspector-${node.id}`,
      title: "Rename Component",
      children: (
        <Stack gap="md">
          <TextInput
            label="Label"
            placeholder="Enter label..."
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
              Cancel
            </Button>
            <Button onClick={() => {
              onUpdateLabel(currentLabel.trim());
              modals.close(`rename-node-inspector-${node.id}`);
            }}>
              Set
            </Button>
          </Group>
        </Stack>
      ),
    });
  }, [node.meta?.label, node.id, onUpdateLabel]);

  return (
    <Paper shadow="xs" p="md">
      <Group justify="space-between" wrap="nowrap">
        <Group gap="xs" wrap="nowrap" style={{ flex: 1, minWidth: 0 }}>
          <ThemeIcon size="lg" variant="light" color="gray">
            <ComponentIcon type={node.type} size="1rem" />
          </ThemeIcon>

          <Box style={{ flex: 1, minWidth: 0 }}>
            {node.meta?.label ? (
              <Stack gap={0}>
                <Text size="sm" fw={600} lineClamp={1}>
                  {node.meta.label}
                </Text>
                <Text size="xs" c="dimmed">
                  {node.type}
                </Text>
              </Stack>
            ) : (
              <Text size="sm" fw={600}>
                {node.type}
              </Text>
            )}
          </Box>
        </Group>

        <Group gap={4} wrap="nowrap">
          {/* Menu */}
          <Menu position="bottom-end" withinPortal opened={menuOpened} onChange={setMenuOpened}>
            <Menu.Target>
              <Tooltip label="Options">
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
                Rename
              </Menu.Item>

              <Menu.Item
                color="red"
                leftSection={<IconTrash size="0.875rem" />}
                onClick={() => {
                  modals.openConfirmModal({
                    title: "Delete Component",
                    children: (
                      <Text size="sm">
                        Are you sure you want to delete "{node.meta?.label || node.type}"? This will also delete all its children.
                      </Text>
                    ),
                    labels: { confirm: "Delete", cancel: "Cancel" },
                    confirmProps: { color: "red" },
                    onConfirm: onDelete,
                  });
                }}
              >
                Delete
              </Menu.Item>
            </Menu.Dropdown>
          </Menu>

          <AddComponentPopup
            onSelect={onAddChild}
            tooltipLabel="Add child component"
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
 * Props editor organized by component-specific and box props
 */
function PropsEditor({ node }: { node: PageNode }) {
  const { updateNodeProps } = usePageEditorContext();
  
  const componentSpecificProps = useMemo(
    () => getComponentSpecificProps(node.type),
    [node.type]
  );

  const boxProps = useMemo(
    () => getBoxProps(node.type),
    [node.type]
  );

  const handlePropChange = useCallback(
    (propName: string, value: unknown) => {
      updateNodeProps(node.id, { [propName]: value });
    },
    [updateNodeProps, node.id]
  );

  const handleAddProperty = useCallback(
    (propName: string) => {
      // Get the prop definition to set a reasonable default
      const allProps = [...componentSpecificProps, ...boxProps];
      const propDef = allProps.find((p) => p.name === propName);

      const defaultValue = propDef?.defaultValue ?? "";
      updateNodeProps(node.id, { [propName]: defaultValue });
    },
    [updateNodeProps, node.id, componentSpecificProps, boxProps]
  );

  // Get current props that are set
  const currentProps = useMemo(() => node.props ?? {}, [node.props]);

  // Filter to only show props that are actually set
  const setComponentProps = useMemo(() => {
    return componentSpecificProps.filter((p) => p.name in currentProps);
  }, [componentSpecificProps, currentProps]);

  const setBoxProps = useMemo(() => {
    return boxProps.filter((p) => p.name in currentProps);
  }, [boxProps, currentProps]);

  return (
    <Stack gap="md">
      {/* Component-specific props */}
      {setComponentProps.length > 0 && (
        <PropsSection title="Component" icon={IconSettings} defaultExpanded={true}>
          {setComponentProps.map((prop) => (
            <PropControl
              key={prop.name}
              prop={prop}
              value={currentProps[prop.name]}
              onChange={(v) => handlePropChange(prop.name, v)}
            />
          ))}
        </PropsSection>
      )}

      {/* Box/layout props */}
      {setBoxProps.length > 0 && (
        <PropsSection title="Layout & Style" icon={IconLayoutGrid} defaultExpanded={false}>
          {setBoxProps.map((prop) => (
            <PropControl
              key={prop.name}
              prop={prop}
              value={currentProps[prop.name]}
              onChange={(v) => handlePropChange(prop.name, v)}
            />
          ))}
        </PropsSection>
      )}

      {/* Add property button */}
      <AddPropertyPopup
        componentType={node.type}
        currentProps={currentProps}
        onAdd={handleAddProperty}
      />
    </Stack>
  );
}

/**
 * Main Inspector Component
 */
export function PageEditorInspector() {
  const { selectedNodeId, addNode, removeNode, updateNodeMeta, selectNode } = usePageEditorContext();
  const getNodeById = usePageEditorStore((s) => s.getNodeById);
  
  const selectedNode = selectedNodeId ? getNodeById(selectedNodeId) : null;

  const handleUpdateLabel = useCallback((label: string) => {
    if (!selectedNodeId) return;
    updateNodeMeta(selectedNodeId, { label: label || undefined });
  }, [updateNodeMeta, selectedNodeId]);

  const handleDelete = useCallback(() => {
    if (!selectedNodeId) return;
    removeNode(selectedNodeId);
    selectNode(null);
  }, [removeNode, selectedNodeId, selectNode]);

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
      <Box h="100%" p="md">
        <Paper shadow="xs" p="xl">
          <Text size="sm" c="dimmed" ta="center">
            Select a component to edit its properties
          </Text>
        </Paper>
      </Box>
    );
  }

  return (
    <Box h="100%">
      <ScrollArea h="100%">
        <Stack p="md" gap="md">
          <NodeHeader
            node={selectedNode}
            onDelete={handleDelete}
            onAddChild={handleAddChild}
            onUpdateLabel={handleUpdateLabel}
          />
          <PropsEditor node={selectedNode} />
        </Stack>
      </ScrollArea>
    </Box>
  );
}
