import {
  Icon,
  IconClick,
  IconComponents,
  IconLayout,
  IconProps,
} from "@tabler/icons-react";
import { ForwardRefExoticComponent } from "react";
import { TypeAvailableComponents } from "./components";

interface TypeComponentsByCategory {
  icon: ForwardRefExoticComponent<IconProps & React.RefAttributes<Icon>>;
  category: string;
  components: TypeAvailableComponents[];
}

export const componentsByCategory: TypeComponentsByCategory[] = [
  {
    icon: IconComponents,
    category: "Misc",
    components: ["Box"],
  },
  {
    icon: IconClick,
    category: "Buttons",
    components: ["Button"],
  },
  {
    icon: IconLayout,
    category: "Layout",
    components: ["Group"],
  },
];
