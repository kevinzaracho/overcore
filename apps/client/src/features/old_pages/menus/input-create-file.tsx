import {
  ActionIcon,
  Flex,
  Group,
  RenderTreeNodePayload,
  TextInput,
} from "@mantine/core";
import { getHotkeyHandler } from "@mantine/hooks";
import { notifications } from "@mantine/notifications";
import { IconCheck, IconFilePlus, IconX } from "@tabler/icons-react";
import { nanoid } from "nanoid";
import { Dispatch, SetStateAction, useMemo, useState } from "react";
import { treeUtils } from "../tree-utils";
import { useQueryCurrentSitemap } from "../use-current-sitemap";
import css from "./input-create-file.module.css";

export function InputCreateFile({
  setCreating,
  payload,
}: {
  setCreating: Dispatch<SetStateAction<boolean>>;
  payload?: RenderTreeNodePayload;
}) {
  const [value, setValue] = useState("");

  const { queryCurrentSitemap, mutationCurrentSitemap } =
    useQueryCurrentSitemap();

  const isSimilar = useMemo(() => {
    return treeUtils.searchByLabelSimple(
      queryCurrentSitemap.data ?? [],
      value,
      0.5 // threshold para fuzzy search
    );
  }, [value, queryCurrentSitemap.data]);

  const isExactlySame = useMemo(() => {
    return isSimilar.some(
      (item) =>
        (item.label as string).toLowerCase() === value.trim().toLowerCase()
    );
  }, [isSimilar, value]);

  async function handleCreate() {
    if (!value.trim()) {
      notifications.hide("create-page-error");

      notifications.show({
        id: "create-page-error",
        title: "Page name is required",
        message: "Please enter a valid page name.",
        color: "red",
      });
      return;
    }

    try {
      await mutationCurrentSitemap.mutateAsync(
        treeUtils.addNodeToTree(
          queryCurrentSitemap.data ?? [],
          {
            label: value,
            value: nanoid(),
          },
          payload?.node.value
        )
      );

      setCreating(false);
    } catch (error) {
      notifications.hide("create-page-error");

      notifications.show({
        id: "create-page-error",
        title: "Failed to create page",
        message: error instanceof Error ? error.message : "Unknown error",
        color: "red",
      });
    }
  }

  return (
    <TextInput
      classNames={{
        root: isExactlySame ? undefined : css.inputCreateFileRoot,
      }}
      error={
        isSimilar.length > 0
          ? !isExactlySame
            ? `Similar page${isSimilar.length > 1 ? "s" : ""} already exist: ` +
              isSimilar.map((item) => item.label).join(", ")
            : "That page already exists"
          : false
      }
      value={value}
      onChange={(e) => setValue(e.currentTarget.value)}
      placeholder="File name..."
      h={"auto"}
      py={0}
      autoFocus
      variant="unstyled"
      radius={0}
      px={0}
      size={"auto"}
      leftSection={
        <Flex w={"100%"} ml={"xs"}>
          <IconFilePlus size={"1rem"} />
        </Flex>
      }
      leftSectionPointerEvents="none"
      leftSectionWidth={"auto"}
      onBlur={(e) => {
        if (e.target.value.trim() === "") {
          setCreating(false);
          return;
        }
      }}
      styles={(theme) => {
        return {
          input: {
            fontSize: theme.fontSizes.md,
            paddingLeft: "2.275rem",
          },
          error: {
            marginLeft: "2.4rem",
            marginRight: "2.4rem",
          },
        };
      }}
      onKeyDown={getHotkeyHandler([
        [
          "Enter",
          () => {
            if (
              value.trim() === "" ||
              isExactlySame ||
              queryCurrentSitemap.isPending ||
              mutationCurrentSitemap.isPending
            ) {
              return;
            }

            void handleCreate();
          },
        ],
      ])}
      rightSection={
        <Group gap={"xs"} mr={"xs"}>
          <ActionIcon
            size={"xs"}
            variant="subtle"
            color="red"
            onClick={() => setCreating(false)}
          >
            <IconX size={"1rem"} />
          </ActionIcon>

          <ActionIcon
            size={"xs"}
            variant="subtle"
            color="green"
            disabled={
              value.trim() === "" ||
              isExactlySame ||
              queryCurrentSitemap.isPending ||
              mutationCurrentSitemap.isPending
            }
            onClick={() => {
              void handleCreate();
            }}
          >
            <IconCheck size={"1rem"} />
          </ActionIcon>
        </Group>
      }
      rightSectionWidth={"auto"}
    />
  );
}
