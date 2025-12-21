/**
 * Landing Page Template
 *
 * A modern SaaS landing page with hero, features, stats, and CTA sections.
 */

import type { PageTemplate } from "./index";
import type { PageNode } from "@shared/schemas";

function generateId(): string {
  return crypto.randomUUID();
}

function createLandingNodes(): PageNode[] {
  return [
    // HERO SECTION
    {
      id: generateId(),
      type: "Container",
      props: { size: "lg", py: "xl" },
      children: [
        {
          id: generateId(),
          type: "Stack",
          props: { align: "center", gap: "xl", py: "xl" },
          children: [
            {
              id: generateId(),
              type: "Badge",
              props: { variant: "light", color: "blue", size: "lg", radius: "xl", children: "✨ Introducing v2.0" },
            },
            {
              id: generateId(),
              type: "Title",
              props: { order: 1, ta: "center", size: "3rem", children: "Build Amazing Products Faster" },
            },
            {
              id: generateId(),
              type: "Text",
              props: { size: "xl", c: "dimmed", ta: "center", maw: 600, children: "The all-in-one platform that helps teams ship products 10x faster. Start building today." },
            },
            {
              id: generateId(),
              type: "Group",
              props: { justify: "center", gap: "md" },
              children: [
                {
                  id: generateId(),
                  type: "Button",
                  props: { size: "lg", variant: "filled", children: "Get Started Free", leftSection: { id: generateId(), type: "TablerIcon", props: { icon: "IconRocket", size: "1.25rem" }, children: [] } },
                },
                {
                  id: generateId(),
                  type: "Button",
                  props: { size: "lg", variant: "light", children: "View Demo", leftSection: { id: generateId(), type: "TablerIcon", props: { icon: "IconPlayerPlay", size: "1.25rem" }, children: [] } },
                },
              ],
            },
          ],
        },
      ],
    },

    // FEATURES SECTION
    {
      id: generateId(),
      type: "Box",
      props: { bg: "var(--mantine-color-gray-light)", py: "xl" },
      children: [
        {
          id: generateId(),
          type: "Container",
          props: { size: "lg" },
          children: [
            {
              id: generateId(),
              type: "Stack",
              props: { gap: "xl" },
              children: [
                {
                  id: generateId(),
                  type: "Stack",
                  props: { align: "center", gap: "xs" },
                  children: [
                    { id: generateId(), type: "Text", props: { c: "blue", fw: "600", tt: "uppercase", size: "sm", children: "Features" } },
                    { id: generateId(), type: "Title", props: { order: 2, ta: "center", children: "Everything you need to succeed" } },
                    { id: generateId(), type: "Text", props: { c: "dimmed", ta: "center", maw: 500, children: "Powerful features designed to help you build, launch, and grow." } },
                  ],
                },
                {
                  id: generateId(),
                  type: "SimpleGrid",
                  props: { cols: 3, spacing: "xl" },
                  children: [
                    {
                      id: generateId(),
                      type: "Card",
                      props: { padding: "xl", radius: "md" },
                      children: [
                        {
                          id: generateId(),
                          type: "Stack",
                          props: { gap: "md" },
                          children: [
                            { id: generateId(), type: "ThemeIcon", props: { size: 50, radius: "md", variant: "light", color: "blue" }, children: [{ id: generateId(), type: "TablerIcon", props: { icon: "IconBolt", size: "1.5rem" }, children: [] }] },
                            { id: generateId(), type: "Text", props: { fw: "600", size: "lg", children: "Lightning Fast" } },
                            { id: generateId(), type: "Text", props: { c: "dimmed", size: "sm", children: "Built for performance. Optimized to deliver the fastest experience." } },
                          ],
                        },
                      ],
                    },
                    {
                      id: generateId(),
                      type: "Card",
                      props: { padding: "xl", radius: "md" },
                      children: [
                        {
                          id: generateId(),
                          type: "Stack",
                          props: { gap: "md" },
                          children: [
                            { id: generateId(), type: "ThemeIcon", props: { size: 50, radius: "md", variant: "light", color: "green" }, children: [{ id: generateId(), type: "TablerIcon", props: { icon: "IconShield", size: "1.5rem" }, children: [] }] },
                            { id: generateId(), type: "Text", props: { fw: "600", size: "lg", children: "Secure by Default" } },
                            { id: generateId(), type: "Text", props: { c: "dimmed", size: "sm", children: "Enterprise-grade security with end-to-end encryption." } },
                          ],
                        },
                      ],
                    },
                    {
                      id: generateId(),
                      type: "Card",
                      props: { padding: "xl", radius: "md" },
                      children: [
                        {
                          id: generateId(),
                          type: "Stack",
                          props: { gap: "md" },
                          children: [
                            { id: generateId(), type: "ThemeIcon", props: { size: 50, radius: "md", variant: "light", color: "violet" }, children: [{ id: generateId(), type: "TablerIcon", props: { icon: "IconPuzzle", size: "1.5rem" }, children: [] }] },
                            { id: generateId(), type: "Text", props: { fw: "600", size: "lg", children: "Fully Extensible" } },
                            { id: generateId(), type: "Text", props: { c: "dimmed", size: "sm", children: "Connect with hundreds of integrations or build your own." } },
                          ],
                        },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },

    // STATS SECTION
    {
      id: generateId(),
      type: "Container",
      props: { size: "lg", py: "xl" },
      children: [
        {
          id: generateId(),
          type: "SimpleGrid",
          props: { cols: 4, spacing: "xl" },
          children: [
            { id: generateId(), type: "Stack", props: { align: "center", gap: "xs" }, children: [{ id: generateId(), type: "Title", props: { order: 2, c: "blue", children: "10K+" } }, { id: generateId(), type: "Text", props: { c: "dimmed", children: "Happy Customers" } }] },
            { id: generateId(), type: "Stack", props: { align: "center", gap: "xs" }, children: [{ id: generateId(), type: "Title", props: { order: 2, c: "blue", children: "99.9%" } }, { id: generateId(), type: "Text", props: { c: "dimmed", children: "Uptime SLA" } }] },
            { id: generateId(), type: "Stack", props: { align: "center", gap: "xs" }, children: [{ id: generateId(), type: "Title", props: { order: 2, c: "blue", children: "50M+" } }, { id: generateId(), type: "Text", props: { c: "dimmed", children: "API Requests/Day" } }] },
            { id: generateId(), type: "Stack", props: { align: "center", gap: "xs" }, children: [{ id: generateId(), type: "Title", props: { order: 2, c: "blue", children: "24/7" } }, { id: generateId(), type: "Text", props: { c: "dimmed", children: "Support Available" } }] },
          ],
        },
      ],
    },

    // CTA SECTION
    {
      id: generateId(),
      type: "Box",
      props: { bg: "blue", py: "xl" },
      children: [
        {
          id: generateId(),
          type: "Container",
          props: { size: "md" },
          children: [
            {
              id: generateId(),
              type: "Stack",
              props: { align: "center", gap: "lg", py: "xl" },
              children: [
                { id: generateId(), type: "Title", props: { order: 2, c: "white", ta: "center", children: "Ready to get started?" } },
                { id: generateId(), type: "Text", props: { c: "white", ta: "center", opacity: 0.9, maw: 400, children: "Join thousands of teams already using our platform." } },
                {
                  id: generateId(),
                  type: "Group",
                  props: { gap: "md" },
                  children: [
                    { id: generateId(), type: "Button", props: { size: "lg", variant: "white", color: "blue", children: "Start Free Trial" } },
                    { id: generateId(), type: "Button", props: { size: "lg", variant: "outline", color: "white", children: "Contact Sales" } },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  ];
}

export const landingTemplate: PageTemplate = {
  id: "landing",
  name: "Landing Page",
  description: "Modern SaaS landing page with hero, features, stats, and CTA",
  category: "marketing",
  icon: "IconRocket",
  nodes: createLandingNodes(),
};
