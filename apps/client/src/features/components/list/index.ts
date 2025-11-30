import { lazy, ReactNode } from "react";
import { TypeAvailableComponents } from "../../core/components";

type TypeListComponents = Partial<{
  [key in TypeAvailableComponents]: {
    Main: React.LazyExoticComponent<() => ReactNode>;
    Aside: React.LazyExoticComponent<() => ReactNode>;
  };
}>;

export const listComponents: TypeListComponents = {
  Box: {
    Main: lazy(async () => {
      return import("./box.main");
    }),
    Aside: lazy(async () => {
      return import("./box.aside");
    }),
  },
  Button: {
    Main: lazy(async () => {
      return import("./button.main");
    }),
    Aside: lazy(async () => {
      return import("./button.aside");
    }),
  },
  Group: {
    Main: lazy(async () => {
      return import("./group.main");
    }),
    Aside: lazy(async () => {
      return import("./group.aside");
    }),
  },
};
