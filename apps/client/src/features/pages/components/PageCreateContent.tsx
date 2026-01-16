import {
  ActionIcon,
  Badge,
  Box,
  Button,
  Card,
  Group,
  SimpleGrid,
  Stack,
  Text,
  TextInput,
  ThemeIcon,
  Tooltip,
  UnstyledButton,
} from "@mantine/core";
import { useForm } from "@mantine/form";
import { modals } from "@mantine/modals";
import { notifications } from "@mantine/notifications";
import {
  IconFile,
  IconRocket,
  IconLogin,
  IconMail,
  IconCheck,
  IconDice,
  type Icon,
} from "@tabler/icons-react";
import { useState } from "react";
import { useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import generate from "@good-ghosting/random-name-generator";
import { useMutationCreatePage } from "../api/mutationsPages";
import { pageTemplates, type PageTemplate } from "../templates";

interface PageCreateContentProps {
  projectId: string;
}

// Map template icon strings to actual icons
const templateIcons: Record<string, Icon> = {
  IconFile: IconFile,
  IconRocket: IconRocket,
  IconLogin: IconLogin,
  IconMail: IconMail,
};

// Category colors
const categoryColors: Record<PageTemplate["category"], string> = {
  marketing: "blue",
  forms: "violet",
  utility: "gray",
};

// Category labels (translation keys)
const categoryLabelKeys: Record<PageTemplate["category"], string> = {
  marketing: "marketing",
  forms: "forms",
  utility: "utility",
};

function TemplateCard({
  template,
  isSelected,
  onSelect,
}: {
  template: PageTemplate;
  isSelected: boolean;
  onSelect: () => void;
}) {
  const { t } = useTranslation("pages");
  const IconComponent = templateIcons[template.icon] || IconFile;

  return (
    <UnstyledButton onClick={onSelect} w="100%" h="100%">
      <Card
        padding="lg"
        radius="md"
        h="100%"
        style={{
          outline: isSelected
            ? "2px solid var(--mantine-color-blue-6)"
            : "1px solid var(--mantine-color-default-border)",
          outlineOffset: "-1px",
          transition: "outline 150ms ease",
          cursor: "pointer",
        }}
      >
        <Stack gap="sm" h="100%" justify="space-between">
          <Stack gap="sm">
            <Group justify="space-between" align="flex-start">
              <ThemeIcon
                size="lg"
                radius="md"
                variant={isSelected ? "filled" : "light"}
                color={categoryColors[template.category]}
              >
                <IconComponent size="1.25rem" />
              </ThemeIcon>
              {isSelected && (
                <ThemeIcon size="sm" radius="xl" color="blue">
                  <IconCheck size="0.75rem" />
                </ThemeIcon>
              )}
            </Group>
            <Box>
              <Text fw={600} size="sm" mb={4}>
                {template.name}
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

export function PageCreateContent({ projectId }: PageCreateContentProps) {
  const { t } = useTranslation("pages");
  const navigate = useNavigate();
  const createPageMutation = useMutationCreatePage();
  const [selectedTemplate, setSelectedTemplate] = useState<string>("blank");

  const form = useForm({
    initialValues: {
      name: "",
    },
    validate: {
      name: (value) =>
        value.trim().length === 0 ? t("pageNameEmpty") : null,
    },
  });

  const handleSubmit = async (values: { name: string }) => {
    try {
      const template = pageTemplates.find((t) => t.id === selectedTemplate);
      
      // Generate fresh UUIDs for the template nodes to avoid conflicts
      const nodesJson = template ? regenerateNodeIds(template.nodes) : [];

      const result = await createPageMutation.mutateAsync({
        projectId,
        name: values.name.trim(),
        nodesJson,
      });

      notifications.show({
        title: t("pageCreated"),
        message: t("pageCreatedMessage", { name: values.name }),
        color: "green",
      });

      modals.close("create-page");

      // Navigate to the new page editor (absolute path)
      navigate(`/project/${projectId}/page/${result.id}`);
    } catch (error) {
      notifications.show({
        title: t("error"),
        message:
          error instanceof Error ? error.message : t("pageDeletionFailed"),
        color: "red",
      });
    }
  };

  return (
    <form onSubmit={form.onSubmit(handleSubmit)}>
      <Stack gap="lg">
        {/* Page Name Input */}
        <TextInput
          label={t("pageName")}
          placeholder={t("enterPageName")}
          data-autofocus
          withAsterisk
          {...form.getInputProps("name")}
          rightSection={
            <Tooltip label={t("generateRandomName")}>
              <ActionIcon
                variant="subtle"
                onClick={() => form.setFieldValue("name", generate({ words: 3 }).dashed)}
              >
                <IconDice size="1rem" />
              </ActionIcon>
            </Tooltip>
          }
        />

        {/* Template Selection */}
        <Box>
          <Text size="sm" fw={500} mb="xs">
            {t("chooseTemplate")}
          </Text>
          <SimpleGrid cols={2} spacing="sm">
            {pageTemplates.map((template) => (
              <TemplateCard
                key={template.id}
                template={template}
                isSelected={selectedTemplate === template.id}
                onSelect={() => setSelectedTemplate(template.id)}
              />
            ))}
          </SimpleGrid>
        </Box>

        {/* Action Buttons */}
        <Group justify="flex-end" mt="md">
          <Button variant="subtle" onClick={() => modals.close("create-page")}>
            {t("cancel")}
          </Button>
          <Button type="submit" loading={createPageMutation.isPending}>
            {t("createPage")}
          </Button>
        </Group>
      </Stack>
    </form>
  );
}

/**
 * Regenerate all node IDs in a template to ensure uniqueness
 * This prevents ID collisions when using the same template multiple times
 */
function regenerateNodeIds(nodes: PageTemplate["nodes"]): PageTemplate["nodes"] {
  return nodes.map((node) => ({
    ...node,
    id: crypto.randomUUID(),
    children: node.children ? regenerateNodeIds(node.children) : undefined,
  }));
}
