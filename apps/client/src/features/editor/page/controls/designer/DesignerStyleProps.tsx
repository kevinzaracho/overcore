/**
 * DesignerStyleProps - Main container for Designer mode
 *
 * Renders all style prop groups using visual, Figma-like controls.
 */

import { Stack } from "@mantine/core";
import { useCallback, useMemo } from "react";
import { DesignerGroupHeader } from "./DesignerGroupHeader";
import { SpacingControls } from "./SpacingControls";
import { SizingControls } from "./SizingControls";
import { PositionControls } from "./PositionControls";
import { DisplayFlexControls } from "./DisplayFlexControls";
import { ColorControls } from "./ColorControls";
import { TypographyControls } from "./TypographyControls";
import { BorderControls } from "./BorderControls";
import { BackgroundControls } from "./BackgroundControls";
import { getComponentStyleDefaults } from "./componentStyleDefaults";

interface DesignerStylePropsProps {
  currentProps: Record<string, unknown>;
  onPropChange: (propName: string, value: unknown) => void;
  componentType?: string;
}

const GROUP_PROPS = {
  spacing: ["m", "mt", "mb", "ml", "mr", "ms", "me", "mx", "my", "p", "pt", "pb", "pl", "pr", "ps", "pe", "px", "py"],
  sizing: ["w", "miw", "maw", "h", "mih", "mah"],
  position: ["pos", "top", "left", "bottom", "right", "inset"],
  display: ["display", "flex"],
  colors: ["bg", "c", "opacity"],
  typography: ["ff", "fz", "fw", "lts", "ta", "lh", "fs", "tt", "td"],
  border: ["bd", "bdrs"],
  background: ["bgsz", "bgp", "bgr", "bga"],
} as const;

function countSetProps(props: Record<string, unknown>, names: readonly string[]): number {
  return names.filter((name) => props[name] !== undefined && props[name] !== "").length;
}

export function DesignerStyleProps({ currentProps, onPropChange, componentType }: DesignerStylePropsProps) {
  const handleChange = useCallback(
    (propName: string, value: unknown) => {
      onPropChange(propName, value);
    },
    [onPropChange]
  );

  const defaults = useMemo(
    () => getComponentStyleDefaults(componentType ?? ""),
    [componentType]
  );

  const counts = useMemo(() => ({
    spacing: countSetProps(currentProps, GROUP_PROPS.spacing),
    sizing: countSetProps(currentProps, GROUP_PROPS.sizing),
    position: countSetProps(currentProps, GROUP_PROPS.position),
    display: countSetProps(currentProps, GROUP_PROPS.display),
    colors: countSetProps(currentProps, GROUP_PROPS.colors),
    typography: countSetProps(currentProps, GROUP_PROPS.typography),
    border: countSetProps(currentProps, GROUP_PROPS.border),
    background: countSetProps(currentProps, GROUP_PROPS.background),
  }), [currentProps]);

  return (
    <Stack gap="sm">
      <DesignerGroupHeader label="Spacing" setCount={counts.spacing} defaultExpanded>
        <SpacingControls props={currentProps} onChange={handleChange} componentType={componentType} />
      </DesignerGroupHeader>

      <DesignerGroupHeader label="Sizing" setCount={counts.sizing} defaultExpanded>
        <SizingControls props={currentProps} onChange={handleChange} defaults={defaults} />
      </DesignerGroupHeader>

      <DesignerGroupHeader label="Layout" setCount={counts.display} defaultExpanded>
        <DisplayFlexControls props={currentProps} onChange={handleChange} defaults={defaults} />
      </DesignerGroupHeader>

      <DesignerGroupHeader label="Typography" setCount={counts.typography} defaultExpanded>
        <TypographyControls props={currentProps} onChange={handleChange} defaults={defaults} />
      </DesignerGroupHeader>

      <DesignerGroupHeader label="Colors" setCount={counts.colors} defaultExpanded>
        <ColorControls props={currentProps} onChange={handleChange} />
      </DesignerGroupHeader>

      <DesignerGroupHeader label="Border" setCount={counts.border} defaultExpanded={counts.border > 0}>
        <BorderControls props={currentProps} onChange={handleChange} />
      </DesignerGroupHeader>

      <DesignerGroupHeader label="Position" setCount={counts.position} defaultExpanded={counts.position > 0}>
        <PositionControls props={currentProps} onChange={handleChange} defaults={defaults} />
      </DesignerGroupHeader>

      <DesignerGroupHeader label="Background" setCount={counts.background} defaultExpanded={counts.background > 0}>
        <BackgroundControls props={currentProps} onChange={handleChange} />
      </DesignerGroupHeader>
    </Stack>
  );
}
