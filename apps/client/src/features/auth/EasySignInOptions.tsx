import {
  Avatar,
  Button,
  Group,
  Loader,
  LoadingOverlay,
  Paper,
  Stack,
  Text,
} from "@mantine/core";
import { IconChevronRight } from "@tabler/icons-react";
import { Link } from "react-router";
import type { EasySignInUser } from "@shared/types";
import { useQueryEasdySignIn } from "./useQueryEasySignIn";

export function EasySignInOptions() {
  const { queryEasySignIn } = useQueryEasdySignIn();

  if (queryEasySignIn.isPending) {
    return (
      <Paper withBorder p={"md"}>
        <Group gap={"xs"} wrap="nowrap">
          <Loader size={"xs"} />

          <Text size="xs">Checking for easy sign-in options...</Text>
        </Group>
      </Paper>
    );
  }

  if (!queryEasySignIn.data?.easySignInAvailable) {
    return (
      <Paper withBorder p={"md"}>
        <Text size="xs" c="dimmed">
          No easy sign-in options available.
        </Text>
      </Paper>
    );
  }

  return (
    <Stack pos={"relative"}>
      <LoadingOverlay
        visible={queryEasySignIn.isRefetching}
        overlayProps={{
          backgroundOpacity: 0.75,
          color: "var(--mantine-color-body)",
        }}
      />

      {queryEasySignIn.data.users?.map((user) => {
        return <ButtonUser user={user} key={user.username} />;
      })}
    </Stack>
  );
}

function ButtonUser({ user }: { user: EasySignInUser }) {
  return (
    <>
      <Button
        variant="default"
        h={"auto"}
        py={"xs"}
        ta={"initial"}
        component={Link}
        to={"/auth/continue?username=" + encodeURIComponent(user.username)}
        w={"100%"}
        styles={{
          inner: {
            display: "block",
          },
        }}
      >
        <Group
          w={"100%"}
          gap={"xs"}
          display={"grid"}
          align="center"
          style={{ gridTemplateColumns: "auto 1fr auto" }}
        >
          {!user.avatarUrl ? (
            <Avatar
              variant="gradient"
              size={32}
              name={user.username}
              color="initials"
            />
          ) : null}

          {user.avatarUrl ? (
            <Avatar variant="gradient" size={32} src={user.avatarUrl} />
          ) : null}

          <Stack gap={0}>
            <Text size="xs" fw={500} truncate>
              {user.username}
            </Text>
          </Stack>

          <Stack>
            <IconChevronRight size={"1rem"} />
          </Stack>
        </Group>
      </Button>
    </>
  );
}
