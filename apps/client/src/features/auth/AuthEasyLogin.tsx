import {
  Alert,
  Avatar,
  Button,
  Center,
  FocusTrap,
  Paper,
  Progress,
  Stack,
  Title,
} from "@mantine/core";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { IconAlertCircle, IconLock } from "@tabler/icons-react";
import { LogoText } from "./components/LogoText";
import { useQueryAuthChecker } from "./hooks/useQueryAuthChecker";
import { useQueryEasdySignIn } from "./hooks/useQueryEasySignIn";
import { apiPost } from "@lib/api/api-client";
import type { EasySignInAvailableResponse, EasySignInUnavailableReason } from "@shared/types";

type EasySignInState = 
  | "loading"      // Initial loading state
  | "ready"        // User found, about to login
  | "logging-in"   // Login in progress
  | "error";       // Error occurred

interface EasySignInError {
  reason: EasySignInUnavailableReason;
  username?: string;
}

export function AuthEasyLogin() {
  const { t } = useTranslation("auth");
  const [searchParams] = useSearchParams();
  const redirectUrl = searchParams.get("redirect");
  const usernameParam = searchParams.get("username");
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [state, setState] = useState<EasySignInState>("loading");
  const [error, setError] = useState<EasySignInError | null>(null);

  const { queryEasySignIn } = useQueryEasdySignIn();
  const { queryAuthChecker } = useQueryAuthChecker();

  // Determine if user is available for easy sign-in
  const user = useMemo(() => {
    if (queryEasySignIn.isPending) {
      return undefined; // Still loading
    }

    const data = queryEasySignIn.data;

    if (!data) {
      return null;
    }

    // If easy sign-in is not available, check the reason
    if (!data.easySignInAvailable) {
      return null;
    }

    if (!usernameParam) {
      return null;
    }

    return data.users?.find(
      (user) => user.username.toLowerCase() === usernameParam.toLowerCase()
    ) ?? null;
  }, [queryEasySignIn.isPending, queryEasySignIn.data, usernameParam]);

  // Login mutation
  const loginMutation = useMutation({
    mutationKey: ["easy-sign-in-login", usernameParam],
    mutationFn: async (username: string) => {
      const response = await apiPost<EasySignInAvailableResponse>("/auth/check/easysignin/use", {
        username,
      });
      return response;
    },
    onSuccess: async (response) => {
      if (response.easySignInAvailable === false) {
        // Login failed - set error and invalidate cache
        setError({
          reason: response.reason ?? "error",
          username: usernameParam ?? undefined,
        });
        setState("error");
        
        // Invalidate the easy sign-in cache so the index doesn't show stale data
        await queryClient.invalidateQueries({ queryKey: ["auth", "easy-sign-ins"] });
        return;
      }

      // Login successful - refetch auth status
      await queryAuthChecker.refetch();
      navigate(redirectUrl ?? "/");
    },
    onError: () => {
      setError({
        reason: "error",
        username: usernameParam ?? undefined,
      });
      setState("error");
    },
  });

  // Handle initial data check and trigger login
  useEffect(() => {
    if (queryEasySignIn.isPending) {
      return; // Still loading
    }

    const data = queryEasySignIn.data;

    // Check for unavailable easy sign-in
    if (!data?.easySignInAvailable) {
      setError({
        reason: data?.reason ?? "error",
        username: usernameParam ?? undefined,
      });
      setState("error");
      
      // Invalidate cache
      void queryClient.invalidateQueries({ queryKey: ["auth", "easy-sign-ins"] });
      return;
    }

    // Check if user is available
    if (user === null) {
      setError({
        reason: "user_deleted",
        username: usernameParam ?? undefined,
      });
      setState("error");
      return;
    }

    // User found - trigger login
    if (user && state === "loading") {
      setState("ready");
    }
  }, [queryEasySignIn.isPending, queryEasySignIn.data, user, usernameParam, queryClient, state]);

  // Trigger login when ready
  useEffect(() => {
    if (state === "ready" && user && !loginMutation.isPending) {
      setState("logging-in");
      loginMutation.mutate(user.username);
    }
  }, [state, user, loginMutation]);

  // Build the login redirect URL with username pre-filled
  const getLoginUrl = () => {
    const params = new URLSearchParams();
    if (redirectUrl) {
      params.set("redirect", redirectUrl);
    }
    if (usernameParam) {
      params.set("identifier", usernameParam);
    }
    const queryString = params.toString();
    return `/auth/login${queryString ? `?${queryString}` : ""}`;
  };

  // Get error message based on reason
  const getErrorContent = () => {
    if (!error) return null;

    switch (error.reason) {
      case "token_expired":
        return {
          title: t("easySignInExpired"),
          message: t("easySignInExpiredMessage"),
        };
      case "user_deleted":
        return {
          title: t("easySignInUserNotFound"),
          message: t("easySignInUserNotFoundMessage"),
        };
      case "no_token":
      case "error":
      default:
        return {
          title: t("easySignInError"),
          message: t("easySignInErrorMessage"),
        };
    }
  };

  const errorContent = getErrorContent();

  return (
    <Paper p={{ base: "md", md: "xl" }} shadow="xl" w={320}>
      <FocusTrap>
        <Stack gap={"lg"}>
          <LogoText />

          {state === "error" && errorContent ? (
            <>
              <Alert
                icon={<IconAlertCircle size="1rem" />}
                title={errorContent.title}
                color="orange"
              >
                {errorContent.message}
              </Alert>

              <Button
                component={Link}
                to={getLoginUrl()}
                leftSection={<IconLock size="1rem" />}
                variant="filled"
              >
                {t("continueWithPassword")}
              </Button>
            </>
          ) : (
            <>
              <Title order={2}>{t("welcomeBack")}</Title>

              {user ? (
                <Center>
                  {!user.avatarUrl ? (
                    <Avatar
                      variant="gradient"
                      size={32 * 2}
                      name={user.username}
                      color="initials"
                    />
                  ) : (
                    <Avatar
                      variant="gradient"
                      size={32 * 2}
                      src={user.avatarUrl}
                    />
                  )}
                </Center>
              ) : null}

              <Progress value={100} animated />
            </>
          )}
        </Stack>
      </FocusTrap>
    </Paper>
  );
}
