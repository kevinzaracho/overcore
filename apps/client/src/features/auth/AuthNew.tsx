import {
  Anchor,
  Button,
  Fieldset,
  FocusTrap,
  Group,
  Paper,
  PasswordInput,
  Stack,
  Text,
  TextInput,
  Title,
} from "@mantine/core";
import { useTranslation } from "react-i18next";
import {
  IconArrowLeft,
  IconLock,
  IconMail,
  IconUser,
} from "@tabler/icons-react";
import { useMutation } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router";
import { LogoText } from "./components/LogoText";
import { useAuthRedirect } from "./hooks/useAuthRedirect";

export interface PrismaError {
  error?: {
    name?: string;
    code?: string;
    clientVersion?: string;
    meta?: {
      modelName?: string;
      target?: string[];
    };
  };
}

export function AuthNew() {
  const { t } = useTranslation("auth");
  const navigate = useNavigate();
  const { getAuthPath, getRedirectParam } = useAuthRedirect();
  const redirectParam = getRedirectParam();

  const mutationAuthNew = useMutation({
    mutationKey: ["auth", "new"],
    mutationFn: async (data: {
      username: string;
      email: string;
      password: string;
    }) => {
      await new Promise((r) => setTimeout(r, 1000));

      const response = await fetch(
        import.meta.env.VITE_API_URL + "/auth/sign-up",
        {
          body: JSON.stringify(data),
          headers: {
            "Content-Type": "application/json",
          },
          method: "POST",
          credentials: "include",
        }
      );

      const json = await response.json();

      const confirmPath = `/auth/new/confirm?email=${encodeURIComponent(data.email)}${redirectParam ? `&redirect=${encodeURIComponent(redirectParam)}` : ""}`;

      // Handle pending registration - navigate to confirm
      if (
        json.error === "There's already a pending registration for this email"
      ) {
        navigate(confirmPath);
        return json;
      }

      if (!response.ok) {
        // Return validation errors from the backend
        if (json.properties) {
          return json;
        }

        // Legacy Prisma error handling
        const typedJson = json as PrismaError;
        if (
          typedJson.error?.code === "P2002" &&
          typedJson.error?.meta?.target?.includes("email")
        ) {
          return {
            properties: {
              email: {
                errors: ["Email is already in use"],
              },
            },
          };
        }

        return typedJson;
      }

      if (response.ok) {
        navigate(confirmPath);
      }

      return json;
    },
  });

  return (
    <>
      <Paper p={{ base: "md", md: "xl" }} shadow="xl" w={320}>
        <Stack>
          <LogoText />

          <Title order={2}>{t("createYourAccount")}</Title>

          <Text c={"dimmed"}>{t("enterCredentials")}</Text>

          <form
            onSubmit={(e) => {
              e.preventDefault();

              if (mutationAuthNew.isPending) {
                return;
              }

              const formData = new FormData(e.currentTarget);

              const data = {
                username: formData.get("username") as string,
                email: formData.get("email") as string,
                password: formData.get("password") as string,
              };

              void mutationAuthNew.mutateAsync(data);
            }}
          >
            <FocusTrap>
              <Fieldset variant="unstyled">
                <Stack>
                  <TextInput
                    onChange={() => {
                      mutationAuthNew.reset();
                    }}
                    name="username"
                    disabled={mutationAuthNew.isPending}
                    autoFocus
                    placeholder={t("usernamePlaceholder")}
                    leftSectionPointerEvents="none"
                    leftSection={<IconUser size={"1rem"} />}
                    withAsterisk
                    error={
                      (
                        mutationAuthNew.data as {
                          properties?: { username?: { errors?: string[] } };
                        }
                      )?.properties?.username?.errors?.join(".\n") ?? undefined
                    }
                    styles={{
                      error: {
                        whiteSpace: "pre-wrap",
                      },
                    }}
                  />

                  <TextInput
                    onChange={() => {
                      mutationAuthNew.reset();
                    }}
                    name="email"
                    disabled={mutationAuthNew.isPending}
                    placeholder={t("emailPlaceholder")}
                    leftSectionPointerEvents="none"
                    leftSection={<IconMail size={"1rem"} />}
                    type="email"
                    withAsterisk
                    error={
                      (
                        mutationAuthNew.data as {
                          properties?: { email?: { errors?: string[] } };
                        }
                      )?.properties?.email?.errors?.join(".\n") ?? undefined
                    }
                    styles={{
                      error: {
                        whiteSpace: "pre-wrap",
                      },
                    }}
                  />

                  <PasswordInput
                    onChange={() => {
                      mutationAuthNew.reset();
                    }}
                    name="password"
                    disabled={mutationAuthNew.isPending}
                    placeholder={t("passwordPlaceholder")}
                    leftSectionPointerEvents="none"
                    leftSection={<IconLock size={"1rem"} />}
                    type="password"
                    withAsterisk
                    error={
                      (
                        mutationAuthNew.data as {
                          properties?: { password?: { errors?: string[] } };
                        }
                      )?.properties?.password?.errors?.join(".\n") ?? undefined
                    }
                    styles={{
                      error: {
                        whiteSpace: "pre-wrap",
                      },
                    }}
                  />

                  <Group justify="space-between">
                    <Anchor
                      c={mutationAuthNew.isPending ? "dimmed" : undefined}
                      size="sm"
                      component={Link}
                      to={getAuthPath("/auth")}
                      onClick={(e) => {
                        if (mutationAuthNew.isPending) {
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
                      loading={mutationAuthNew.isPending}
                      disabled={mutationAuthNew.isPending}
                      type="submit"
                    >
                      {t("createAccount")}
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
