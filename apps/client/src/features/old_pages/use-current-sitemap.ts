import { TreeNodeData } from "@mantine/core";
import { keepPreviousData, useMutation, useQuery } from "@tanstack/react-query";
import { database } from "../database/database";

const DB_KEY = "pages-sitemap";

export function useQueryCurrentSitemap() {
  const queryCurrentSitemap = useQuery({
    queryKey: [DB_KEY],
    queryFn: async () => {
      const readed =
        (await database.get<TreeNodeData[]>(DB_KEY)) ?? ([] as TreeNodeData[]);

      return readed;
    },
    placeholderData: keepPreviousData,
  });

  const mutationCurrentSitemap = useMutation({
    mutationKey: [DB_KEY],
    mutationFn: async (data: TreeNodeData[]) => {
      await database.set(DB_KEY, data);
    },
    onSuccess: () => {
      queryCurrentSitemap.refetch();
    },
  });

  return { queryCurrentSitemap, mutationCurrentSitemap };
}
