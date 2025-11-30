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
import { useEffect, useMemo } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { LogoText } from "./LogoText";
import { useQueryAuthChecker } from "./useQueryAuthChecker";
import { useQueryEasdySignIn } from "./useQueryEasySignIn";

export function AuthEasyLogin() {
  const [searchParams] = useSearchParams();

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
      navigate("/auth");
    }
  }, [navigate, user]);

  useQuery({
    queryKey: ["easy-sign-in-login", user],
    enabled: !!user,
    queryFn: async () => {
      if (!user) {
        return;
      }

      const response = await fetch(
        import.meta.env.VITE_API_URL + "/auth/check/easysignin/use",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            username: user.username,
          }),
          credentials: "include",
        }
      );

      if (!response.ok) {
        throw new Error("Failed to log in");
      }

      await queryAuthChecker.refetch();
    },
  });

  return (
    <>
      <Paper p={{ base: "md", md: "xl" }} shadow="xl" w={320}>
        <FocusTrap>
          <Stack gap={"lg"}>
            <LogoText />

            <Title order={2}>Welcome back</Title>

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
