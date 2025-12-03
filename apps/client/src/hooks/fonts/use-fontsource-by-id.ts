import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { TypeFontSource } from "./types";

export function useFontsourceById(id?: string) {
  return useQuery({
    placeholderData: keepPreviousData,
    queryKey: ["font", id ?? "undefined"],
    queryFn: async ({ signal }) => {
      if (!id) {
        return null;
      }

      const url = `https://api.fontsource.org/v1/fonts/${id}`;

      const response = await fetch(url, { signal });

      if (!response.ok) {
        throw new Error("Network response was not ok");
      }

      return (await response.json()) as TypeFontSource;
    },
  });
}
