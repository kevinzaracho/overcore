import {
  Avatar,
  Center,
  FocusTrap,
  Paper,
  Progress,
  Stack,
  Title,
} from "@mantine/core";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { useEffect, useMemo } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { LogoText } from "./components/LogoText";
import { useQueryAuthChecker } from "./hooks/useQueryAuthChecker";
import { useQueryEasdySignIn } from "./hooks/useQueryEasySignIn";
import { apiPost } from "@lib/api/api-client";

export function AuthEasyLogin() {
  const { t } = useTranslation("auth");
  const [searchParams] = useSearchParams();
  const redirectUrl = searchParams.get("redirect");

  const { queryEasySignIn } = useQueryEasdySignIn();

  const user = useMemo(() => {
    if (queryEasySignIn.isPending) {
      return undefined;
    }

    if (!queryEasySignIn.data) {
      return null;
    }

    const usernameParam = searchParams.get("username");

    if (!usernameParam) {
      return null;
    }

    return queryEasySignIn.data.users?.find(
      (user) => user.username.toLowerCase() === usernameParam.toLowerCase()
    ) ?? null;
  }, [queryEasySignIn.isPending, queryEasySignIn.data, searchParams]);

  const navigate = useNavigate();

  const { queryAuthChecker } = useQueryAuthChecker();

  useEffect(() => {
    if (user === null) {
      const authUrl = redirectUrl ? `/auth?redirect=${encodeURIComponent(redirectUrl)}` : "/auth";
      navigate(authUrl);
    }
  }, [navigate, user, redirectUrl]);

  useQuery({
    queryKey: ["easy-sign-in-login", user],
    enabled: !!user,
    queryFn: async () => {
      if (!user) {
        return;
      }

      await apiPost("/auth/check/easysignin/use", {
        username: user.username,
      });

      await queryAuthChecker.refetch();
      
      // Redirect to the original destination after successful login
      navigate(redirectUrl ?? "/");
    },
  });

  return (
    <>
      <Paper p={{ base: "md", md: "xl" }} shadow="xl" w={320}>
        <FocusTrap>
          <Stack gap={"lg"}>
            <LogoText />

            <Title order={2}>{t("welcomeBack")}</Title>

            {user ? (
              <>
                <Center>
                  {!user.avatarUrl ? (
                    <Avatar
                      variant="gradient"
                      size={32 * 2}
                      name={user.username}
                      color="initials"
                    />
                  ) : null}

                  {user.avatarUrl ? (
                    <Avatar
                      variant="gradient"
                      size={32 * 2}
                      src={user.avatarUrl}
                    />
                  ) : null}
                </Center>
              </>
            ) : null}

            <Progress value={100} animated />
          </Stack>
        </FocusTrap>
      </Paper>
    </>
  );
}
