import type { SidebarsConfig } from "@docusaurus/plugin-content-docs";

const sidebars: SidebarsConfig = {
  docs: [
    {
      type: "doc",
      id: "welcome",
      label: "Bienvenido",
    },
    {
      type: "category",
      label: "Primeros pasos",
      items: [
        "getting-started/installation",
        "getting-started/first-theme",
      ],
    },
    {
      type: "category",
      label: "Conceptos",
      items: [
        "concepts/overview",
      ],
    },
    {
      type: "category",
      label: "Componentes",
      items: [
        "components/button",
        "components/card",
      ],
    },
  ],
};

export default sidebars;
