import { keepPreviousData, useMutation, useQuery } from "@tanstack/react-query";
import { database } from "../database/database";
import { TypeAvailableComponents, TypeComponentPropsMap } from "./components";

const DB_KEY = "components-defaults";

type TypeComponentsDefaults = {
  [K in TypeAvailableComponents]?: Omit<
    Partial<TypeComponentPropsMap[K]>,
    "children"
  >;
};

async function getComponentsDefaultProps() {
  return await database.get<TypeComponentsDefaults>(DB_KEY);
}

async function setComponentsDefaultProps(defaults: TypeComponentsDefaults) {
  return await database.set(DB_KEY, defaults);
}

function useQueryComponentsDefaultProps() {
  const queryComponentsDefaultProps = useQuery({
    queryKey: [DB_KEY],
    queryFn: getComponentsDefaultProps,
    placeholderData: keepPreviousData,
  });

  return { queryComponentsDefaultProps };
}

function useMutationComponentsDefaultProps() {
  const { queryComponentsDefaultProps } = useQueryComponentsDefaultProps();

  const setDefaults = async (defaults: TypeComponentsDefaults) => {
    await setComponentsDefaultProps(defaults);
    queryComponentsDefaultProps.refetch();
  };

  const mutationComponentsDefaultProps = useMutation({
    mutationKey: [DB_KEY],
    mutationFn: setDefaults,
  });

  return { mutationComponentsDefaultProps };
}

export { useMutationComponentsDefaultProps, useQueryComponentsDefaultProps };
