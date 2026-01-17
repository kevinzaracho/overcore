import { Button, Group, Stack, Text } from "@mantine/core";
import { modals } from "@mantine/modals";
import i18n from "i18next";
import { useTranslation } from "react-i18next";
import { useMutationSetCurrentTheme } from "../hooks/useCurrentTheme";

const MODAL_ID = "set-active-theme-modal";

interface SetActiveThemeContentProps {
  themeId: string;
  themeName: string;
  projectId: string;
}

function SetActiveThemeContent({ themeId, themeName, projectId }: SetActiveThemeContentProps) {
  const { t } = useTranslation("projects");
  const { mutationSetCurrentTheme } = useMutationSetCurrentTheme();

  const handleSetActive = () => {
    mutationSetCurrentTheme.mutate(
      { projectId, themeId },
      {
        onSuccess: () => {
          modals.close(MODAL_ID);
        },
      }
    );
  };

  return (
    <Stack>
      <Text size="sm">
        {t("setAsActiveMessage", { name: themeName })}
      </Text>

      <Group justify="end" mt="md">
        <Button
          variant="default"
          onClick={() => modals.close(MODAL_ID)}
          disabled={mutationSetCurrentTheme.isPending}
        >
          {t("cancel")}
        </Button>
        <Button
          loading={mutationSetCurrentTheme.isPending}
          onClick={handleSetActive}
        >
          {t("setAsActive")}
        </Button>
      </Group>
    </Stack>
  );
}

export function openModalSetActiveTheme(themeId: string, themeName: string, projectId: string) {
  modals.open({
    modalId: MODAL_ID,
    title: i18n.t("projects:setAsActive"),
    size: "sm",
    children: (
      <SetActiveThemeContent
        themeId={themeId}
        themeName={themeName}
        projectId={projectId}
      />
    ),
  });
}
