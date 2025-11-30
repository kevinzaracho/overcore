import { keepPreviousData, useMutation, useQuery } from "@tanstack/react-query";
import { ElementNode } from "../../types";
import { database } from "../database/database";

export function useQueryJSON({ DB_KEY }: { DB_KEY: string }) {
  const queryJSON = useQuery({
    queryKey: [DB_KEY],
    queryFn: async () => {
      const readed =
        (await database.get<ElementNode[]>(DB_KEY)) ?? ([] as ElementNode[]);

      return readed;
    },
    placeholderData: keepPreviousData,
  });

  const mutationJSON = useMutation({
    mutationKey: [DB_KEY],
    mutationFn: async (data: ElementNode[]) => {
      await database.set(DB_KEY, data);
    },
    onSuccess: () => {
      queryJSON.refetch();
    },
  });

  return { queryJSON, mutationJSON };
}
