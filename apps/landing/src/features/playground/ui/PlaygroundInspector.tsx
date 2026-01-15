/**
 * Playground Inspector
 *
 * Inspector panel for editing selected node's component props.
 * Uses popover-based controls similar to the main editor.
 */

import { useState, useMemo } from "react";
import {
  ActionIcon,
  Box,
  Button,
  ColorSwatch,
  DEFAULT_THEME,
  Group,
  NumberInput,
  Paper,
  Popover,
  ScrollArea,
  SegmentedControl,
  Stack,
  Switch,
  Text,
  Textarea,
  TextInput,
  Tooltip,
  useComputedColorScheme,
  useMantineTheme,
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
import {
  usePlaygroundContext,
  getPlaygroundComponent,
  type PlaygroundPropDef,
} from "../model";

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

const SIZE_OPTIONS = ["xs", "sm", "md", "lg", "xl"];
const SPACING_OPTIONS = ["0", "xs", "sm", "md", "lg", "xl"];

// ============================================================================
// Size Prop Control (Popover with theme sizes + custom input)
// ============================================================================
interface SizePropControlProps {
  label: string;
  value: string | undefined;
  onChange: (value: string | undefined) => void;
  options?: string[];
}

function SizePropControl({
  label,
  value,
  onChange,
  options = SIZE_OPTIONS,
}: SizePropControlProps) {
  const [opened, setOpened] = useState(false);
  const [localValue, setLocalValue] = useState("");
  const [customInput, setCustomInput] = useState("");

  const handleOpen = (isOpen: boolean) => {
    setOpened(isOpen);
    if (isOpen) {
      setLocalValue(value ?? "");
      setCustomInput(value ?? "");
    }
  };

  const handleApply = () => {
    onChange(localValue || undefined);
    setOpened(false);
  };

  const handleClear = () => {
    onChange(undefined);
    setOpened(false);
  };

  const handlePresetClick = (preset: string) => {
    setLocalValue(preset);
    setCustomInput(preset);
  };

  const handleCustomChange = (val: string) => {
    setCustomInput(val);
    setLocalValue(val);
  };

  const hasChanges = localValue !== (value ?? "");
  const isSelected = (val: string) => localValue === val;
  const displayValue = value ?? "–";

  return (
    <Group justify="space-between" wrap="nowrap">
      <Text size="sm">{label}</Text>
      <Popover opened={opened} onChange={handleOpen} position="left" withArrow>
        <Popover.Target>
          <Button
            size="xs"
            variant="default"
            onClick={() => setOpened((o) => !o)}
          >
            {displayValue}
          </Button>
        </Popover.Target>
        <Popover.Dropdown>
          <Stack gap="sm">
            <Box>
              <Text size="xs" c="dimmed" mb="xs">
                Theme Sizes
              </Text>
              <Group gap="xs" wrap="nowrap">
                {options.map((size) => (
                  <Button
                    key={size}
                    size="xs"
                    variant={isSelected(size) ? "filled" : "default"}
                    onClick={() => handlePresetClick(size)}
                  >
                    {size}
                  </Button>
                ))}
              </Group>
            </Box>
            <Box>
              <Text size="xs" c="dimmed" mb="xs">
                Custom Value
              </Text>
              <TextInput
                size="xs"
                placeholder="e.g. 10px, 2rem"
                value={customInput}
                onChange={(e) => handleCustomChange(e.currentTarget.value)}
              />
            </Box>
            <Group justify="space-between">
              <Button
                variant="subtle"
                color="red"
                size="xs"
                onClick={handleClear}
              >
                Clear
              </Button>
              <Button size="xs" onClick={handleApply} disabled={!hasChanges}>
                Apply
              </Button>
            </Group>
          </Stack>
        </Popover.Dropdown>
      </Popover>
    </Group>
  );
}

// ============================================================================
// Spacing Prop Control (Similar to Size but with spacing options)
// ============================================================================
interface SpacingPropControlProps {
  label: string;
  value: string | undefined;
  onChange: (value: string | undefined) => void;
}

function SpacingPropControl({
  label,
  value,
  onChange,
}: SpacingPropControlProps) {
  const [opened, setOpened] = useState(false);
  const [localValue, setLocalValue] = useState("");
  const [customInput, setCustomInput] = useState("");

  const handleOpen = (isOpen: boolean) => {
    setOpened(isOpen);
    if (isOpen) {
      setLocalValue(value ?? "");
      setCustomInput(value ?? "");
    }
  };

  const handleApply = () => {
    onChange(localValue || undefined);
    setOpened(false);
  };

  const handleClear = () => {
    onChange(undefined);
    setOpened(false);
  };

  const handlePresetClick = (preset: string) => {
    setLocalValue(preset);
    setCustomInput(preset);
  };

  const handleCustomChange = (val: string) => {
    setCustomInput(val);
    setLocalValue(val);
  };

  const hasChanges = localValue !== (value ?? "");
  const isSelected = (val: string) => localValue === val;
  const displayValue = value ?? "–";

  return (
    <Group justify="space-between" wrap="nowrap">
      <Text size="sm">{label}</Text>
      <Popover opened={opened} onChange={handleOpen} position="left" withArrow>
        <Popover.Target>
          <Button
            size="xs"
            variant="default"
            onClick={() => setOpened((o) => !o)}
          >
            {displayValue}
          </Button>
        </Popover.Target>
        <Popover.Dropdown>
          <Stack gap="sm">
            <Box>
              <Text size="xs" c="dimmed" mb="xs">
                Theme Spacing
              </Text>
              <Group gap="xs" wrap="nowrap">
                {SPACING_OPTIONS.map((spacing) => (
                  <Button
                    key={spacing}
                    size="xs"
                    variant={isSelected(spacing) ? "filled" : "default"}
                    onClick={() => handlePresetClick(spacing)}
                  >
                    {spacing}
                  </Button>
                ))}
              </Group>
            </Box>
            <Box>
              <Text size="xs" c="dimmed" mb="xs">
                Custom Value
              </Text>
              <TextInput
                size="xs"
                placeholder="e.g. 10px, 2rem"
                value={customInput}
                onChange={(e) => handleCustomChange(e.currentTarget.value)}
              />
            </Box>
            <Group justify="space-between">
              <Button
                variant="subtle"
                color="red"
                size="xs"
                onClick={handleClear}
              >
                Clear
              </Button>
              <Button size="xs" onClick={handleApply} disabled={!hasChanges}>
                Apply
              </Button>
            </Group>
          </Stack>
        </Popover.Dropdown>
      </Popover>
    </Group>
  );
}

// ============================================================================
// Color Prop Control (Popover with theme colors grid + custom input)
// ============================================================================
interface ColorPropControlProps {
  label: string;
  value: string | undefined;
  onChange: (value: string | undefined) => void;
}

const SHADE_INDICES = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

function ColorPropControl({ label, value, onChange }: ColorPropControlProps) {
  const theme = useMantineTheme();
  const [opened, setOpened] = useState(false);
  const [localColor, setLocalColor] = useState<string | null>(null);
  const [customInput, setCustomInput] = useState("");

  const colors = theme.colors ?? DEFAULT_THEME.colors;
  const primaryShade =
    typeof theme.primaryShade === "number" ? theme.primaryShade : 6;

  const parsedColor = useMemo(() => {
    const colorValue = localColor ?? value;
    if (!colorValue) return null;

    const dotMatch = colorValue.match(/^([a-zA-Z]+)\.(\d)$/);
    if (dotMatch) {
      const [, baseColor, shadeStr] = dotMatch;
      const shade = parseInt(shadeStr, 10);
      if (colors[baseColor] && shade >= 0 && shade <= 9) {
        return { baseColor, shade, isThemeColor: true };
      }
    }

    if (colors[colorValue]) {
      return { baseColor: colorValue, shade: primaryShade, isThemeColor: true };
    }

    return {
      baseColor: null,
      shade: null,
      isThemeColor: false,
      customValue: colorValue,
    };
  }, [localColor, value, colors, primaryShade]);

  const handleOpen = (isOpen: boolean) => {
    setOpened(isOpen);
    if (isOpen) {
      setLocalColor(value ?? null);
      setCustomInput(value ?? "");
    } else {
      setLocalColor(null);
      setCustomInput("");
    }
  };

  const handleApply = () => {
    if (localColor !== null) {
      onChange(localColor);
    }
    setOpened(false);
  };

  const handleClear = () => {
    onChange(undefined);
    setLocalColor(null);
    setCustomInput("");
    setOpened(false);
  };

  const handleColorSelect = (colorKey: string) => {
    const currentShade = parsedColor?.shade;
    let newColor: string;
    if (
      currentShade !== null &&
      currentShade !== undefined &&
      currentShade !== primaryShade
    ) {
      newColor = `${colorKey}.${currentShade}`;
    } else {
      newColor = colorKey;
    }
    setLocalColor(newColor);
    setCustomInput(newColor);
  };

  const handleShadeSelect = (shade: number) => {
    if (!parsedColor?.baseColor) return;
    let newColor: string;
    if (shade === primaryShade) {
      newColor = parsedColor.baseColor;
    } else {
      newColor = `${parsedColor.baseColor}.${shade}`;
    }
    setLocalColor(newColor);
    setCustomInput(newColor);
  };

  const handleCustomChange = (val: string) => {
    setCustomInput(val);
    setLocalColor(val || null);
  };

  const selectedColor = localColor ?? value;
  const hasChanges = localColor !== null && localColor !== (value ?? null);

  const displayColor = useMemo(() => {
    if (!selectedColor) return undefined;
    if (parsedColor?.isThemeColor && parsedColor.baseColor) {
      const shade = parsedColor.shade ?? primaryShade;
      return colors[parsedColor.baseColor]?.[shade];
    }
    return selectedColor;
  }, [selectedColor, parsedColor, colors, primaryShade]);

  return (
    <Group justify="space-between" wrap="nowrap">
      <Text size="sm">{label}</Text>
      <Popover opened={opened} onChange={handleOpen} position="left" withArrow>
        <Popover.Target>
          <Button
            size="xs"
            variant="default"
            onClick={() => setOpened((o) => !o)}
            leftSection={
              displayColor ? (
                <ColorSwatch color={displayColor} size="1rem" />
              ) : null
            }
          >
            {value || "–"}
          </Button>
        </Popover.Target>
        <Popover.Dropdown>
          <Stack gap="sm">
            <Box>
              <Text size="xs" c="dimmed" mb="xs">
                Theme Colors
              </Text>
              <Box
                display="grid"
                style={{ gridTemplateColumns: "repeat(5, 1fr)", gap: "0.5rem" }}
              >
                {Object.keys(colors).map((colorKey) => {
                  const colorValue = colors[colorKey]?.[primaryShade];
                  if (!colorValue) return null;
                  const isSelected = parsedColor?.baseColor === colorKey;
                  return (
                    <ActionIcon
                      key={colorKey}
                      variant="transparent"
                      size="lg"
                      onClick={() => handleColorSelect(colorKey)}
                      style={{
                        outline: isSelected
                          ? `2px solid ${colorValue}`
                          : undefined,
                        outlineOffset: isSelected ? "2px" : undefined,
                        borderRadius: "var(--mantine-radius-sm)",
                      }}
                    >
                      <ColorSwatch size="1.25rem" color={colorValue} />
                    </ActionIcon>
                  );
                })}
              </Box>
            </Box>

            {parsedColor?.isThemeColor && parsedColor.baseColor && (
              <Box>
                <Text size="xs" c="dimmed" mb="xs">
                  Shade
                </Text>
                <Box
                  display="grid"
                  style={{
                    gridTemplateColumns: "repeat(10, 1fr)",
                    gap: "0.25rem",
                  }}
                >
                  {SHADE_INDICES.map((shade) => {
                    const shadeColor = colors[parsedColor.baseColor!]?.[shade];
                    if (!shadeColor) return null;
                    const isSelected = parsedColor.shade === shade;
                    return (
                      <ActionIcon
                        key={shade}
                        variant="transparent"
                        size="sm"
                        onClick={() => handleShadeSelect(shade)}
                        style={{
                          outline: isSelected
                            ? `2px solid ${shadeColor}`
                            : undefined,
                          outlineOffset: isSelected ? "1px" : undefined,
                          borderRadius: "var(--mantine-radius-xs)",
                        }}
                      >
                        <ColorSwatch size="1rem" color={shadeColor} />
                      </ActionIcon>
                    );
                  })}
                </Box>
              </Box>
            )}

            <Box>
              <Text size="xs" c="dimmed" mb="xs">
                Custom Color
              </Text>
              <TextInput
                size="xs"
                placeholder="e.g. #ff0000, rgb(255,0,0)"
                value={customInput}
                onChange={(e) => handleCustomChange(e.currentTarget.value)}
              />
            </Box>

            <Group justify="space-between">
              <Button
                variant="subtle"
                color="red"
                size="xs"
                onClick={handleClear}
                disabled={!value && !localColor}
              >
                Clear
              </Button>
              <Button size="xs" onClick={handleApply} disabled={!hasChanges}>
                Apply
              </Button>
            </Group>
          </Stack>
        </Popover.Dropdown>
      </Popover>
    </Group>
  );
}

// ============================================================================
// Variant Prop Control (Popover with segmented control)
// ============================================================================
interface VariantPropControlProps {
  label: string;
  value: string | undefined;
  onChange: (value: string | undefined) => void;
  options: { value: string; label: string }[];
}

function VariantPropControl({
  label,
  value,
  onChange,
  options,
}: VariantPropControlProps) {
  const [opened, setOpened] = useState(false);

  const handleSelect = (val: string) => {
    onChange(val);
    setOpened(false);
  };

  const handleClear = () => {
    onChange(undefined);
    setOpened(false);
  };

  const currentLabel = value
    ? (options.find((o) => o.value === value)?.label ?? value)
    : "–";

  return (
    <Group justify="space-between" wrap="nowrap">
      <Text size="sm">{label}</Text>
      <Popover opened={opened} onChange={setOpened} position="left" withArrow>
        <Popover.Target>
          <Button
            size="xs"
            variant="default"
            onClick={() => setOpened((o) => !o)}
          >
            {currentLabel}
          </Button>
        </Popover.Target>
        <Popover.Dropdown p="xs">
          <Stack gap={4}>
            {options.map((opt) => (
              <Button
                key={opt.value}
                size="xs"
                variant={value === opt.value ? "filled" : "default"}
                justify="flex-start"
                fullWidth
                onClick={() => handleSelect(opt.value)}
              >
                {opt.label}
              </Button>
            ))}
            {value && (
              <Button
                variant="subtle"
                color="red"
                size="xs"
                justify="flex-start"
                fullWidth
                onClick={handleClear}
              >
                Clear
              </Button>
            )}
          </Stack>
        </Popover.Dropdown>
      </Popover>
    </Group>
  );
}

// ============================================================================
// Select Prop Control (Popover with segmented control for select options)
// ============================================================================
interface SelectPropControlProps {
  label: string;
  value: string | undefined;
  onChange: (value: string | undefined) => void;
  options: { value: string; label: string }[];
  /** Special handling for numeric values like "order" */
  numericValue?: boolean;
}

function SelectPropControl({
  label,
  value,
  onChange,
  options,
  numericValue,
}: SelectPropControlProps) {
  const [opened, setOpened] = useState(false);
  const [localValue, setLocalValue] = useState("");

  const handleOpen = (isOpen: boolean) => {
    setOpened(isOpen);
    if (isOpen) {
      setLocalValue(value !== undefined ? String(value) : "");
    }
  };

  const handleApply = () => {
    if (numericValue && localValue) {
      // For numeric props like "order", convert but keep as string for the callback
      // The parent component handles the actual numeric conversion
      onChange(localValue);
    } else {
      onChange(localValue || undefined);
    }
    setOpened(false);
  };

  const handleClear = () => {
    onChange(undefined);
    setOpened(false);
  };

  const hasChanges = localValue !== (value !== undefined ? String(value) : "");
  const currentLabel =
    value !== undefined
      ? (options.find((o) => o.value === String(value))?.label ?? String(value))
      : "–";

  return (
    <Group justify="space-between" wrap="nowrap">
      <Text size="sm">{label}</Text>
      <Popover opened={opened} onChange={handleOpen} position="left" withArrow>
        <Popover.Target>
          <Button
            size="xs"
            variant="default"
            onClick={() => setOpened((o) => !o)}
          >
            {currentLabel}
          </Button>
        </Popover.Target>
        <Popover.Dropdown>
          <Stack gap="sm">
            <SegmentedControl
              size="xs"
              value={localValue}
              onChange={setLocalValue}
              data={options}
              fullWidth
            />
            <Group justify="space-between">
              <Button
                variant="subtle"
                color="red"
                size="xs"
                onClick={handleClear}
              >
                Clear
              </Button>
              <Button size="xs" onClick={handleApply} disabled={!hasChanges}>
                Apply
              </Button>
            </Group>
          </Stack>
        </Popover.Dropdown>
      </Popover>
    </Group>
  );
}

// ============================================================================
// Main PropControl - Dispatches to specific control based on prop type
// ============================================================================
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
          <Text size="sm">{prop.label}</Text>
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
        <Group justify="space-between" wrap="nowrap">
          <Text size="sm">{prop.label}</Text>
          <NumberInput
            size="xs"
            value={typeof value === "number" ? value : undefined}
            onChange={(v) => onChange(v)}
            allowDecimal={false}
            w={80}
          />
        </Group>
      );

    case "boolean":
      return (
        <Group justify="space-between" wrap="nowrap">
          <Text size="sm">{prop.label}</Text>
          <Switch
            size="xs"
            checked={Boolean(value)}
            onChange={(e) => onChange(e.currentTarget.checked)}
          />
        </Group>
      );

    case "size":
      return (
        <SizePropControl
          label={prop.label}
          value={value as string | undefined}
          onChange={onChange as (v: string | undefined) => void}
        />
      );

    case "spacing":
      return (
        <SpacingPropControl
          label={prop.label}
          value={value as string | undefined}
          onChange={onChange as (v: string | undefined) => void}
        />
      );

    case "color":
      return (
        <ColorPropControl
          label={prop.label}
          value={value as string | undefined}
          onChange={onChange as (v: string | undefined) => void}
        />
      );

    case "variant":
      return (
        <VariantPropControl
          label={prop.label}
          value={value as string | undefined}
          onChange={onChange as (v: string | undefined) => void}
          options={prop.options ?? []}
        />
      );

    case "select":
      return (
        <SelectPropControl
          label={prop.label}
          value={value as string | undefined}
          onChange={onChange as (v: string | undefined) => void}
          options={prop.options ?? []}
          numericValue={prop.name === "order"}
        />
      );

    default:
      return null;
  }
}

// ============================================================================
// Main Inspector Component
// ============================================================================
export function PlaygroundInspector() {
  const { selectedNodeId, getSelectedNode, updateNodeProp, deleteNode } =
    usePlaygroundContext();
  const selectedNode = getSelectedNode();
  const scheme = useComputedColorScheme();

  if (!selectedNode) {
    return (
      <Paper
        h="100%"
        radius={0}
        bg={scheme === "light" ? "gray.1" : "dark.8"}
        style={{ borderLeft: "1px solid var(--mantine-color-default-border)" }}
      >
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
    <Paper
      h="100%"
      radius={0}
      bg={scheme === "light" ? "gray.1" : "dark.8"}
      style={{ borderLeft: "1px solid var(--mantine-color-default-border)" }}
    >
      <Stack gap={0} h="100%">
        {/* Header */}
        <Group
          justify="space-between"
          p="sm"
          style={{
            borderBottom: "1px solid var(--mantine-color-default-border)",
          }}
        >
          <Group gap="xs">
            <Icon size={18} stroke={1.5} />
            <Text size="sm" fw={600}>
              {selectedNode.type}
            </Text>
          </Group>
          <Tooltip label="Delete component">
            <ActionIcon
              variant="subtle"
              color="red"
              size="sm"
              onClick={() => deleteNode(selectedNode.id)}
            >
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
        <Box
          p="sm"
          style={{ borderTop: "1px solid var(--mantine-color-default-border)" }}
        >
          <Text size="xs" c="dimmed" ta="center">
            Component props only
          </Text>
        </Box>
      </Stack>
    </Paper>
  );
}
