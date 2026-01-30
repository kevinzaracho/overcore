/**
 * Legal Content Component
 * 
 * Fetches and displays legal documents (Terms of Service or Privacy Policy).
 */

import { Stack, Skeleton, Text, Anchor, Group, Typography } from "@mantine/core";
import { IconExternalLink } from "@tabler/icons-react";
import { useTranslation } from "react-i18next";
import { APP_URL } from "@/shared/config";
import { useQueryFetchLegal } from "../api/use-query-fetch-legal";
import type { LegalContentProps } from "../model/types";

export function LegalContent({ type }: LegalContentProps) {
  const { t } = useTranslation("landing");
  const query = useQueryFetchLegal(type);
  
  const url = type === "terms" ? `${APP_URL}/terms` : `${APP_URL}/privacy`;
  const title = type === "terms" ? t("footer.termsOfService") : t("footer.privacyPolicy");
  const openInFullPageText = type === "terms" 
    ? t("footer.openTermsInFullPage") 
    : t("footer.openPrivacyInFullPage");

  return (
    <Stack gap="md">
      <Anchor href={url} target="_blank" rel="noopener noreferrer">
        <Group gap="xs">
          <Text inherit>{openInFullPageText}</Text>
          <IconExternalLink size="1rem" />
        </Group>
      </Anchor>

      {query.isPending && (
        <Stack gap="xs">
          {Array.from({ length: 16 }).map((_, i) => (
            <Skeleton key={i} h="1.5rem" w="100%" />
          ))}
        </Stack>
      )}

      {query.data && (
        <Typography>{query.data}</Typography>
      )}

      {query.isError && (
        <Text size="sm" c="red">
          {t("footer.failedToLoad", { document: title.toLowerCase() })}
        </Text>
      )}
    </Stack>
  );
}
