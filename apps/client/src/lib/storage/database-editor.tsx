import { Modal } from "@mantine/core";
import { Dispatch, SetStateAction } from "react";
import { DatabaseEditorContent } from "@components/layout/sidebar/database-editor";

export function DatabaseEditorModal({
  databaseEditorOpened,
  setDatabaseEditorOpened,
}: {
  databaseEditorOpened: boolean;
  setDatabaseEditorOpened: Dispatch<SetStateAction<boolean>>;
}) {
  const opened = databaseEditorOpened;
  const close = () => setDatabaseEditorOpened(false);

  /* const queryDatabase = useQuery({
    queryKey: ["database"],
    queryFn: async () => {
      const entries = await db.entries();

      return entries;
    },
  }); */

  return (
    <Modal.Root
      opened={opened}
      onClose={close}
      fullScreen
      radius={0}
      padding={0}
      transitionProps={{ transition: "fade", duration: 400 }}
      lockScroll={false}
      size={"100%"}
    >
      <Modal.Overlay />
      <Modal.Content>
        {/* <Modal.Header>
          <Modal.Title>Database editor (WIP)</Modal.Title>

          <ActionIcon variant="default" onClick={() => queryDatabase.refetch()}>
            <IconReload size={"1.25rem"} />
          </ActionIcon>
          <Modal.CloseButton />
        </Modal.Header> */}
        <Modal.Body
          w={"100dvw"}
          h={"100dvh"}
          style={{
            overflow: "hidden",
          }}
        >
          <DatabaseEditorContent />
        </Modal.Body>
      </Modal.Content>
    </Modal.Root>
  );
}
