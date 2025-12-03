import { ActionIcon, Badge, Group, Tooltip } from "@mantine/core";
import {
  IconArrowsHorizontal,
  IconArrowsVertical,
  IconGridDots,
  IconSquare,
  IconSquareOff,
} from "@tabler/icons-react";
import useOutline from "@components/outline/outline";
import { ColorSchemeMenu } from "./color-scheme-menu";

export function SidebarFooter({
  rect,
}: {
  rect: Omit<DOMRectReadOnly, "toJSON">;
}) {
  return (
    <Group justify="center" py={"xs"}>
      <Group>
        <OutlineToggler />

        <ColorSchemeMenu />
      </Group>

      <BadgeSizes rect={rect} />
    </Group>
  );
}

function OutlineToggler() {
  const { outline, setOutline } = useOutline();

  return (
    <Tooltip label="Global outline">
      <ActionIcon
        variant="subtle"
        color="default"
        onClick={() => {
          setOutline((prev) => !prev);
        }}
      >
        {outline ? <IconSquare size={"1.25rem"} /> : null}

        {!outline ? <IconSquareOff size={"1.25rem"} /> : null}
      </ActionIcon>
    </Tooltip>
  );
}

const getDevicePixelRatio = () =>
  typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1;

function formatSize(value: number, dpr = getDevicePixelRatio()): string {
  const precision = Math.ceil(Math.log10(dpr));
  const decimals = Math.min(precision, 2);

  return value.toFixed(decimals).replace(/\.?0+$/, "");
}

function BadgeSizes({ rect }: { rect: Omit<DOMRectReadOnly, "toJSON"> }) {
  const dpr = getDevicePixelRatio();

  return (
    <Group gap={"xs"}>
      <Tooltip label="Width">
        <Badge
          radius={"xs"}
          leftSection={<IconArrowsHorizontal size={12} />}
          variant="default"
          color="blue"
        >
          {formatSize(rect.width, dpr)}
        </Badge>
      </Tooltip>

      <Tooltip label="Height">
        <Badge
          radius={"xs"}
          leftSection={<IconArrowsVertical size={12} />}
          variant="default"
          color="blue"
        >
          {formatSize(rect.height, dpr)}
        </Badge>
      </Tooltip>

      <Tooltip label="Device pixel ratio">
        <Badge
          radius={"xs"}
          leftSection={<IconGridDots size={12} />}
          variant="default"
          color="blue"
        >
          {formatSize(dpr, dpr)}x
        </Badge>
      </Tooltip>
    </Group>
  );
}
