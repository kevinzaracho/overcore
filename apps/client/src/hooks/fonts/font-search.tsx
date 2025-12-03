import {
  Anchor,
  Box,
  Group,
  Skeleton,
  Stack,
  TextInput,
  UnstyledButton,
} from "@mantine/core";
import { IconSearch } from "@tabler/icons-react";
import { useQuery } from "@tanstack/react-query";
import { useVirtualizer } from "@tanstack/react-virtual";
import fuzzysort from "fuzzysort";
import { useMemo, useRef, useState } from "react";
import { TypeFontFromList } from "./types";
import { useFontsourceById } from "./use-fontsource-by-id";
import { useInjectFontsourceSubset } from "./use-inject-fontsource-subset";

export function FontSearch({
  value,
  onChange,
}: {
  value: string | undefined;
  onChange: (value: string) => void;
}) {
  const [search, setSearch] = useState("");

  const querySearch = useQuery({
    queryKey: ["font-list"],
    queryFn: async ({ signal }) => {
      const query = {
        subsets: "latin",
        type: "google",
      };

      const queryString = new URLSearchParams(query).toString();
      const url = `https://api.fontsource.org/v1/fonts?${queryString}`;

      const response = await fetch(url, { signal });

      if (!response.ok) {
        throw new Error("Network response was not ok");
      }

      const json = (await response.json()) as TypeFontFromList[];

      return json.filter((font) => {
        return font.subsets.includes("latin");
      });
    },
  });

  return (
    <Stack>
      <TextInput
        autoFocus
        value={search}
        onChange={(e) => {
          const newValue = e.currentTarget.value;

          setSearch(newValue);
        }}
        leftSectionPointerEvents="none"
        leftSection={<IconSearch size={"1rem"} />}
        placeholder="Search fonts..."
        inputWrapperOrder={["label", "input", "description", "error"]}
      />

      {querySearch.isPending ? (
        <Stack gap={"xs"}>
          {Array(5)
            .fill(0)
            .map((_, index) => {
              return (
                <Skeleton key={"skeleton-loading-font" + index}>
                  Loading...
                </Skeleton>
              );
            })}
        </Stack>
      ) : null}

      {querySearch.isSuccess &&
      querySearch.data &&
      Array.isArray(querySearch.data) ? (
        <>
          <FontList
            fonts={querySearch.data}
            search={search}
            value={value}
            onChange={onChange}
          />
        </>
      ) : null}
    </Stack>
  );
}

function FontList({
  fonts,
  search,
  onChange,
  value,
}: {
  fonts: TypeFontFromList[];
  search: string;
  value: string | undefined;
  onChange: (value: string) => void;
}) {
  const filteredFonts = useMemo(() => {
    if (search.length === 0) {
      return fonts;
    }

    return fuzzysort
      .go(search, fonts, {
        keys: ["family"],
      })
      .map((result) => {
        return {
          ...result.obj,
        };
      });
  }, [search, fonts]);

  const parentRef = useRef(null);

  // eslint-disable-next-line react-hooks/incompatible-library -- Lo que hace esto es: Virtualizar la lista de fuentes para mejorar el rendimiento al renderizar muchas fuentes.
  const rowVirtualizer = useVirtualizer({
    count: filteredFonts.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 20,
    overscan: 5,
  });

  return (
    <>
      <Box
        ref={parentRef}
        h={250}
        style={{
          overflow: "hidden",
          overflowY: "auto",
        }}
      >
        <Box pos={"relative"} h={rowVirtualizer.getTotalSize()}>
          {rowVirtualizer.getVirtualItems().map((virtualRow) => {
            const font = filteredFonts[virtualRow.index];

            if (!font) {
              return null;
            }

            return (
              <Box
                key={virtualRow.index}
                pos={"absolute"}
                top={0}
                left={0}
                h={virtualRow.size}
                style={{
                  textOverflow: "ellipsis",
                  overflow: "hidden",
                  textWrap: "nowrap",
                  transform: `translateY(${virtualRow.start}px)`,
                }}
              >
                <FontLoader font={font} value={value} onChange={onChange} />
              </Box>
            );
          })}
        </Box>
      </Box>
    </>
  );
}

function FontLoader({
  font,
  value,
  onChange,
}: {
  font: TypeFontFromList;
  value: string | undefined;
  onChange: (value: string) => void;
}) {
  const queryFont = useFontsourceById(font.id);

  useInjectFontsourceSubset(queryFont.data, "latin");

  return (
    <Group gap={"xs"} h={20} style={{ overflow: "hidden" }} wrap="nowrap">
      <Skeleton visible={queryFont.isPending}>
        {value === font.id ? (
          <Anchor
            onClick={() => {
              onChange(font.id);
            }}
            display={"block"}
            ff={
              queryFont.data?.family
                ? `'${queryFont.data?.family}', ${queryFont.data.category}`
                : undefined
            }
            fz={"1rem"}
            lh={1}
          >
            {font.family}
          </Anchor>
        ) : null}
        {value !== font.id ? (
          <UnstyledButton
            onClick={() => {
              onChange(font.id);
            }}
            display={"block"}
            ff={
              queryFont.data?.family
                ? `'${queryFont.data?.family}', ${queryFont.data.category}`
                : undefined
            }
            fz={"1rem"}
            lh={1}
          >
            {font.family}
          </UnstyledButton>
        ) : null}
      </Skeleton>
    </Group>
  );
}
