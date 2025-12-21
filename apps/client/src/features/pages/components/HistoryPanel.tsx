/**
 * History Panel Component
 * 
 * Displays the history of changes for a page, allowing users to
 * preview and restore previous versions.
 */

import {
  ActionIcon,
  Avatar,
  Box,
  Button,
  Drawer,
  Group,
  Loader,
  ScrollArea,
  Stack,
  Text,
  Timeline,
  Title,
  Tooltip,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { modals } from "@mantine/modals";
import { notifications } from "@mantine/notifications";
import {
  IconHistory,
  IconRestore,
  IconClockHour4,
  IconUser,
} from "@tabler/icons-react";
import { useTranslation } from "react-i18next";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import "dayjs/locale/es";
import { useQueryPageHistory, useMutationRestorePageHistory } from "../api/historyApi";
import type { PageHistoryEntry } from "@shared/schemas";

// Setup dayjs plugins
dayjs.extend(relativeTime);

interface HistoryPanelProps {
  pageId: string;
  projectId?: string;
  onRestored?: () => void;
}

interface HistoryPanelContentProps {
  pageId: string;
  onRestored?: () => void;
  onClose: () => void;
  canClose: boolean;
}

/**
 * Inner content component - only rendered when drawer is open
 * This ensures data is fetched fresh each time the drawer opens
 */
function HistoryPanelContent({ pageId, onRestored, onClose, canClose }: HistoryPanelContentProps) {
  const { t, i18n } = useTranslation("editor");
  
  const { data, isLoading, error, refetch } = useQueryPageHistory(pageId);
  const restoreMutation = useMutationRestorePageHistory();
  
  // Set dayjs locale
  dayjs.locale(i18n.language);
  
  const isRestoring = restoreMutation.isPending;
  
  const handleRestore = (entry: PageHistoryEntry) => {
    modals.openConfirmModal({
      title: t("restoreVersion"),
      children: (
        <Text size="sm">
          {t("restoreConfirm")}
        </Text>
      ),
      labels: { confirm: t("restoreVersion"), cancel: t("cancel") },
      confirmProps: { color: "blue" },
      onConfirm: async () => {
        try {
          await restoreMutation.mutateAsync({
            pageId,
            historyId: entry.id,
          });
          notifications.show({
            title: t("restored"),
            message: t("restoredMessage"),
            color: "green",
          });
          // Refetch history to show the new restore entry
          refetch();
          onRestored?.();
          // Close drawer after successful restore
          if (canClose) {
            onClose();
          }
        } catch (error) {
          notifications.show({
            title: t("error"),
            message: error instanceof Error ? error.message : t("restoreFailed"),
            color: "red",
          });
        }
      },
    });
  };
  
  const getChangeTypeLabel = (changeType: string) => {
    const labels: Record<string, string> = {
      create: t("changeTypes.create"),
      update: t("changeTypes.update"),
      restore: t("changeTypes.restore"),
      import: t("changeTypes.import"),
    };
    return labels[changeType] || changeType;
  };
  
  const formatDate = (dateString: string) => {
    const date = dayjs(dateString);
    const now = dayjs();
    
    if (date.isSame(now, "day")) {
      return `${t("today")} ${date.format("HH:mm")}`;
    } else if (date.isSame(now.subtract(1, "day"), "day")) {
      return `${t("yesterday")} ${date.format("HH:mm")}`;
    } else {
      return date.format("DD/MM/YYYY HH:mm");
    }
  };

  if (isLoading) {
    return (
      <Box py="xl" ta="center">
        <Loader size="sm" />
      </Box>
    );
  }

  if (error) {
    return (
      <Text c="red" size="sm" ta="center" py="xl">
        {t("errorLoadingHistory")}
      </Text>
    );
  }

  if (!data?.history?.length) {
    return (
      <Stack align="center" py="xl" gap="xs">
        <IconClockHour4 size="3rem" stroke={1.5} opacity={0.5} />
        <Text c="dimmed" size="sm" ta="center">
          {t("noHistory")}
        </Text>
        <Text c="dimmed" size="xs" ta="center">
          {t("noHistoryMessage")}
        </Text>
      </Stack>
    );
  }

  return (
    <Timeline active={-1} bulletSize={24} lineWidth={2}>
      {data.history.map((entry, index) => (
        <Timeline.Item
          key={entry.id}
          bullet={
            entry.user?.avatarUrl ? (
              <Avatar
                size={24}
                radius="xl"
                src={entry.user.avatarUrl}
              />
            ) : (
              <Avatar size={24} radius="xl" color="blue">
                {entry.user?.username?.[0]?.toUpperCase() || <IconUser size="0.875rem" />}
              </Avatar>
            )
          }
          title={
            <Group gap="xs" wrap="nowrap">
              <Text size="sm" fw={500} truncate>
                {entry.user?.username || t("unknownUser")}
              </Text>
              <Text size="xs" c="dimmed">
                {getChangeTypeLabel(entry.changeType)}
              </Text>
            </Group>
          }
        >
          <Group justify="space-between" align="flex-start" gap="xs">
            <Stack gap={2}>
              <Text size="xs" c="dimmed">
                {formatDate(entry.createdAt)}
              </Text>
              {entry.description && (
                <Text size="xs" c="dimmed" lineClamp={2}>
                  {entry.description}
                </Text>
              )}
            </Stack>
            
            {index > 0 && ( // Don't show restore for the most recent entry
              <Tooltip label={t("restoreVersion")}>
                <Button
                  size="compact-xs"
                  variant="light"
                  leftSection={<IconRestore size="0.75rem" />}
                  onClick={() => handleRestore(entry)}
                  loading={isRestoring}
                  disabled={isRestoring}
                >
                  {t("restore")}
                </Button>
              </Tooltip>
            )}
          </Group>
        </Timeline.Item>
      ))}
    </Timeline>
  );
}

/**
 * Main History Panel component with drawer
 */
export function HistoryPanel({ pageId, onRestored }: HistoryPanelProps) {
  const { t } = useTranslation("editor");
  const [opened, { open, close }] = useDisclosure(false);
  
  return (
    <>
      <Tooltip label={t("viewHistory")}>
        <ActionIcon size="md" variant="subtle" onClick={open}>
          <IconHistory size="1rem" />
        </ActionIcon>
      </Tooltip>
      
      <HistoryDrawer
        opened={opened}
        onClose={close}
        pageId={pageId}
        onRestored={onRestored}
      />
    </>
  );
}

/**
 * Separate drawer component that can be controlled externally
 */
interface HistoryDrawerProps {
  opened: boolean;
  onClose: () => void;
  pageId: string;
  onRestored?: () => void;
}

export function HistoryDrawer({ opened, onClose, pageId, onRestored }: HistoryDrawerProps) {
  const { t } = useTranslation("editor");
  
  return (
    <Drawer
      opened={opened}
      onClose={onClose}
      title={
        <Group gap="xs">
          <IconHistory size="1.25rem" />
          <Title order={4}>{t("history")}</Title>
        </Group>
      }
      position="right"
      size="md"
      padding="md"
    >
      <ScrollArea h="calc(100vh - 100px)" offsetScrollbars>
        {/* Content only mounts when drawer is opened */}
        {opened && (
          <HistoryPanelContent
            pageId={pageId}
            onRestored={onRestored}
            onClose={onClose}
            canClose={true}
          />
        )}
      </ScrollArea>
    </Drawer>
  );
}
