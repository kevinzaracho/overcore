/**
 * Page Editor Inspector (Aside)
 * 
 * Inspector panel for editing selected node properties:
 * - Header with component icon, name/label, and menu
 * - Props editor organized by category
 * - Add property button for available props
 */

import {
  ActionIcon,
  Box,
  Button,
  Divider,
  Group,
  Menu,
  NumberInput,
  Popover,
  ScrollArea,
  Select,
  Stack,
  Switch,
  Text,
  TextInput,
  ThemeIcon,
  Tooltip,
  UnstyledButton,
} from "@mantine/core";
import { modals } from "@mantine/modals";
import {
  IconDotsVertical,
  IconPencil,
  IconPlus,
  IconSearch,
  IconTrash,
} from "@tabler/icons-react";
import React, { useState, useMemo, useCallback } from "react";
import { usePageEditorContext } from "./PageEditorContext";
import { usePageEditorStore } from "../../pages/pageEditorStore";
import { getComponentIcon } from "../../pages/component-icons";
import { AddComponentPopup } from "../../pages/AddComponentPopup";
import { getDefaultPropsForType } from "../../pages/default-props";
import {
  getComponentPropsByCategory,
  getAvailableProps,
  type PropDefinition,
} from "../../pages/mantine-props";
import type { PageNode } from "@shared/schemas";

/**
 * Component Icon wrapper to avoid "component created during render" warning
 * Uses React.createElement to bypass the lint rule
 */
function ComponentIcon({ type, size }: { type: string; size: string }) {
  const Icon = getComponentIcon(type);
  return React.createElement(Icon, { size });
}

/**
 * Renders the appropriate input for a prop definition
 */
function PropInput({
  prop,
  value,
  onChange,
}: {
  prop: PropDefinition;
  value: unknown;
  onChange: (value: unknown) => void;
}) {
  switch (prop.type) {
    case "string":
    case "children":
      return (
        <TextInput
          label={prop.label}
          description={prop.description}
          size="xs"
          value={(value as string) ?? ""}
          onChange={(e) => onChange(e.currentTarget.value)}
        />
      );

    case "number":
      return (
        <NumberInput
          label={prop.label}
          description={prop.description}
          size="xs"
          value={(value as number) ?? prop.defaultValue ?? 0}
          onChange={(v) => onChange(v)}
        />
      );

    case "boolean":
      return (
        <Switch
          label={prop.label}
          description={prop.description}
          size="xs"
          checked={(value as boolean) ?? prop.defaultValue ?? false}
          onChange={(e) => onChange(e.currentTarget.checked)}
        />
      );

    case "select":
    case "spacing":
    case "size":
    case "color":
      return (
        <Select
          label={prop.label}
          description={prop.description}
          size="xs"
          value={(value as string) ?? ""}
          onChange={(v) => onChange(v)}
          data={prop.options ?? []}
          clearable
        />
      );

    default:
      return (
        <TextInput
          label={prop.label}
          description={prop.description}
          size="xs"
          value={String(value ?? "")}
          onChange={(e) => onChange(e.currentTarget.value)}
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
    <Box p="md" style={{ borderBottom: "1px solid var(--mantine-color-default-border)" }}>
      <Group justify="space-between" wrap="nowrap">
        <Group gap="xs" wrap="nowrap" style={{ flex: 1, minWidth: 0 }}>
          <ThemeIcon size="md" variant="light" color="gray">
            <ComponentIcon type={node.type} size="0.875rem" />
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
          />
        </Group>
      </Group>
    </Box>
  );
}

/**
 * Props editor organized by category
 */
function PropsEditor({ node }: { node: PageNode }) {
  const { updateNodeProps } = usePageEditorContext();
  const propsByCategory = useMemo(
    () => getComponentPropsByCategory(node.type),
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
      const allProps = getComponentPropsByCategory(node.type);
      let propDef: PropDefinition | undefined;
      for (const props of Object.values(allProps)) {
        propDef = props.find((p) => p.name === propName);
        if (propDef) break;
      }

      const defaultValue = propDef?.defaultValue ?? "";
      updateNodeProps(node.id, { [propName]: defaultValue });
    },
    [updateNodeProps, node.id, node.type]
  );

  // Get current props that are set
  const currentProps = useMemo(() => node.props ?? {}, [node.props]);

  // Filter to only show props that are actually set
  const setProps = useMemo(() => {
    const result: Record<string, PropDefinition[]> = {};
    
    for (const [category, props] of Object.entries(propsByCategory)) {
      const setInCategory = props.filter((p) => p.name in currentProps);
      if (setInCategory.length > 0) {
        result[category] = setInCategory;
      }
    }
    
    return result;
  }, [propsByCategory, currentProps]);

  const categoryLabels: Record<string, string> = {
    content: "Content",
    layout: "Layout",
    style: "Style",
    behavior: "Behavior",
  };

  return (
    <Stack gap="md" p="md">
      {Object.entries(setProps).map(([category, props]) => (
        <Box key={category}>
          <Text size="xs" fw={600} c="dimmed" tt="uppercase" mb="xs">
            {categoryLabels[category] ?? category}
          </Text>
          <Stack gap="xs">
            {props.map((prop) => (
              <PropInput
                key={prop.name}
                prop={prop}
                value={currentProps[prop.name]}
                onChange={(v) => handlePropChange(prop.name, v)}
              />
            ))}
          </Stack>
        </Box>
      ))}

      <Divider />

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
      
      const newNode: PageNode = {
        id: crypto.randomUUID(),
        type,
        props: getDefaultPropsForType(type),
        children: [],
      };
      addNode(selectedNodeId, newNode);
    },
    [addNode, selectedNodeId]
  );

  if (!selectedNode) {
    return (
      <Box h="100%">
        <Box p="md">
          <Text size="sm" c="dimmed" ta="center">
            Select a component to edit its properties
          </Text>
        </Box>
      </Box>
    );
  }

  return (
    <Box h="100%">
      <ScrollArea h="100%">
        <NodeHeader
          node={selectedNode}
          onDelete={handleDelete}
          onAddChild={handleAddChild}
          onUpdateLabel={handleUpdateLabel}
        />
        <PropsEditor node={selectedNode} />
      </ScrollArea>
    </Box>
  );
}
