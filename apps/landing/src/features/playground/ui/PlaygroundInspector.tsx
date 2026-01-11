/**
 * Playground Inspector
 * 
 * Inspector panel for editing selected node's component props.
 * Only shows component-specific props (not styles/layout).
 */

import {
  ActionIcon,
  Box,
  ColorSwatch,
  Group,
  NumberInput,
  Paper,
  ScrollArea,
  SegmentedControl,
  Select,
  Stack,
  Switch,
  Text,
  Textarea,
  TextInput,
  Tooltip,
  useComputedColorScheme,
} from "@mantine/core";
import {
  IconTrash,
  IconLayoutList,
  IconLayoutColumns,
  IconFocusCentered,
  IconH1,
  IconTextSize,
  IconClick,
  IconForms,
  IconToggleLeft,
  IconBadge,
  IconNote,
  IconSeparator,
  IconAlertCircle,
  IconUser,
  IconProgressCheck,
  IconAdjustmentsHorizontal,
  type Icon as TablerIcon,
} from "@tabler/icons-react";
import { usePlaygroundContext, getPlaygroundComponent, type PlaygroundPropDef } from "../model";

/**
 * Icon map for component types
 */
const iconMap: Record<string, TablerIcon> = {
  Stack: IconLayoutList,
  Group: IconLayoutColumns,
  Center: IconFocusCentered,
  Title: IconH1,
  Text: IconTextSize,
  Button: IconClick,
  TextInput: IconForms,
  Switch: IconToggleLeft,
  Badge: IconBadge,
  Paper: IconNote,
  Divider: IconSeparator,
  Alert: IconAlertCircle,
  Avatar: IconUser,
  Progress: IconProgressCheck,
  Slider: IconAdjustmentsHorizontal,
};

/**
 * Color options with actual colors for swatches
 */
const colorSwatches: Record<string, string> = {
  blue: "#228be6",
  red: "#fa5252",
  green: "#40c057",
  yellow: "#fab005",
  orange: "#fd7e14",
  teal: "#12b886",
  cyan: "#15aabf",
  grape: "#be4bdb",
  pink: "#e64980",
  violet: "#7950f2",
  indigo: "#4c6ef5",
  gray: "#868e96",
};

interface PropControlProps {
  prop: PlaygroundPropDef;
  value: unknown;
  onChange: (value: unknown) => void;
}

function PropControl({ prop, value, onChange }: PropControlProps) {
  switch (prop.type) {
    case "string":
    case "children":
      return (
        <Stack gap={4}>
          <Text size="xs" fw={500}>{prop.label}</Text>
          {prop.type === "children" ? (
            <Textarea
              size="xs"
              value={String(value ?? "")}
              onChange={(e) => onChange(e.currentTarget.value)}
              autosize
              minRows={1}
              maxRows={4}
            />
          ) : (
            <TextInput
              size="xs"
              value={String(value ?? "")}
              onChange={(e) => onChange(e.currentTarget.value)}
            />
          )}
        </Stack>
      );

    case "number":
      return (
        <Stack gap={4}>
          <Text size="xs" fw={500}>{prop.label}</Text>
          <NumberInput
            size="xs"
            value={typeof value === "number" ? value : undefined}
            onChange={(v) => onChange(v)}
            allowDecimal={false}
          />
        </Stack>
      );

    case "boolean":
      return (
        <Group justify="space-between">
          <Text size="xs" fw={500}>{prop.label}</Text>
          <Switch
            size="xs"
            checked={Boolean(value)}
            onChange={(e) => onChange(e.currentTarget.checked)}
          />
        </Group>
      );

    case "select":
    case "size":
    case "spacing":
      // Special handling for numeric props like "order"
      const handleSelectChange = (v: string | null) => {
        if (prop.name === "order" && v) {
          onChange(Number(v));
        } else {
          onChange(v);
        }
      };
      
      if (prop.options && prop.options.length <= 6) {
        return (
          <Stack gap={4}>
            <Text size="xs" fw={500}>{prop.label}</Text>
            <SegmentedControl
              size="xs"
              fullWidth
              data={prop.options}
              value={String(value ?? "")}
              onChange={handleSelectChange}
            />
          </Stack>
        );
      }
      return (
        <Stack gap={4}>
          <Text size="xs" fw={500}>{prop.label}</Text>
          <Select
            size="xs"
            data={prop.options ?? []}
            value={String(value ?? "")}
            onChange={handleSelectChange}
            clearable
          />
        </Stack>
      );

    case "color":
      return (
        <Stack gap={4}>
          <Text size="xs" fw={500}>{prop.label}</Text>
          <Group gap="xs">
            {prop.options?.map((opt) => (
              <Tooltip key={opt.value} label={opt.label}>
                <ColorSwatch
                  color={colorSwatches[opt.value] ?? opt.value}
                  size={24}
                  radius="sm"
                  style={{ 
                    cursor: "pointer",
                    border: value === opt.value 
                      ? "2px solid var(--mantine-color-blue-5)" 
                      : "2px solid transparent",
                  }}
                  onClick={() => onChange(opt.value)}
                />
              </Tooltip>
            ))}
          </Group>
        </Stack>
      );

    default:
      return null;
  }
}

export function PlaygroundInspector() {
  const { selectedNodeId, getSelectedNode, updateNodeProp, deleteNode } = usePlaygroundContext();
  const selectedNode = getSelectedNode();
  const scheme = useComputedColorScheme();

  if (!selectedNode) {
    return (
      <Paper h="100%" radius={0} bg={scheme === "light" ? "gray.1" : "dark.8"} style={{ borderLeft: "1px solid var(--mantine-color-default-border)" }}>
        <Box p="lg" h="100%">
          <Stack align="center" justify="center" h="100%" gap="sm">
            <Text c="dimmed" size="sm" ta="center">
              Select a component to edit its properties
            </Text>
          </Stack>
        </Box>
      </Paper>
    );
  }

  const componentDef = getPlaygroundComponent(selectedNode.type);
  const Icon = iconMap[selectedNode.type] ?? IconNote;

  return (
    <Paper h="100%" radius={0} bg={scheme === "light" ? "gray.1" : "dark.8"} style={{ borderLeft: "1px solid var(--mantine-color-default-border)" }}>
      <Stack gap={0} h="100%">
        {/* Header */}
        <Group justify="space-between" p="sm" style={{ borderBottom: "1px solid var(--mantine-color-default-border)" }}>
          <Group gap="xs">
            <Icon size={18} stroke={1.5} />
            <Text size="sm" fw={600}>{selectedNode.type}</Text>
          </Group>
          <Tooltip label="Delete component">
            <ActionIcon variant="subtle" color="red" size="sm" onClick={() => deleteNode(selectedNode.id)}>
              <IconTrash size={16} />
            </ActionIcon>
          </Tooltip>
        </Group>

        {/* Props */}
        <ScrollArea flex={1} type="auto">
          <Box p="sm">
            {componentDef?.props && componentDef.props.length > 0 ? (
              <Stack gap="md">
                {componentDef.props.map((prop) => (
                  <PropControl
                    key={prop.name}
                    prop={prop}
                    value={selectedNode.props?.[prop.name]}
                    onChange={(v) => {
                      if (selectedNodeId) {
                        updateNodeProp(selectedNodeId, prop.name, v);
                      }
                    }}
                  />
                ))}
              </Stack>
            ) : (
              <Text size="sm" c="dimmed" ta="center">
                No editable properties
              </Text>
            )}
          </Box>
        </ScrollArea>

        {/* Footer */}
        <Box p="sm" style={{ borderTop: "1px solid var(--mantine-color-default-border)" }}>
          <Text size="xs" c="dimmed" ta="center">
            Component props only
          </Text>
        </Box>
      </Stack>
    </Paper>
  );
}
