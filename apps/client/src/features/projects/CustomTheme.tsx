import {
  Alert,
  Box,
  Center,
  Loader,
  Stack,
  useComputedColorScheme,
} from "@mantine/core";
import { Editor } from "@monaco-editor/react";
import { Dispatch, SetStateAction } from "react";

export function CustomTheme({
  editorValue,
  setEditorValue,
  disabled,
}: {
  editorValue: string;
  setEditorValue: Dispatch<SetStateAction<string>>;
  disabled: boolean;
}) {
  const scheme = useComputedColorScheme(undefined, {
    getInitialValueInEffect: false,
  });

  return (
    <Stack>
      <Alert title="Custom Theme Editor">
        Note that we currently not accept the following properties:
        <br /> activeClassName, focusClassName, other, and components.
      </Alert>

      <Box h={"30rem"} opacity={disabled ? 0.5 : 1}>
        <Editor
          height={"100%"}
          language="json"
          theme={scheme === "light" ? "vs-light" : "vs-dark"}
          value={editorValue}
          onChange={(value) => {
            setEditorValue(value ?? "");
          }}
          loading={
            <Center h={"100%"}>
              <Loader />
            </Center>
          }
          options={{
            minimap: { enabled: true },
            lineNumbers: "on",
            automaticLayout: true,
            readOnly: disabled,
          }}
        />
      </Box>
    </Stack>
  );
}
