import {
  Anchor,
  Button,
  Fieldset,
  FocusTrap,
  Group,
  Paper,
  PasswordInput,
  Stack,
  Switch,
  Text,
  TextInput,
  Title,
} from "@mantine/core";
import { notifications } from "@mantine/notifications";
import { IconArrowLeft, IconLock, IconUser } from "@tabler/icons-react";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { useTranslation } from "react-i18next";
import { LogoText } from "./components/LogoText";
import { useQueryAuthChecker } from "./hooks/useQueryAuthChecker";
import { useAuthRedirect } from "./hooks/useAuthRedirect";
import { useGuestMode } from "./hooks/useGuestMode";
import { isPasswordResetRequired } from "@lib/api/api-errors";

interface SignInResponse {
  success?: boolean;
  error?: boolean;
  code?: string;
  message?: string;
  email?: string;
  resendBlocked?: boolean;
  properties?: {
    identifier?: { errors?: string[] };
    password?: { errors?: string[] };
  };
}

export function AuthLogin() {
  const [saveAsEasySignIn, setSaveAsEasySignIn] = useState(false);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { getAuthPath, getRedirectUrl, getRedirectParam } = useAuthRedirect();
  const redirectParam = getRedirectParam();
  const { t } = useTranslation("auth");
  const { disableGuestMode } = useGuestMode();

  // Get pre-filled identifier from URL (used when redirected from failed easy sign-in)
  const prefilledIdentifier = searchParams.get("identifier") ?? "";

  const { queryAuthChecker } = useQueryAuthChecker();

  const mutationAuthLogin = useMutation({
    mutationKey: ["auth", "login"],
    mutationFn: async (data: { identifier: string; password: string }) => {
      await new Promise((r) => setTimeout(r, 1000));

      const response = await fetch(
        import.meta.env.VITE_API_URL + "/auth/sign-in",
        {
          body: JSON.stringify(data),
          headers: {
            "Content-Type": "application/json",
          },
          method: "POST",
          credentials: "include",
        }
      );

      const json = await response.json() as SignInResponse;

      if (!response.ok || json.error) {
        // Check if this is a "email not verified" error - redirect to verification page
        if (json.code === "EMAIL_NOT_VERIFIED" && json.email) {
          const confirmPath = `/auth/new/confirm?email=${encodeURIComponent(json.email)}${redirectParam ? `&redirect=${encodeURIComponent(redirectParam)}` : ""}`;
          navigate(confirmPath);
          return json;
        }

        const errorMessage = json.message ?? "An error occurred";

        // Check if this is a password reset required error
        if (isPasswordResetRequired(errorMessage)) {
          notifications.hide("auth-login-password-reset");
          notifications.show({
            id: "auth-login-password-reset",
            color: "yellow",
            title: t("passwordResetRequired"),
            message: (
              <>
                {t("passwordResetForSecurity")}{" "}
                <Anchor component={Link} to="/auth/forgot-password" inherit>
                  {t("clickHereToReset")}
                </Anchor>
              </>
            ),
            autoClose: false,
          });
        } else {
          notifications.hide("auth-login-error-general");
          notifications.show({
            id: "auth-login-error-general",
            color: "red",
            title: t("loginError"),
            message: errorMessage,
            autoClose: 5000,
          });
        }

        return json;
      }

      // Login successful - refetch auth status and wait for it to complete
      const refetchResult = await queryAuthChecker.refetch();
      
      // Only navigate if we confirmed authentication
      if (refetchResult.data === "authenticated") {
        // Disable guest mode now that user is logged in
        // Local projects will remain in IndexedDB and can be accessed later
        disableGuestMode();
        navigate(getRedirectUrl());
      } else {
        // Cookie may not have been saved - show error
        console.error("[AuthLogin] Login succeeded but auth check failed:", refetchResult.data);
        notifications.show({
          id: "auth-login-cookie-error",
          color: "red",
          title: t("loginError"),
          message: "Session could not be established. Please check your browser settings allow cookies.",
          autoClose: 10000,
        });
      }

      return json;
    },
  });

  return (
    <>
      <Paper p={{ base: "md", md: "xl" }} shadow="xl" w={320}>
        <Stack gap={"lg"}>
          <LogoText />

          <Stack gap={"xs"}>
            <Title order={2}>{t("welcomeBack")}</Title>

            <Text c={"dimmed"}>{t("enterCredentials")}</Text>
          </Stack>

          <form
            onSubmit={(e) => {
              e.preventDefault();

              if (mutationAuthLogin.isPending) {
                return;
              }

              const formData = new FormData(e.currentTarget);

              const data = {
                identifier: formData.get("identifier") as string,
                password: formData.get("password") as string,
                ...(saveAsEasySignIn ? { easySignIn: true } : {}),
              };

              void mutationAuthLogin.mutateAsync(data);
            }}
          >
            <FocusTrap>
              <Fieldset variant="unstyled">
                <Stack gap={"xl"}>
                  <Stack>
                    <Stack about="email-and-password-inputs">
                      <TextInput
                        onChange={() => {
                          mutationAuthLogin.reset();
                        }}
                        name="identifier"
                        defaultValue={prefilledIdentifier}
                        disabled={mutationAuthLogin.isPending}
                        autoFocus={!prefilledIdentifier}
                        placeholder={t("emailOrUsernamePlaceholder")}
                        leftSectionPointerEvents="none"
                        leftSection={<IconUser size={"1rem"} />}
                        type="text"
                        withAsterisk
                        error={
                          (
                            mutationAuthLogin.data as {
                              properties?: { identifier?: { errors?: string[] } };
                            }
                          )?.properties?.identifier?.errors?.join(".\n") ?? undefined
                        }
                        styles={{
                          error: {
                            whiteSpace: "pre-wrap",
                          },
                        }}
                      />

                      <PasswordInput
                        onChange={() => {
                          mutationAuthLogin.reset();
                        }}
                        name="password"
                        disabled={mutationAuthLogin.isPending}
                        autoFocus={!!prefilledIdentifier}
                        placeholder={t("password")}
                        leftSectionPointerEvents="none"
                        leftSection={<IconLock size={"1rem"} />}
                        type="password"
                        withAsterisk
                        error={
                          (
                            mutationAuthLogin.data as {
                              properties?: { password?: { errors?: string[] } };
                            }
                          )?.properties?.password?.errors?.join(".\n") ??
                          undefined
                        }
                        styles={{
                          error: {
                            whiteSpace: "pre-wrap",
                          },
                        }}
                      />
                    </Stack>

                    <Group justify="space-between">
                      <Anchor
                        c={mutationAuthLogin.isPending ? "dimmed" : undefined}
                        size="sm"
                        component={Link}
                        to={getAuthPath("/auth/forgot-password")}
                        onClick={(e) => {
                          if (mutationAuthLogin.isPending) {
                            e.preventDefault();
                          }
                        }}
                      >
                        {t("forgotPassword")}
                      </Anchor>

                      <Switch
                        label={t("rememberMe")}
                        labelPosition="left"
                        checked={saveAsEasySignIn}
                        onChange={(event) =>
                          setSaveAsEasySignIn(event.currentTarget.checked)
                        }
                      />
                    </Group>
                  </Stack>

                  <Group justify="space-between">
                    <Anchor
                      c={mutationAuthLogin.isPending ? "dimmed" : undefined}
                      size="sm"
                      component={Link}
                      to={getAuthPath("/auth")}
                      onClick={(e) => {
                        if (mutationAuthLogin.isPending) {
                          e.preventDefault();
                        }
                      }}
                    >
                      <Group gap={"xs"}>
                        <IconArrowLeft size={"1rem"} />

                        <Text inherit>{t("goBack")}</Text>
                      </Group>
                    </Anchor>

                    <Button
                      loading={mutationAuthLogin.isPending}
                      disabled={mutationAuthLogin.isPending}
                      type="submit"
                    >
                      {t("login")}
                    </Button>
                  </Group>
                </Stack>
              </Fieldset>
            </FocusTrap>
          </form>
        </Stack>
      </Paper>
    </>
  );
}
