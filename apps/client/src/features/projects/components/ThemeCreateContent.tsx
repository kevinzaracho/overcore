import {
  Alert,
  Badge,
  Box,
  Button,
  Card,
  DEFAULT_THEME,
  Divider,
  Group,
  Paper,
  ScrollAreaAutosize,
  SimpleGrid,
  Stack,
  Switch,
  Text,
  TextInput,
  ThemeIcon,
  UnstyledButton,
} from "@mantine/core";
import { modals } from "@mantine/modals";
import { notifications } from "@mantine/notifications";
import {
  IconArrowLeft,
  IconCheck,
  IconPalette,
  IconCode,
  IconX,
  IconWaveSine,
  IconMoon,
  IconLeaf,
  IconSunset,
  IconFlower,
  IconBuilding,
  IconLayoutGrid,
  IconCandy,
  IconPlant,
  IconSnowflake,
  type Icon,
} from "@tabler/icons-react";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import { z } from "zod";
import { MantineThemeOverrideSchema } from "@shared/schemas";
import type { CreateThemeResponse } from "@shared/types";
import { CustomTheme } from "./CustomTheme";
import { isApiError, getErrorMessage } from "@lib/api/api-errors";
import { themeTemplates, type ThemeTemplate } from "@overcore/templates";

// Map template icon strings to actual icons
const templateIcons: Record<string, Icon> = {
  IconPalette: IconPalette,
  IconCode: IconCode,
  IconWaveSine: IconWaveSine,
  IconMoon: IconMoon,
  IconLeaf: IconLeaf,
  IconSunset: IconSunset,
  IconFlower: IconFlower,
  IconBuilding: IconBuilding,
  IconLayoutGrid: IconLayoutGrid,
  IconCandy: IconCandy,
  IconPlant: IconPlant,
  IconSnowflake: IconSnowflake,
};

// Category colors
const categoryColors: Record<ThemeTemplate["category"], string> = {
  default: "blue",
  modern: "cyan",
  classic: "gray",
  vibrant: "pink",
  custom: "violet",
};

// Category label keys
const categoryLabelKeys: Record<ThemeTemplate["category"], string> = {
  default: "categoryDefault",
  modern: "categoryModern",
  classic: "categoryClassic",
  vibrant: "categoryVibrant",
  custom: "categoryCustom",
};

const {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  activeClassName,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  focusClassName,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  other,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  components,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  variantColorResolver,
  ...DEFAULT_THEME_SUPPORT
} = DEFAULT_THEME;

const NewThemeSchema = z.object({
  projectId: z.cuid(),
  name: z.string().min(1).max(100),
  json: MantineThemeOverrideSchema.optional(),
  setAsCurrentTheme: z.boolean().optional(),
});

function ThemeTemplateCard({
  template,
  isSelected,
  onSelect,
  disabled,
}: {
  template: ThemeTemplate;
  isSelected: boolean;
  onSelect: () => void;
  disabled?: boolean;
}) {
  const { t } = useTranslation("projects");
  const IconComponent = templateIcons[template.icon] || IconPalette;

  return (
    <UnstyledButton onClick={onSelect} w="100%" h="100%" disabled={disabled}>
      <Card
        padding="md"
        radius="md"
        h="100%"
        style={{
          outline: isSelected
            ? "2px solid var(--mantine-color-blue-6)"
            : "1px solid var(--mantine-color-default-border)",
          outlineOffset: "-1px",
          transition: "outline 150ms ease, opacity 150ms ease",
          cursor: disabled ? "not-allowed" : "pointer",
          opacity: disabled ? 0.6 : 1,
        }}
      >
        <Stack gap="xs" h="100%" justify="space-between">
          <Stack gap="xs">
            <Group justify="space-between" align="flex-start">
              <Group gap="xs">
                {/* Color preview circles */}
                <Box
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: "var(--mantine-radius-md)",
                    background: template.preview.primaryColor,
                    border: "2px solid var(--mantine-color-default-border)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <IconComponent size="1rem" color="white" />
                </Box>
              </Group>
              {isSelected && (
                <ThemeIcon size="sm" radius="xl" color="blue">
                  <IconCheck size="0.75rem" />
                </ThemeIcon>
              )}
            </Group>
            <Box>
              <Text fw={600} size="sm" mb={2}>
                {template.id === "mantine-default"
                  ? t("mantineDefault")
                  : template.id === "custom"
                    ? t("customTheme")
                    : template.name}
              </Text>
              <Text size="xs" c="dimmed" lineClamp={2}>
                {template.description}
              </Text>
            </Box>
          </Stack>
          <Badge
            size="xs"
            variant="light"
            color={categoryColors[template.category]}
          >
            {t(categoryLabelKeys[template.category])}
          </Badge>
        </Stack>
      </Card>
    </UnstyledButton>
  );
}

export function ThemeCreateContent({ projectId }: { projectId: string }) {
  const { t } = useTranslation("projects");
  const [selectedTemplate, setSelectedTemplate] =
    useState<string>("mantine-default");

  const [editorValue, setEditorValue] = useState(() =>
    JSON.stringify(DEFAULT_THEME_SUPPORT, null, 2)
  );

  const [setAsCurrentTheme, setSetAsCurrentTheme] = useState(false);
  const [themeName, setThemeName] = useState("");
  const [step, setStep] = useState<"config" | "json">("config");

  const navigate = useNavigate();

  const mutationCreateTheme = useMutation({
    mutationKey: ["create-theme"],
    mutationFn: async (data: z.infer<typeof NewThemeSchema>) => {
      await new Promise((resolve) => setTimeout(resolve, 1000));

      const response = await fetch(
        import.meta.env.VITE_API_URL + "/projects/themes/new",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(data),
          credentials: "include",
          cache: "no-store",
        }
      );

      const json = await response.json();

      if (!response.ok || isApiError(json)) {
        throw new Error(getErrorMessage(json));
      }

      return json as CreateThemeResponse;
    },
    onMutate() {
      modals.updateModal({
        modalId: "create-theme",
        title: t("createTheme"),
        size: "xl",
        scrollAreaComponent: ScrollAreaAutosize,
        closeOnCancel: false,
        closeOnConfirm: false,
        closeOnClickOutside: false,
        closeOnEscape: false,
        withCloseButton: false,
      });
    },
    onError(error) {
      console.error("Error creating theme:", error);

      notifications.show({
        title: t("themeCreationFailed"),
        message: getErrorMessage(error),
        color: "red",
      });

      modals.updateModal({
        modalId: "create-theme",
        title: t("createTheme"),
        size: "xl",
        scrollAreaComponent: ScrollAreaAutosize,
        closeOnCancel: true,
        closeOnConfirm: true,
        closeOnClickOutside: true,
        closeOnEscape: true,
        withCloseButton: true,
      });
    },
    onSuccess({ name, id }) {
      modals.close("create-theme");

      modals.openConfirmModal({
        title: t("themeCreated"),
        children: (
          <Stack>
            <Alert
              icon={<IconCheck size={"1rem"} />}
              title={t("success")}
              color="green"
            >
              {t("themeCreatedMessage", { name })}
            </Alert>

            <Text>{t("customizeLater")}</Text>
          </Stack>
        ),
        labels: { cancel: t("backToProject"), confirm: t("openInEditor") },
        cancelProps: { variant: "default" },
        onConfirm: () => {
          navigate(`/project/${projectId}/editor/theme/${id}`);
        },
        onCancel: () => {
          modals.closeAll();
        },
      });
    },
    onSettled(data, __, ___, ____, context) {
      context.client.invalidateQueries({ queryKey: ["themes", projectId] });

      // If theme was set as current, invalidate related queries
      if (data?.isCurrentTheme) {
        context.client.invalidateQueries({
          queryKey: ["project-details", projectId],
        });
        context.client.invalidateQueries({
          queryKey: ["projects/themes/current", projectId],
        });
        context.client.invalidateQueries({
          queryKey: ["projects/list"],
        });
      }

      modals.updateModal({
        modalId: "create-theme",
        title: t("createTheme"),
        size: "xl",
        scrollAreaComponent: ScrollAreaAutosize,
        closeOnCancel: true,
        closeOnConfirm: true,
        closeOnClickOutside: true,
        closeOnEscape: true,
        withCloseButton: true,
      });
    },
  });

  async function checkBeforeSubmit() {
    const template = themeTemplates.find((t) => t.id === selectedTemplate);

    let themeJson: Record<string, unknown> | undefined;

    if (selectedTemplate === "custom") {
      // Custom: use editor value
      themeJson = JSON.parse(editorValue);
    } else if (template?.theme) {
      // Template with theme: use template theme
      themeJson = template.theme as Record<string, unknown>;
    }
    // else: mantine-default, no json needed

    const parseResult = NewThemeSchema.safeParse({
      projectId: projectId,
      name: themeName,
      json: themeJson,
      setAsCurrentTheme: setAsCurrentTheme || undefined,
    });

    if (!parseResult.success) {
      console.error("Validation error:", parseResult.error);
      return;
    }

    await mutationCreateTheme.mutateAsync(parseResult.data);
  }

  // Step 2: JSON Editor with summary (only for custom template)
  if (step === "json") {
    return (
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (mutationCreateTheme.isPending) return;
          void checkBeforeSubmit();
        }}
      >
        <Stack gap="md">
          {/* Summary Card */}
          <Paper withBorder p="sm" radius="md">
            <Group justify="space-between" wrap="nowrap">
              <Stack gap={4}>
                <Text size="xs" c="dimmed" tt="uppercase" fw={500}>
                  {t("creatingTheme")}
                </Text>
                <Text fw={600} size="lg" lh={1.2}>
                  {themeName || t("untitled")}
                </Text>
              </Stack>

              <Group gap="xs">
                <ThemeIcon
                  size="md"
                  radius="xl"
                  variant="light"
                  color={setAsCurrentTheme ? "green" : "gray"}
                >
                  {setAsCurrentTheme ? (
                    <IconCheck size="0.875rem" />
                  ) : (
                    <IconX size="0.875rem" />
                  )}
                </ThemeIcon>
                <Text size="sm" c={setAsCurrentTheme ? undefined : "dimmed"}>
                  {setAsCurrentTheme
                    ? t("willBeProjectTheme")
                    : t("wontBeProjectTheme")}
                </Text>
              </Group>
            </Group>
          </Paper>

          {/* JSON Editor */}
          <CustomTheme
            editorValue={editorValue}
            setEditorValue={setEditorValue}
            disabled={mutationCreateTheme.isPending}
          />

          {/* Actions */}
          <Group justify="space-between">
            <Button
              variant="subtle"
              leftSection={<IconArrowLeft size="1rem" />}
              onClick={() => setStep("config")}
              disabled={mutationCreateTheme.isPending}
            >
              {t("back")}
            </Button>
            <Button
              disabled={mutationCreateTheme.isPending}
              loading={mutationCreateTheme.isPending}
              type="submit"
            >
              {t("createTheme")}
            </Button>
          </Group>
        </Stack>
      </form>
    );
  }

  // Step 1: Configuration with template selection
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();

        if (mutationCreateTheme.isPending) return;

        // If Custom template, go to JSON editor step
        if (selectedTemplate === "custom") {
          setStep("json");
          return;
        }

        // Otherwise, submit directly
        void checkBeforeSubmit();
      }}
    >
      <Stack gap="lg">
        {/* Theme Name Section */}
        <Stack gap="xs">
          <TextInput
            name="name"
            label={t("themeName")}
            placeholder={t("enterThemeName")}
            data-autofocus
            disabled={mutationCreateTheme.isPending}
            value={themeName}
            onChange={(e) => setThemeName(e.currentTarget.value)}
            withAsterisk
          />

          <Switch
            label={t("setAsProjectTheme")}
            description={t("setAsActiveDescription")}
            checked={setAsCurrentTheme}
            onChange={(event) =>
              setSetAsCurrentTheme(event.currentTarget.checked)
            }
            disabled={mutationCreateTheme.isPending}
          />
        </Stack>

        <Divider />

        {/* Template Selection */}
        <Box>
          <Text size="sm" fw={500} mb="xs">
            {t("chooseThemeTemplate")}
          </Text>
          <SimpleGrid cols={3} spacing="sm">
            {themeTemplates.map((template) => (
              <ThemeTemplateCard
                key={template.id}
                template={template}
                isSelected={selectedTemplate === template.id}
                onSelect={() => setSelectedTemplate(template.id)}
                disabled={mutationCreateTheme.isPending}
              />
            ))}
          </SimpleGrid>
        </Box>

        {/* Actions */}
        <Group justify="end">
          <Text size="xs" c="dimmed">
            {t("customizeLater")}
          </Text>
          <Button
            disabled={mutationCreateTheme.isPending || !themeName.trim()}
            loading={mutationCreateTheme.isPending}
            type="submit"
          >
            {selectedTemplate === "custom" ? t("next") : t("createTheme")}
          </Button>
        </Group>
      </Stack>
    </form>
  );
}
