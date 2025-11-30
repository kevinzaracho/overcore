import {
  Button,
  Group,
  RenderTreeNodePayload,
  Stack,
  Text,
} from "@mantine/core";
import { Dispatch, SetStateAction } from "react";
import { useQueryCurrentSitemap } from "../use-current-sitemap";
import { treeUtils } from "../tree-utils";
import { notifications } from "@mantine/notifications";

export function DeletePage({
  payload,
  setMenuAction,
}: {
  payload: RenderTreeNodePayload;
  setMenuAction: Dispatch<SetStateAction<false | "confirmDelete" | "rename">>;
}) {
  const { queryCurrentSitemap, mutationCurrentSitemap } =
    useQueryCurrentSitemap();

  async function handleSubmit() {
    if (!queryCurrentSitemap.data) {
      return null;
    }

    try {
      await mutationCurrentSitemap.mutateAsync(
        treeUtils.deleteNodeFromTree(
          queryCurrentSitemap.data,
          payload.node.value
        )
      );

      setMenuAction(false);
    } catch (error) {
      notifications.hide("delete-page-error");

      notifications.show({
        id: "delete-page-error",
        title: "Failed to delete page",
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
      <Text>Are you sure?</Text>

      <Group justify="end" gap={"xs"}>
        <Button variant="default" onClick={() => setMenuAction(false)}>
          Cancel
        </Button>

        <Button
          color="red"
          onClick={() => {
            void handleSubmit();
          }}
        >
          Delete
        </Button>
      </Group>
    </Stack>
  );
}
