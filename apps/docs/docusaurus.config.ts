import { themes as prismThemes } from "prism-react-renderer";
import type { Config } from "@docusaurus/types";
import type * as Preset from "@docusaurus/preset-classic";

const isProd = process.env.NODE_ENV === "production";
const APP_URL = process.env.DOCS_APP_URL ?? (isProd ? "https://app.overcore.dev" : "https://app.overcore.test:5200");
const LANDING_URL = process.env.DOCS_LANDING_URL ?? (isProd ? "https://overcore.dev" : "https://landing.overcore.test:5400");

const config: Config = {
  title: "Overcore Docs",
  tagline: "De 0% a 100%: dominá el editor de temas y el page builder",
  favicon: "img/favicon.svg",

  url: "https://docs.overcore.dev",
  baseUrl: "/",

  organizationName: "kvnzrch",
  projectName: "overcore",

  onBrokenLinks: "throw",

  markdown: {
    hooks: {
      onBrokenMarkdownLinks: "warn",
    },
  },

  i18n: {
    defaultLocale: "es",
    locales: ["es"],
  },

  presets: [
    [
      "classic",
      {
        docs: {
          sidebarPath: "./sidebars.ts",
          routeBasePath: "/",
        },
        blog: false,
        theme: {
          customCss: "./src/css/custom.css",
        },
      } satisfies Preset.Options,
    ],
  ],

  plugins: ["./src/plugins/webpack-fix.ts"],

  headTags: [
    {
      tagName: "script",
      attributes: {},
      innerHTML: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','GTM-PZXLCR2F');`,
    },
    {
      tagName: "noscript",
      attributes: {},
      innerHTML: `<iframe src="https://www.googletagmanager.com/ns.html?id=GTM-PZXLCR2F"
height="0" width="0" style="display:none;visibility:hidden"></iframe>`,
    },
  ],

  themeConfig: {
    colorMode: {
      defaultMode: "dark",
      disableSwitch: false, // Enable so our swizzled Mantine toggle renders
      respectPrefersColorScheme: true,
    },
    navbar: {
      title: "Overcore Docs",
      items: [
        {
          type: "docSidebar",
          sidebarId: "docs",
          position: "left",
          label: "Documentación",
        },
        {
          href: APP_URL,
          label: "Abrir App",
          position: "right",
        },
      ],
    },
    footer: {
      style: "dark",
      links: [
        {
          title: "Docs",
          items: [
            {
              label: "Inicio",
              to: "/",
            },
          ],
        },
        {
          title: "Links",
          items: [
            {
              label: "App",
              href: APP_URL,
            },
            {
              label: "Landing",
              href: LANDING_URL,
            },
          ],
        },
      ],
      copyright: `© ${new Date().getFullYear()} Overcore`,
    },
    prism: {
      theme: prismThemes.github,
      darkTheme: prismThemes.dracula,
      additionalLanguages: ["bash", "json", "typescript", "tsx"],
    },
  } satisfies Preset.ThemeConfig,
};

export default config;
