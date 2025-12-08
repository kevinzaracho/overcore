import {
  Alert,
  Button,
  Group,
  Paper,
  PinInput,
  Stack,
  Text,
  Title,
} from "@mantine/core";
import { notifications } from "@mantine/notifications";
import { IconAlertCircle, IconClipboard, IconAlertTriangle } from "@tabler/icons-react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useState, useEffect, useCallback } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { LogoText } from "./components/LogoText";
import { useQueryAuthChecker } from "./hooks/useQueryAuthChecker";
import { useAuthRedirect } from "./hooks/useAuthRedirect";

interface VerificationStatusResponse {
  success?: boolean;
  error?: boolean;
  message?: string;
  emailSentCount?: number;
  maxAttempts?: number;
  remainingAttempts?: number;
  emailFailed?: boolean;
  resendBlocked?: boolean;
  canResend?: boolean;
  cooldownMs?: number;
  cooldownMinutes?: number;
  codeExpired?: boolean;
}

interface ResendCodeResponse {
  success?: boolean;
  error?: boolean;
  code?: string;
  message?: string;
  remainingAttempts?: number;
  remainingMs?: number;
  remainingMinutes?: number;
}

export function AuthNewConfirm() {
  const [searchParams] = useSearchParams();
  const { getRedirectUrl, getAuthPath } = useAuthRedirect();
  const email = searchParams.get("email");

  const { queryAuthChecker } = useQueryAuthChecker();

  const navigate = useNavigate();
  const [pin, setPin] = useState("");
  const [cooldownSeconds, setCooldownSeconds] = useState(0);

  // Query verification status
  const verificationStatusQuery = useQuery({
    queryKey: ["verification-status", email],
    queryFn: async (): Promise<VerificationStatusResponse> => {
      if (!email) throw new Error("Email is required");
      
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/auth/sign-up/verification-status?email=${encodeURIComponent(email)}`,
        { credentials: "include" }
      );
      
      return response.json();
    },
    enabled: !!email,
    refetchInterval: cooldownSeconds > 0 ? false : 30000, // Refetch every 30s unless in cooldown
  });

  // Handle cooldown timer
  useEffect(() => {
    if (verificationStatusQuery.data?.cooldownMs && verificationStatusQuery.data.cooldownMs > 0) {
      setCooldownSeconds(Math.ceil(verificationStatusQuery.data.cooldownMs / 1000));
    }
  }, [verificationStatusQuery.data?.cooldownMs]);

  useEffect(() => {
    if (cooldownSeconds <= 0) return;

    const timer = setInterval(() => {
      setCooldownSeconds((prev) => {
        if (prev <= 1) {
          // Refetch status when cooldown ends
          void verificationStatusQuery.refetch();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [cooldownSeconds, verificationStatusQuery]);

  const formatCooldown = useCallback((seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }, []);

  // Resend code mutation
  const resendCodeMutation = useMutation({
    mutationKey: ["resend-code", email],
    mutationFn: async (): Promise<ResendCodeResponse> => {
      const response = await fetch(
        import.meta.env.VITE_API_URL + "/auth/sign-up/resend-code",
        {
          body: JSON.stringify({ email }),
          headers: { "Content-Type": "application/json" },
          method: "POST",
          credentials: "include",
        }
      );

      return response.json();
    },
    onSuccess: (data) => {
      if (data.success) {
        setPin("");
        void verificationStatusQuery.refetch();
        
        notifications.show({
          color: "green",
          title: "Code resent",
          message: data.message ?? "A new confirmation code has been sent to your email.",
        });
      } else if (data.code === "COOLDOWN_ACTIVE" && data.remainingMs) {
        setCooldownSeconds(Math.ceil(data.remainingMs / 1000));
        notifications.show({
          color: "yellow",
          title: "Please wait",
          message: data.message,
        });
      } else if (data.code === "RESEND_BLOCKED" || data.code === "EMAIL_FAILED_MAX_ATTEMPTS") {
        void verificationStatusQuery.refetch();
        notifications.show({
          color: "red",
          title: "Cannot resend code",
          message: data.message,
        });
      } else {
        notifications.show({
          color: "red",
          title: "Failed to resend code",
          message: data.message ?? "There was an error resending the confirmation code.",
        });
      }
    },
    onError: () => {
      notifications.show({
        color: "red",
        title: "Error",
        message: "Failed to resend verification code. Please try again.",
      });
    },
  });

  // Confirm code mutation
  const mutationAuthNew = useMutation({
    mutationKey: ["auth", "new", "confirm"],
    mutationFn: async (data: { email: string; code: string }) => {
      const query = new URLSearchParams({
        email: data.email,
        code: data.code,
      });

      const response = await fetch(
        import.meta.env.VITE_API_URL +
          "/auth/sign-up/confirm?" +
          query.toString(),
        {
          headers: {
            "Content-Type": "application/json",
          },
          method: "POST",
          credentials: "include",
        }
      );

      if (!response.ok) {
        const json = (await response.json()) as {
          error: boolean;
          message: string;
        };

        notifications.hide("error-confirm-code");

        notifications.show({
          color: "red",
          id: "error-confirm-code",
          title: "Failed to confirm code",
          message:
            json.message ?? "The code you entered is incorrect or has expired.",
        });

        throw new Error("Failed to confirm code");
      }

      queryAuthChecker.refetch();
      navigate(getRedirectUrl());
    },
  });

  const handlePasteButton = async () => {
    try {
      const text = await navigator.clipboard.readText();

      if (!Number.isNaN(Number(text)) && text.length === 6) {
        setPin(text);

        const data = {
          email: searchParams.get("email") as string,
          code: text,
        };

        void mutationAuthNew.mutateAsync(data);
      }
    } catch {
      notifications.hide("error-paste");

      notifications.show({
        color: "red",
        id: "error-paste",
        title: "Failed to read clipboard",
        message: "Could not access clipboard to paste the code.",
      });
    }
  };

  if (!searchParams.has("email")) {
    navigate(getAuthPath("/auth/new"));
  }

  const status = verificationStatusQuery.data;
  const isBlocked = status?.resendBlocked;
  const canResend = status?.canResend && cooldownSeconds === 0;
  const remainingAttempts = status?.remainingAttempts ?? 0;
  const isLoading = mutationAuthNew.isPending || queryAuthChecker.isPending;

  return (
    <>
      <Paper p={{ base: "md", md: "xl" }} shadow="xl" w={320}>
        <form
          onSubmit={(e) => {
            e.preventDefault();

            if (isLoading || isBlocked) {
              return;
            }

            const formData = new FormData(e.currentTarget);

            const data = {
              email: searchParams.get("email") as string,
              code: formData.get("pin") as string,
            };

            void mutationAuthNew.mutateAsync(data);
          }}
        >
          <Stack>
            <LogoText />

            <Title order={2}>Confirm your email</Title>

            {isBlocked ? (
              <Alert
                icon={<IconAlertCircle size="1rem" />}
                title="Verification blocked"
                color="red"
              >
                Maximum verification attempts reached. Please contact support or
                create a new account with a different email address.
              </Alert>
            ) : status?.emailFailed ? (
              <Alert
                icon={<IconAlertTriangle size="1rem" />}
                title="Email delivery failed"
                color="yellow"
              >
                The verification email could not be delivered. Please click
                &quot;Resend code&quot; to try again.
                {remainingAttempts > 0 && (
                  <Text size="sm" mt="xs">
                    You have {remainingAttempts} attempt{remainingAttempts !== 1 ? "s" : ""} remaining.
                  </Text>
                )}
              </Alert>
            ) : (
              <Text c={"dimmed"}>We have sent a code to your email address.</Text>
            )}

            {!isBlocked && (
              <>
                <PinInput
                  disabled={isLoading}
                  name={"pin"}
                  value={pin}
                  onChange={(val) => {
                    setPin(val);
                  }}
                  oneTimeCode
                  length={6}
                  type="number"
                />

                <Group justify="space-between">
                  <Button
                    disabled={!canResend || resendCodeMutation.isPending || isLoading}
                    loading={resendCodeMutation.isPending}
                    variant="subtle"
                    size="xs"
                    onClick={() => {
                      resendCodeMutation.mutate();
                    }}
                  >
                    {cooldownSeconds > 0
                      ? `Resend in ${formatCooldown(cooldownSeconds)}`
                      : "Resend code"}
                  </Button>
                  <Button
                    disabled={isLoading}
                    variant="subtle"
                    leftSection={<IconClipboard size={"1rem"} />}
                    size="xs"
                    onClick={() => {
                      void handlePasteButton();
                    }}
                  >
                    Paste
                  </Button>
                </Group>

                {remainingAttempts > 0 && remainingAttempts < 3 && !isBlocked && (
                  <Text size="xs" c="dimmed" ta="center">
                    {remainingAttempts} resend attempt{remainingAttempts !== 1 ? "s" : ""} remaining
                  </Text>
                )}

                <Button
                  type="submit"
                  disabled={isLoading || isBlocked}
                  loading={isLoading}
                >
                  Confirm code
                </Button>
              </>
            )}
          </Stack>
        </form>
      </Paper>
    </>
  );
}
