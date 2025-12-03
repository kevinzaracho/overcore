import {
  Button,
  Group,
  Paper,
  PinInput,
  Stack,
  Text,
  Title,
} from "@mantine/core";
import { modals } from "@mantine/modals";
import { notifications } from "@mantine/notifications";
import { IconClipboard } from "@tabler/icons-react";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { LogoText } from "./components/LogoText";
import { useQueryAuthChecker } from "./hooks/useQueryAuthChecker";
import { useAuthRedirect } from "./hooks/useAuthRedirect";

export function AuthNewConfirm() {
  const [searchParams] = useSearchParams();
  const { getRedirectUrl, getAuthPath } = useAuthRedirect();

  const { queryAuthChecker } = useQueryAuthChecker();

  const navigate = useNavigate();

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

        if (json.message === "Code expired") {
          modals.openConfirmModal({
            title: "Code expired",
            centered: true,
            children: (
              <Text>
                The confirmation code has expired. Would you like to resend a
                new code to your email?
              </Text>
            ),
            labels: { confirm: "Resend", cancel: "Cancel" },
            onConfirm: async () => {
              notifications.show({
                id: "resend-code",
                loading: true,
                title: "Resending code",
                message: "Please wait...",
                autoClose: false,
                withCloseButton: false,
              });

              const resendResponse = await fetch(
                import.meta.env.VITE_API_URL + "/auth/sign-up/resend-code",
                {
                  body: JSON.stringify({ email: data.email }),
                  headers: {
                    "Content-Type": "application/json",
                  },
                  method: "POST",
                  credentials: "include",
                }
              );

              notifications.hide("resend-code");

              const json = (await resendResponse.json()) as {
                error?: boolean;
                message?: string;
              };

              if (resendResponse.ok) {
                setPin("");

                notifications.show({
                  color: "green",
                  title: "Code resent",
                  message:
                    json.message ??
                    "A new confirmation code has been sent to your email.",
                });
              } else {
                notifications.show({
                  color: "red",
                  title: "Failed to resend code",
                  message:
                    json.message ??
                    "There was an error resending the confirmation code. Please try again later.",
                });
              }
            },
          });

          return json;
        }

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

  const [pin, setPin] = useState("");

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

  return (
    <>
      <Paper p={{ base: "md", md: "xl" }} shadow="xl" w={320}>
        <form
          onSubmit={(e) => {
            e.preventDefault();

            if (mutationAuthNew.isPending || queryAuthChecker.isPending) {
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

            <Text c={"dimmed"}>We have sent a code to your email address.</Text>

            <PinInput
              disabled={mutationAuthNew.isPending || queryAuthChecker.isPending}
              name={"pin"}
              value={pin}
              onChange={(val) => {
                setPin(val);
              }}
              oneTimeCode
              length={6}
              type="number"
            />

            <Group justify="end">
              <Button
                disabled={
                  mutationAuthNew.isPending || queryAuthChecker.isPending
                }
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

            <Button
              type="submit"
              disabled={mutationAuthNew.isPending || queryAuthChecker.isPending}
              loading={mutationAuthNew.isPending || queryAuthChecker.isPending}
            >
              Confirm code
            </Button>
          </Stack>
        </form>
      </Paper>
    </>
  );
}
