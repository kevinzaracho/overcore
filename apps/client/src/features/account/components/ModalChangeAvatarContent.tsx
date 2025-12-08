import {
  Alert,
  Avatar,
  Box,
  Button,
  Center,
  Group,
  LoadingOverlay,
  Popover,
  PopoverDropdown,
  PopoverTarget,
  Stack,
  Text,
} from "@mantine/core";
import { Dropzone, IMAGE_MIME_TYPE } from "@mantine/dropzone";
import { notifications } from "@mantine/notifications";
import { IconUpload, IconUserX, IconX } from "@tabler/icons-react";
import { useMutation } from "@tanstack/react-query";
import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useQuerySessionUser } from "@components/layout/sidebar/useQuerySessionUser";
import { apiUpload, ApiClientError } from "@lib/api/api-client";

export function ModalChangeAvatarContent() {
  const { t } = useTranslation("account");
  const { querySessionUser } = useQuerySessionUser();

  const openRef = useRef<() => void>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const previewUrlRef = useRef<string | null>(null);

  const resetPreview = useCallback(() => {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }

    setPreviewUrl(null);
  }, []);

  const setPreviewFromFile = useCallback((file: File) => {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
    }

    const nextPreview = URL.createObjectURL(file);
    previewUrlRef.current = nextPreview;
    setPreviewUrl(nextPreview);
  }, []);

  useEffect(() => () => resetPreview(), [resetPreview]);

  const mutationUploadAvatar = useMutation({
    mutationKey: ["upload-avatar"],
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append("avatar", file);

      await apiUpload("/user/avatar", formData);

      notifications.show({
        title: t("success"),
        message: t("avatarUpdated"),
        color: "green",
      });

      await querySessionUser.refetch();
    },
    onSuccess: () => {
      // Reset preview after successful upload and refetch
      resetPreview();
    },
    onError: (error) => {
      const message = error instanceof ApiClientError 
        ? error.message 
        : "Failed to upload avatar";
      
      notifications.show({
        title: t("error"),
        message,
        color: "red",
      });
    },
  });

  const maxSize = 5 * 1024 ** 2;
  const maxSizeLabel = (maxSize / 1024 / 1024).toFixed(1);
  const isBusy =
    mutationUploadAvatar.isPending || querySessionUser.isRefetching;
  const avatarSrc = previewUrl ?? querySessionUser.data?.avatarUrl ?? undefined;

  return (
    <>
      <Stack>
        <Center>
          <Box pos="relative">
            <LoadingOverlay
              visible={isBusy}
              zIndex={5}
              overlayProps={{ blur: 2, radius: "50%" }}
              data-testid="avatar-loading-overlay"
            />

            <Dropzone
              radius={"100%"}
              loading={isBusy}
              disabled={isBusy}
              openRef={openRef}
              maxSize={maxSize}
              accept={IMAGE_MIME_TYPE}
              onDrop={(files) => {
                if (isBusy) {
                  return;
                }

                const file = files[0];

                if (!file) {
                  return;
                }

                setPreviewFromFile(file);
                void mutationUploadAvatar.mutateAsync(file);
              }}
              maxFiles={1}
              multiple={false}
              onReject={(fileRejections) => {
                notifications.hide("change-avatar-upload-error");

                const rejectionMessage =
                  fileRejections[0]?.errors[0]?.message ??
                  "The selected file is not allowed.";

                notifications.show({
                  id: "change-avatar-upload-error",
                  title: t("uploadError"),
                  message: rejectionMessage,
                  color: "red",
                });
              }}
            >
              <Dropzone.Accept>
                <Popover opened>
                  <PopoverTarget>
                    <Avatar variant="gradient" size={32 * 3}>
                      <IconUpload size={"2rem"} />
                    </Avatar>
                  </PopoverTarget>

                  <PopoverDropdown>
                    <Alert title={t("ready")} color="green">
                      {t("releaseToUpload")}
                    </Alert>
                  </PopoverDropdown>
                </Popover>
              </Dropzone.Accept>
              <Dropzone.Reject>
                <Popover opened>
                  <PopoverTarget>
                    <Avatar variant="filled" size={32 * 3} color="red">
                      <IconX size={"2rem"} />
                    </Avatar>
                  </PopoverTarget>

                  <PopoverDropdown>
                    <Alert title={t("oops")} color="red">
                      {t("fileNotAllowed")}
                    </Alert>
                  </PopoverDropdown>
                </Popover>
              </Dropzone.Reject>
              <Dropzone.Idle>
                {avatarSrc ? (
                  <Avatar variant="gradient" size={32 * 3} src={avatarSrc} />
                ) : querySessionUser.data?.email ? (
                  <Avatar
                    variant="gradient"
                    size={32 * 3}
                    name={querySessionUser.data.email}
                    color="initials"
                  />
                ) : (
                  <Avatar variant="default" size={32 * 3}>
                    <IconUserX size={"1rem"} />
                  </Avatar>
                )}
              </Dropzone.Idle>
            </Dropzone>
          </Box>
        </Center>

        <Stack gap={4} ta="center">
          <Text fw={500}>{t("dragImageHere")}</Text>
          <Text size="sm" c="dimmed">
            {t("supportsFormats", { size: maxSizeLabel })}
          </Text>
        </Stack>

        <Group justify="center">
          <Button
            leftSection={<IconUpload size={"1rem"} />}
            disabled={isBusy}
            onClick={() => openRef.current?.()}
          >
            {t("openFilePicker")}
          </Button>
        </Group>
      </Stack>
    </>
  );
}
