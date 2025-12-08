import {
  Anchor,
  Button,
  FocusTrap,
  Paper,
  Stack,
  Text,
  Title,
} from "@mantine/core";
import { useTranslation } from "react-i18next";
import { modals } from "@mantine/modals";
import { IconLogin2, IconPlus } from "@tabler/icons-react";
import { Link } from "react-router";
import { EasySignInOptions } from "./components/EasySignInOptions";
import { LogoText } from "./components/LogoText";
import { openLicensesModal } from "./openLicensesModal";
import { TermsOrPrivacy } from "./TermsOrPrivacy";
import { useAuthRedirect } from "./hooks/useAuthRedirect";

export function AuthIndex() {
  const { t } = useTranslation("auth");
  const { getAuthPath, getRedirectUrl } = useAuthRedirect();

  return (
    <Paper p={{ base: "md", md: "xl" }} shadow="xl" w={320}>
      <FocusTrap>
        <Stack gap={"lg"}>
          <LogoText />

          <Title>{t("welcome")}</Title>

          <EasySignInOptions redirectUrl={getRedirectUrl()} />

          <Stack py={"md"}>
            <Button
              component={Link}
              to={getAuthPath("/auth/new")}
              variant="gradient"
              leftSection={<IconPlus size={"1.25rem"} />}
            >
              {t("createNewAccount")}
            </Button>

            <Button
              component={Link}
              to={getAuthPath("/auth/login")}
              variant="default"
              leftSection={<IconLogin2 size={"1.25rem"} />}
            >
              {t("alreadyHaveAccount")}
            </Button>
          </Stack>

          <Text size="xs" c="dimmed" ta={"center"}>
            {t("byAgreeing")} <br />{" "}
            <Anchor
              component="button"
              type="button"
              onClick={() => {
                modals.open({
                  overlayProps: {
                    backgroundOpacity: 1,
                  },
                  title: <LogoText />,
                  size: "xl",
                  children: <TermsOrPrivacy toLoad="terms" />,
                });
              }}
            >
              {t("termsOfService")}
            </Anchor>{" "}
            {t("and")}{" "}
            <Anchor
              component="button"
              type="button"
              onClick={() => {
                modals.open({
                  overlayProps: {
                    backgroundOpacity: 1,
                  },
                  title: <LogoText />,
                  size: "xl",
                  children: <TermsOrPrivacy toLoad="privacy" />,
                });
              }}
            >
              {t("privacyPolicy")}
            </Anchor>
            .
          </Text>

          <Text size="xs" c="dimmed" ta={"center"}>
            <Anchor
              component="button"
              type="button"
              onClick={() => {
                openLicensesModal();
              }}
            >
              {t("openSourceLicenses")}
            </Anchor>
          </Text>
        </Stack>
      </FocusTrap>
    </Paper>
  );
}
