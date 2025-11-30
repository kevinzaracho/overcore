import {
  Button,
  Group,
  Popover,
  PopoverDropdown,
  PopoverTarget,
  Stack,
  Text,
} from "@mantine/core";
import { modals } from "@mantine/modals";
import { useMutation } from "@tanstack/react-query";
import { useQueryDevices } from "./useQueryDevices";
import type { EasySignInSession } from "@shared/types";
import { IconX } from "@tabler/icons-react";

export function EasySignInRemoveButton({
  easySignIn,
}: {
  easySignIn: EasySignInSession;
}) {
  const { queryDevices } = useQueryDevices();

  const mutationDeleteEasySignIn = useMutation({
    mutationFn: async (easySignInId: string) => {
      const response = await fetch(
        import.meta.env.VITE_API_URL + `/auth/easysignin/delete`,
        {
          method: "POST",
          body: JSON.stringify({ tokenId: easySignInId }),
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
        }
      );

      if (!response.ok) {
        throw new Error("Failed to delete easy sign-in session");
      }

      await queryDevices.refetch();

      modals.updateModal({
        modalId: "manage-easysignin",
        withCloseButton: true,
        closeOnClickOutside: true,
        closeOnEscape: true,
      });
    },
  });

  const handleRemoveClick = async () => {
    modals.updateModal({
      modalId: "manage-easysignin",
      withCloseButton: false,
      closeOnClickOutside: false,
      closeOnEscape: false,
    });

    await mutationDeleteEasySignIn.mutateAsync(easySignIn.id);
  };

  return (
    <Popover
      withArrow
      opened={mutationDeleteEasySignIn.isPending ? true : undefined}
    >
      <PopoverTarget>
        <Button
          variant="light"
          color="red"
          size="xs"
          leftSection={<IconX size={"0.8rem"} strokeWidth={3} />}
        >
          Revoke access
        </Button>
      </PopoverTarget>

      <PopoverDropdown>
        <Stack gap={"xs"} maw={320 / 1.5}>
          <Text size="sm">
            Are you sure you want to remove this Easy Sign-In session?
          </Text>

          <Group justify="end">
            <Button
              size="xs"
              color="red"
              onClick={handleRemoveClick}
              disabled={mutationDeleteEasySignIn.isPending}
              loading={mutationDeleteEasySignIn.isPending}
            >
              Remove
            </Button>
          </Group>
        </Stack>
      </PopoverDropdown>
    </Popover>
  );
}
