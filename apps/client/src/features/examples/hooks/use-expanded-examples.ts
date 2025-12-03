import { keepPreviousData, useMutation, useQuery } from "@tanstack/react-query";
import { database } from "@lib/storage/database";
import { exampleComponentsSorted } from "../components/exampleComponents";

const DB_KEY = "expanded-examples";

export function useExpandedExamples() {
  const queryExpandedExamples = useQuery({
    queryKey: [DB_KEY],
    queryFn: async () => {
      const value =
        (await database.get<string[]>(DB_KEY)) ?? exampleComponentsSorted;

      return value;
    },
    placeholderData: keepPreviousData,
  });

  const mutationExpandedExamples = useMutation({
    mutationKey: [DB_KEY],
    mutationFn: async (value: string[]) => {
      await database.set(DB_KEY, value);

      queryExpandedExamples.refetch();

      return value;
    },
  });

  return {
    queryExpandedExamples,
    mutationExpandedExamples,
  };
}
