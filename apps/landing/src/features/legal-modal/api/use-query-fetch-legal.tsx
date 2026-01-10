/**
 * Hook for fetching Terms of Service or Privacy Policy content
 */

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import Markdown from "react-markdown";

const API_URL = import.meta.env.VITE_API_URL ?? "https://api.overcore.dev";

export function useQueryFetchLegal(toLoad: "terms" | "privacy") {
  const query = useQuery({
    queryKey: ["legal", toLoad],
    queryFn: async ({ signal }) => {
      const response = await fetch(`${API_URL}/legal/${toLoad}`, { signal });

      if (!response.ok) {
        throw new Error("Network response was not ok");
      }

      const text = await response.text();

      if (text.trim().length !== 0) {
        return <Markdown>{text}</Markdown>;
      }

      return text;
    },
    placeholderData: keepPreviousData,
  });

  return query;
}
