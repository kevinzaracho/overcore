import {
  Button,
  Group,
  RenderTreeNodePayload,
  Stack,
  TextInput,
} from "@mantine/core";
import { Dispatch, SetStateAction, useState } from "react";
import { useQueryCurrentSitemap } from "../use-current-sitemap";
import { notifications } from "@mantine/notifications";
import { treeUtils } from "../tree-utils";
import { getHotkeyHandler } from "@mantine/hooks";

export function RenamePage({
  payload,
  setMenuAction,
}: {
  payload: RenderTreeNodePayload;
  setMenuAction: Dispatch<SetStateAction<false | "confirmDelete" | "rename">>;
}) {
  const { queryCurrentSitemap, mutationCurrentSitemap } =
    useQueryCurrentSitemap();

  const [value, setValue] = useState(String(payload.node.label ?? ""));

  async function handleSubmit() {
    if (!queryCurrentSitemap.data) {
      return null;
    }

    if (!value) {
      notifications.hide("rename-page-error");

      notifications.show({
        id: "rename-page-error",
        title: "Page name is required",
        message: "Please enter a valid page name.",
        color: "red",
      });
      return;
    }

    try {
      await mutationCurrentSitemap.mutateAsync(
        treeUtils.renameNodeInTree(
          queryCurrentSitemap.data,
          payload.node.value,
          value.trim()
        )
      );

      setMenuAction(false);
    } catch (error) {
      notifications.hide("rename-page-error");

      notifications.show({
        id: "rename-page-error",
        title: "Failed to rename page",
        message: error instanceof Error ? error.message : "Unknown error",
        color: "red",
      });
    }
  }

  if (!queryCurrentSitemap.data) {
    return null;
  }

  return (
    <Stack>
      <TextInput
        label="Page name"
        value={value}
        onKeyDown={getHotkeyHandler([
          [
            "Enter",
            () => {
              void handleSubmit();
            },
          ],
        ])}
        onChange={(e) => {
          setValue(e.currentTarget.value);
        }}
        required
        autoFocus
        placeholder="Page Name"
        type="text"
      />

      <Group justify="end" gap={"xs"}>
        <Button variant="default" onClick={() => setMenuAction(false)}>
          Cancel
        </Button>

        <Button
          onClick={() => {
            void handleSubmit();
          }}
        >
          Rename
        </Button>
      </Group>
    </Stack>
  );
}
