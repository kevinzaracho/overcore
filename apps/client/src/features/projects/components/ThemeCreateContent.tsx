import {
  Alert,
  Anchor,
  Box,
  Button,
  DEFAULT_THEME,
  Divider,
  Group,
  Paper,
  Radio,
  RadioGroup,
  ScrollAreaAutosize,
  Stack,
  Switch,
  Text,
  TextInput,
  ThemeIcon,
} from "@mantine/core";
import { modals } from "@mantine/modals";
import { notifications } from "@mantine/notifications";
import { IconArrowLeft, IconCheck, IconPalette, IconCode, IconX } from "@tabler/icons-react";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { useNavigate } from "react-router";
import { z } from "zod";
import { MantineThemeOverrideSchema } from "@shared/schemas";
import type { CreateThemeResponse } from "@shared/types";
import { CustomTheme } from "./CustomTheme";
import { isApiError, getErrorMessage } from "@lib/api/api-errors";
import classes from "./ThemeCreateContent.module.css";

const radioButtons = [
  {
    name: "Default Theme",
    value: "DEFAULT_THEME",
    icon: IconPalette,
    description: (
      <>
        Start with Mantine's{" "}
        <Anchor
          inherit
          inline
          href="https://mantine.dev/theming/theme-object/#default-theme"
          target="_blank"
          rel="noopener noreferrer"
        >
          default theme
        </Anchor>
        . Recommended for most projects.
      </>
    ),
  },
  {
    name: "Custom JSON",
    value: "CUSTOM_JSON",
    icon: IconCode,
    description: (
      <>
        Import an existing{" "}
        <Anchor
          inherit
          inline
          href="https://mantine.dev/theming/theme-object/"
          target="_blank"
          rel="noopener noreferrer"
        >
          MantineTheme
        </Anchor>{" "}
        configuration.
      </>
    ),
  },
] as const;

const {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  activeClassName,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  focusClassName,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  other,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  components,
  ...DEFAULT_THEME_SUPPORT
} = DEFAULT_THEME;

const NewThemeSchema = z.object({
  projectId: z.cuid(),
  name: z.string().min(1).max(100),
  json: MantineThemeOverrideSchema.optional(),
  setAsCurrentTheme: z.boolean().optional(),
});

export function ThemeCreateContent({ projectId }: { projectId: string }) {
  const [value, setValue] =
    useState<(typeof radioButtons)[number]["value"]>("DEFAULT_THEME");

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
        title: "Create Theme",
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
        title: "Error creating theme",
        message: getErrorMessage(error),
        color: "red",
      });

      modals.updateModal({
        modalId: "create-theme",
        title: "Create Theme",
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
        title: "Theme created",
        children: (
          <Stack>
            <Alert
              icon={<IconCheck size={"1rem"} />}
              title="Success"
              color="green"
            >
              Theme <strong>{name}</strong> has been created successfully.
            </Alert>

            <Text>
              You can now open the theme in the editor to customize colors,
              fonts, and other design properties.
            </Text>
          </Stack>
        ),
        labels: { cancel: "Back to project", confirm: "Open in Editor" },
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
        title: "Create Theme",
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

  const cards = radioButtons.map((item) => (
    <Radio.Card
      className={classes.root}
      radius="md"
      value={item.value}
      key={item.value}
      disabled={mutationCreateTheme.isPending}
    >
      <Group wrap="nowrap" align="flex-start">
        <Radio.Indicator />
        <Box>
          <Group gap="xs" mb={4}>
            <ThemeIcon size="sm" variant="light" color="gray">
              <item.icon size="0.875rem" />
            </ThemeIcon>
            <Text className={classes.label}>{item.name}</Text>
          </Group>
          <Text className={classes.description}>{item.description}</Text>
        </Box>
      </Group>
    </Radio.Card>
  ));

  async function checkBeforeSubmit() {
    const parseResult = NewThemeSchema.safeParse({
      projectId: projectId,
      name: themeName,
      json: value === "CUSTOM_JSON" ? JSON.parse(editorValue) : undefined,
      setAsCurrentTheme: setAsCurrentTheme || undefined,
    });

    if (!parseResult.success) {
      console.error("Validation error:", parseResult.error);
      return;
    }

    await mutationCreateTheme.mutateAsync(parseResult.data);
  }

  // Step 2: JSON Editor with summary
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
                  Creating theme
                </Text>
                <Text fw={600} size="lg" lh={1.2}>
                  {themeName || "Untitled"}
                </Text>
              </Stack>

              <Group gap="xs">
                <ThemeIcon
                  size="md"
                  radius="xl"
                  variant="light"
                  color={setAsCurrentTheme ? "green" : "gray"}
                >
                  {setAsCurrentTheme ? <IconCheck size="0.875rem" /> : <IconX size="0.875rem" />}
                </ThemeIcon>
                <Text size="sm" c={setAsCurrentTheme ? undefined : "dimmed"}>
                  {setAsCurrentTheme ? "Will be project theme" : "Won't be project theme"}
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
              Back
            </Button>
            <Button
              disabled={mutationCreateTheme.isPending}
              loading={mutationCreateTheme.isPending}
              type="submit"
            >
              Create Theme
            </Button>
          </Group>
        </Stack>
      </form>
    );
  }

  // Step 1: Configuration
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();

        if (mutationCreateTheme.isPending) return;

        // If Custom JSON, go to step 2
        if (value === "CUSTOM_JSON") {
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
            label="Theme name"
            placeholder="e.g. Light Mode, Dark Corporate, Brand Theme..."
            data-autofocus
            disabled={mutationCreateTheme.isPending}
            value={themeName}
            onChange={(e) => setThemeName(e.currentTarget.value)}
            withAsterisk
          />

          <Switch
            label="Set as project theme"
            description="Use this theme immediately after creation"
            checked={setAsCurrentTheme}
            onChange={(event) => setSetAsCurrentTheme(event.currentTarget.checked)}
            disabled={mutationCreateTheme.isPending}
          />
        </Stack>

        <Divider />

        {/* Base Theme Section */}
        <RadioGroup
          value={value}
          onChange={(val) => {
            setValue(val as typeof value);
          }}
          label="Base theme"
          description="Choose a starting point for your theme"
        >
          <Stack mt="xs" gap="xs">
            {cards}
          </Stack>
        </RadioGroup>

        {/* Actions */}
        <Group justify="end">
          <Text size="xs" c="dimmed">
            You can customize the theme after creation
          </Text>
          <Button
            disabled={mutationCreateTheme.isPending || !themeName.trim()}
            loading={mutationCreateTheme.isPending}
            type="submit"
          >
            {value === "CUSTOM_JSON" ? "Next" : "Create Theme"}
          </Button>
        </Group>
      </Stack>
    </form>
  );
}
