import {
  Anchor,
  Button,
  FocusTrap,
  Paper,
  Stack,
  Text,
  Title,
} from "@mantine/core";
import { modals } from "@mantine/modals";
import { IconLogin2, IconPlus } from "@tabler/icons-react";
import { Link } from "react-router";
import { EasySignInOptions } from "./components/EasySignInOptions";
import { LogoText } from "./components/LogoText";
import { openLicensesModal } from "./openLicensesModal";
import { TermsOrPrivacy } from "./TermsOrPrivacy";
import { useAuthRedirect } from "./hooks/useAuthRedirect";

export function AuthIndex() {
  const { getAuthPath, getRedirectUrl } = useAuthRedirect();

  return (
    <Paper p={{ base: "md", md: "xl" }} shadow="xl" w={320}>
      <FocusTrap>
        <Stack gap={"lg"}>
          <LogoText />

          <Title>Welcome!</Title>

          <EasySignInOptions redirectUrl={getRedirectUrl()} />

          <Stack py={"md"}>
            <Button
              component={Link}
              to={getAuthPath("/auth/new")}
              variant="gradient"
              leftSection={<IconPlus size={"1.25rem"} />}
            >
              Create new account
            </Button>

            <Button
              component={Link}
              to={getAuthPath("/auth/login")}
              variant="default"
              leftSection={<IconLogin2 size={"1.25rem"} />}
            >
              I already have an account
            </Button>
          </Stack>

          <Text size="xs" c="dimmed" ta={"center"}>
            By continuing, you agree to our <br />{" "}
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
              Terms of Service
            </Anchor>{" "}
            and{" "}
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
              Privacy Policy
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
              Open Source Licenses
            </Anchor>
          </Text>
        </Stack>
      </FocusTrap>
    </Paper>
  );
}
