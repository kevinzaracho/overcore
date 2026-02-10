import { ActionIcon, Badge, Group, Tooltip } from "@mantine/core";
import {
  IconArrowsHorizontal,
  IconArrowsVertical,
  IconGridDots,
  IconSquare,
  IconSquareOff,
} from "@tabler/icons-react";
import { useTranslation } from "react-i18next";
import { useOutline } from "@components/outline/outline";
import { ColorSchemeMenu } from "./ColorSchemeMenu";
import { usePageEditorStore } from "@features/pages/store/pageEditorStore";
import { ViewportMenuButton } from "@features/editor/page/iframe/ViewportMenuButton";
import { VIEWPORT_PRESETS } from "@features/editor/page/iframe/viewport-presets";

export function SidebarFooter({
  rect,
}: {
  rect: Omit<DOMRectReadOnly, "toJSON">;
}) {
  return (
    <Group justify="center" py={"xs"}>
      <Group>
        <OutlineToggler />

        <ViewportMenuButton />

        <ColorSchemeMenu />
      </Group>

      <BadgeSizes rect={rect} />
    </Group>
  );
}

function OutlineToggler() {
  const { t } = useTranslation("common");
  const { outline, setOutline } = useOutline();

  return (
    <Tooltip label={t("globalOutline")}>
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
  const { t } = useTranslation("common");
  const dpr = getDevicePixelRatio();
  const canvasSize = usePageEditorStore((s) => s.canvasSize);
  const viewportIndex = usePageEditorStore((s) => s.viewportIndex);

  // Prefer canvasSize from iframe, then viewport preset width, then container rect
  const presetWidth = VIEWPORT_PRESETS[viewportIndex]?.width;
  const displayWidth = canvasSize?.width ?? presetWidth ?? rect.width;
  const displayHeight = canvasSize?.height ?? rect.height;

  return (
    <Group gap={"xs"}>
      <Tooltip label={t("width")}>
        <Badge
          radius={"xs"}
          leftSection={<IconArrowsHorizontal size={12} />}
          variant="default"
          color="blue"
        >
          {formatSize(displayWidth, dpr)}
        </Badge>
      </Tooltip>

      <Tooltip label={t("height")}>
        <Badge
          radius={"xs"}
          leftSection={<IconArrowsVertical size={12} />}
          variant="default"
          color="blue"
        >
          {formatSize(displayHeight, dpr)}
        </Badge>
      </Tooltip>

      <Tooltip label={t("devicePixelRatio")}>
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
