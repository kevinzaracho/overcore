/**
 * Landing Page Template
 * 
 * A professional landing page inspired by Mantine Studio itself.
 * Features: Hero section, Features grid, How it works, Testimonials, CTA, Footer
 */

import type { PageTemplate } from "./index";
import type { PageNode } from "@shared/schemas";

function generateId(): string {
  return crypto.randomUUID();
}

function createLandingNodes(): PageNode[] {
  // IDs for navigation linking
  const heroId = generateId();
  const featuresId = generateId();
  const howItWorksId = generateId();
  const testimonialsId = generateId();
  const ctaId = generateId();

  return [
    // ========================================
    // HEADER / NAVIGATION
    // ========================================
    {
      id: generateId(),
      type: "Box",
      props: {
        bg: "var(--mantine-color-body)",
        py: "md",
        style: {
          position: "sticky",
          top: 0,
          zIndex: 100,
          borderBottom: "1px solid var(--mantine-color-default-border)",
        },
      },
      children: [
        {
          id: generateId(),
          type: "Container",
          props: { size: "lg" },
          children: [
            {
              id: generateId(),
              type: "Group",
              props: { justify: "space-between", align: "center" },
              children: [
                // Logo
                {
                  id: generateId(),
                  type: "Group",
                  props: { gap: "xs" },
                  children: [
                    {
                      id: generateId(),
                      type: "ThemeIcon",
                      props: { size: "lg", radius: "md", variant: "gradient", gradient: { from: "blue", to: "cyan" } },
                      children: [
                        {
                          id: generateId(),
                          type: "TablerIcon",
                          props: { icon: "IconRocket", size: "1rem" },
                        },
                      ],
                    },
                    {
                      id: generateId(),
                      type: "Text",
                      props: { fw: "700", size: "lg", children: "Mantine Studio" },
                    },
                  ],
                },
                // Navigation Links
                {
                  id: generateId(),
                  type: "Group",
                  props: { gap: "xl", visibleFrom: "sm" },
                  children: [
                    {
                      id: generateId(),
                      type: "Anchor",
                      props: { href: "#features", underline: "never", c: "dimmed", children: "Features" },
                    },
                    {
                      id: generateId(),
                      type: "Anchor",
                      props: { href: "#how-it-works", underline: "never", c: "dimmed", children: "How it Works" },
                    },
                    {
                      id: generateId(),
                      type: "Anchor",
                      props: { href: "#testimonials", underline: "never", c: "dimmed", children: "Testimonials" },
                    },
                  ],
                },
                // CTA Buttons
                {
                  id: generateId(),
                  type: "Group",
                  props: { gap: "sm" },
                  children: [
                    {
                      id: generateId(),
                      type: "Button",
                      props: { variant: "default", children: "Sign In" },
                    },
                    {
                      id: generateId(),
                      type: "Button",
                      props: { variant: "gradient", gradient: { from: "blue", to: "cyan" }, children: "Get Started" },
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },

    // ========================================
    // HERO SECTION
    // ========================================
    {
      id: heroId,
      type: "Box",
      props: {
        py: "xl",
        style: {
          background: "linear-gradient(180deg, var(--mantine-color-blue-light) 0%, var(--mantine-color-body) 100%)",
        },
      },
      children: [
        {
          id: generateId(),
          type: "Container",
          props: { size: "md", py: "xl" },
          children: [
            {
              id: generateId(),
              type: "Stack",
              props: { align: "center", gap: "xl", py: "xl" },
              children: [
                // Badge
                {
                  id: generateId(),
                  type: "Badge",
                  props: {
                    variant: "light",
                    color: "blue",
                    size: "lg",
                    radius: "xl",
                    children: "✨ Now in Beta",
                  },
                },
                // Main Title
                {
                  id: generateId(),
                  type: "Title",
                  props: {
                    order: 1,
                    ta: "center",
                    size: "3rem",
                    children: "Build Beautiful UIs Without Writing Code",
                  },
                },
                // Subtitle
                {
                  id: generateId(),
                  type: "Text",
                  props: {
                    size: "xl",
                    c: "dimmed",
                    ta: "center",
                    maw: 600,
                    children: "The visual design system for Mantine. Create stunning themes, build pages with drag-and-drop, and export production-ready code.",
                  },
                },
                // CTA Buttons
                {
                  id: generateId(),
                  type: "Group",
                  props: { justify: "center", gap: "md", mt: "lg" },
                  children: [
                    {
                      id: generateId(),
                      type: "Button",
                      props: {
                        size: "lg",
                        variant: "gradient",
                        gradient: { from: "blue", to: "cyan" },
                        leftSection: { type: "TablerIcon", props: { icon: "IconRocket", size: "1.25rem" } },
                        children: "Start Building Free",
                      },
                      children: [
                        {
                          id: generateId(),
                          type: "TablerIcon",
                          props: { icon: "IconRocket", size: "1.25rem" },
                          meta: { internal: true, label: "leftSection" },
                        },
                      ],
                    },
                    {
                      id: generateId(),
                      type: "Button",
                      props: {
                        size: "lg",
                        variant: "default",
                        children: "View Documentation",
                      },
                      children: [
                        {
                          id: generateId(),
                          type: "TablerIcon",
                          props: { icon: "IconBook", size: "1.25rem" },
                          meta: { internal: true, label: "leftSection" },
                        },
                      ],
                    },
                  ],
                },
                // Stats
                {
                  id: generateId(),
                  type: "Group",
                  props: { justify: "center", gap: "xl", mt: "xl" },
                  children: [
                    {
                      id: generateId(),
                      type: "Stack",
                      props: { gap: 0, align: "center" },
                      children: [
                        {
                          id: generateId(),
                          type: "Text",
                          props: { size: "xl", fw: "700", children: "80+" },
                        },
                        {
                          id: generateId(),
                          type: "Text",
                          props: { size: "sm", c: "dimmed", children: "Components" },
                        },
                      ],
                    },
                    {
                      id: generateId(),
                      type: "Stack",
                      props: { gap: 0, align: "center" },
                      children: [
                        {
                          id: generateId(),
                          type: "Text",
                          props: { size: "xl", fw: "700", children: "4500+" },
                        },
                        {
                          id: generateId(),
                          type: "Text",
                          props: { size: "sm", c: "dimmed", children: "Icons" },
                        },
                      ],
                    },
                    {
                      id: generateId(),
                      type: "Stack",
                      props: { gap: 0, align: "center" },
                      children: [
                        {
                          id: generateId(),
                          type: "Text",
                          props: { size: "xl", fw: "700", children: "100%" },
                        },
                        {
                          id: generateId(),
                          type: "Text",
                          props: { size: "sm", c: "dimmed", children: "Type-safe" },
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

    // ========================================
    // FEATURES SECTION
    // ========================================
    {
      id: featuresId,
      type: "Box",
      props: { py: "xl", id: "features" },
      children: [
        {
          id: generateId(),
          type: "Container",
          props: { size: "lg", py: "xl" },
          children: [
            // Section Header
            {
              id: generateId(),
              type: "Stack",
              props: { align: "center", gap: "xs", mb: "xl" },
              children: [
                {
                  id: generateId(),
                  type: "Badge",
                  props: { variant: "light", color: "violet", children: "Features" },
                },
                {
                  id: generateId(),
                  type: "Title",
                  props: { order: 2, ta: "center", children: "Everything You Need" },
                },
                {
                  id: generateId(),
                  type: "Text",
                  props: { c: "dimmed", ta: "center", maw: 500, children: "A complete toolkit for building modern web interfaces with Mantine" },
                },
              ],
            },
            // Features Grid
            {
              id: generateId(),
              type: "SimpleGrid",
              props: { cols: 3, spacing: "xl" },
              children: [
                // Feature 1: Visual Theme Editor
                {
                  id: generateId(),
                  type: "Card",
                  props: { padding: "xl", radius: "md", withBorder: true },
                  children: [
                    {
                      id: generateId(),
                      type: "Stack",
                      props: { gap: "md" },
                      children: [
                        {
                          id: generateId(),
                          type: "ThemeIcon",
                          props: { size: "xl", radius: "md", variant: "light", color: "blue" },
                          children: [
                            {
                              id: generateId(),
                              type: "TablerIcon",
                              props: { icon: "IconPalette", size: "1.5rem" },
                            },
                          ],
                        },
                        {
                          id: generateId(),
                          type: "Text",
                          props: { fw: "600", size: "lg", children: "Visual Theme Editor" },
                        },
                        {
                          id: generateId(),
                          type: "Text",
                          props: { c: "dimmed", size: "sm", children: "Create and customize Mantine themes with a complete visual interface. Adjust colors, typography, spacing, and more." },
                        },
                      ],
                    },
                  ],
                },
                // Feature 2: Drag & Drop Builder
                {
                  id: generateId(),
                  type: "Card",
                  props: { padding: "xl", radius: "md", withBorder: true },
                  children: [
                    {
                      id: generateId(),
                      type: "Stack",
                      props: { gap: "md" },
                      children: [
                        {
                          id: generateId(),
                          type: "ThemeIcon",
                          props: { size: "xl", radius: "md", variant: "light", color: "violet" },
                          children: [
                            {
                              id: generateId(),
                              type: "TablerIcon",
                              props: { icon: "IconLayoutDashboard", size: "1.5rem" },
                            },
                          ],
                        },
                        {
                          id: generateId(),
                          type: "Text",
                          props: { fw: "600", size: "lg", children: "Drag & Drop Builder" },
                        },
                        {
                          id: generateId(),
                          type: "Text",
                          props: { c: "dimmed", size: "sm", children: "Build UI pages with 80+ Mantine components. Simply drag, drop, and customize to create beautiful interfaces." },
                        },
                      ],
                    },
                  ],
                },
                // Feature 3: Real-time Preview
                {
                  id: generateId(),
                  type: "Card",
                  props: { padding: "xl", radius: "md", withBorder: true },
                  children: [
                    {
                      id: generateId(),
                      type: "Stack",
                      props: { gap: "md" },
                      children: [
                        {
                          id: generateId(),
                          type: "ThemeIcon",
                          props: { size: "xl", radius: "md", variant: "light", color: "green" },
                          children: [
                            {
                              id: generateId(),
                              type: "TablerIcon",
                              props: { icon: "IconEye", size: "1.5rem" },
                            },
                          ],
                        },
                        {
                          id: generateId(),
                          type: "Text",
                          props: { fw: "600", size: "lg", children: "Real-time Preview" },
                        },
                        {
                          id: generateId(),
                          type: "Text",
                          props: { c: "dimmed", size: "sm", children: "See changes instantly as you design. Visual canvas with node selection and component outline." },
                        },
                      ],
                    },
                  ],
                },
                // Feature 4: Team Collaboration
                {
                  id: generateId(),
                  type: "Card",
                  props: { padding: "xl", radius: "md", withBorder: true },
                  children: [
                    {
                      id: generateId(),
                      type: "Stack",
                      props: { gap: "md" },
                      children: [
                        {
                          id: generateId(),
                          type: "ThemeIcon",
                          props: { size: "xl", radius: "md", variant: "light", color: "orange" },
                          children: [
                            {
                              id: generateId(),
                              type: "TablerIcon",
                              props: { icon: "IconUsers", size: "1.5rem" },
                            },
                          ],
                        },
                        {
                          id: generateId(),
                          type: "Text",
                          props: { fw: "600", size: "lg", children: "Team Collaboration" },
                        },
                        {
                          id: generateId(),
                          type: "Text",
                          props: { c: "dimmed", size: "sm", children: "Work together on design systems. Role-based access with Owner, Editor, and Viewer permissions." },
                        },
                      ],
                    },
                  ],
                },
                // Feature 5: Icon Library
                {
                  id: generateId(),
                  type: "Card",
                  props: { padding: "xl", radius: "md", withBorder: true },
                  children: [
                    {
                      id: generateId(),
                      type: "Stack",
                      props: { gap: "md" },
                      children: [
                        {
                          id: generateId(),
                          type: "ThemeIcon",
                          props: { size: "xl", radius: "md", variant: "light", color: "cyan" },
                          children: [
                            {
                              id: generateId(),
                              type: "TablerIcon",
                              props: { icon: "IconIcons", size: "1.5rem" },
                            },
                          ],
                        },
                        {
                          id: generateId(),
                          type: "Text",
                          props: { fw: "600", size: "lg", children: "4500+ Icons" },
                        },
                        {
                          id: generateId(),
                          type: "Text",
                          props: { c: "dimmed", size: "sm", children: "Full Tabler Icons integration. Search and add beautiful icons to your components instantly." },
                        },
                      ],
                    },
                  ],
                },
                // Feature 6: Type-safe Export
                {
                  id: generateId(),
                  type: "Card",
                  props: { padding: "xl", radius: "md", withBorder: true },
                  children: [
                    {
                      id: generateId(),
                      type: "Stack",
                      props: { gap: "md" },
                      children: [
                        {
                          id: generateId(),
                          type: "ThemeIcon",
                          props: { size: "xl", radius: "md", variant: "light", color: "pink" },
                          children: [
                            {
                              id: generateId(),
                              type: "TablerIcon",
                              props: { icon: "IconCode", size: "1.5rem" },
                            },
                          ],
                        },
                        {
                          id: generateId(),
                          type: "Text",
                          props: { fw: "600", size: "lg", children: "JSON-based DSL" },
                        },
                        {
                          id: generateId(),
                          type: "Text",
                          props: { c: "dimmed", size: "sm", children: "Pages stored as a tree of nodes. Type-safe with full TypeScript support and easy integration." },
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

    // ========================================
    // HOW IT WORKS SECTION
    // ========================================
    {
      id: howItWorksId,
      type: "Box",
      props: { py: "xl", bg: "var(--mantine-color-gray-light)", id: "how-it-works" },
      children: [
        {
          id: generateId(),
          type: "Container",
          props: { size: "lg", py: "xl" },
          children: [
            // Section Header
            {
              id: generateId(),
              type: "Stack",
              props: { align: "center", gap: "xs", mb: "xl" },
              children: [
                {
                  id: generateId(),
                  type: "Badge",
                  props: { variant: "light", color: "teal", children: "How It Works" },
                },
                {
                  id: generateId(),
                  type: "Title",
                  props: { order: 2, ta: "center", children: "Three Simple Steps" },
                },
                {
                  id: generateId(),
                  type: "Text",
                  props: { c: "dimmed", ta: "center", maw: 500, children: "From idea to production in minutes" },
                },
              ],
            },
            // Steps
            {
              id: generateId(),
              type: "SimpleGrid",
              props: { cols: 3, spacing: "xl" },
              children: [
                // Step 1
                {
                  id: generateId(),
                  type: "Stack",
                  props: { align: "center", gap: "md" },
                  children: [
                    {
                      id: generateId(),
                      type: "ThemeIcon",
                      props: { size: 60, radius: "xl", variant: "gradient", gradient: { from: "blue", to: "cyan" } },
                      children: [
                        {
                          id: generateId(),
                          type: "Text",
                          props: { fw: "700", size: "xl", c: "white", children: "1" },
                        },
                      ],
                    },
                    {
                      id: generateId(),
                      type: "Text",
                      props: { fw: "600", size: "lg", ta: "center", children: "Create Project" },
                    },
                    {
                      id: generateId(),
                      type: "Text",
                      props: { c: "dimmed", ta: "center", size: "sm", children: "Start a new project and invite your team members with different access levels." },
                    },
                  ],
                },
                // Step 2
                {
                  id: generateId(),
                  type: "Stack",
                  props: { align: "center", gap: "md" },
                  children: [
                    {
                      id: generateId(),
                      type: "ThemeIcon",
                      props: { size: 60, radius: "xl", variant: "gradient", gradient: { from: "violet", to: "grape" } },
                      children: [
                        {
                          id: generateId(),
                          type: "Text",
                          props: { fw: "700", size: "xl", c: "white", children: "2" },
                        },
                      ],
                    },
                    {
                      id: generateId(),
                      type: "Text",
                      props: { fw: "600", size: "lg", ta: "center", children: "Design Your Theme" },
                    },
                    {
                      id: generateId(),
                      type: "Text",
                      props: { c: "dimmed", ta: "center", size: "sm", children: "Customize colors, typography, spacing and see changes live across all components." },
                    },
                  ],
                },
                // Step 3
                {
                  id: generateId(),
                  type: "Stack",
                  props: { align: "center", gap: "md" },
                  children: [
                    {
                      id: generateId(),
                      type: "ThemeIcon",
                      props: { size: 60, radius: "xl", variant: "gradient", gradient: { from: "teal", to: "green" } },
                      children: [
                        {
                          id: generateId(),
                          type: "Text",
                          props: { fw: "700", size: "xl", c: "white", children: "3" },
                        },
                      ],
                    },
                    {
                      id: generateId(),
                      type: "Text",
                      props: { fw: "600", size: "lg", ta: "center", children: "Build Pages" },
                    },
                    {
                      id: generateId(),
                      type: "Text",
                      props: { c: "dimmed", ta: "center", size: "sm", children: "Drag and drop components to build stunning pages with your custom theme." },
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },

    // ========================================
    // TESTIMONIALS SECTION
    // ========================================
    {
      id: testimonialsId,
      type: "Box",
      props: { py: "xl", id: "testimonials" },
      children: [
        {
          id: generateId(),
          type: "Container",
          props: { size: "lg", py: "xl" },
          children: [
            // Section Header
            {
              id: generateId(),
              type: "Stack",
              props: { align: "center", gap: "xs", mb: "xl" },
              children: [
                {
                  id: generateId(),
                  type: "Badge",
                  props: { variant: "light", color: "yellow", children: "Testimonials" },
                },
                {
                  id: generateId(),
                  type: "Title",
                  props: { order: 2, ta: "center", children: "Loved by Developers" },
                },
              ],
            },
            // Testimonials Grid
            {
              id: generateId(),
              type: "SimpleGrid",
              props: { cols: 3, spacing: "xl" },
              children: [
                // Testimonial 1
                {
                  id: generateId(),
                  type: "Card",
                  props: { padding: "xl", radius: "md", withBorder: true },
                  children: [
                    {
                      id: generateId(),
                      type: "Stack",
                      props: { gap: "md" },
                      children: [
                        {
                          id: generateId(),
                          type: "Text",
                          props: { c: "dimmed", fs: "italic", children: '"Mantine Studio saved us weeks of development time. The visual editor is incredibly intuitive."' },
                        },
                        {
                          id: generateId(),
                          type: "Group",
                          props: { gap: "sm" },
                          children: [
                            {
                              id: generateId(),
                              type: "Avatar",
                              props: { radius: "xl", color: "blue", name: "Sarah Chen" },
                            },
                            {
                              id: generateId(),
                              type: "Stack",
                              props: { gap: 0 },
                              children: [
                                {
                                  id: generateId(),
                                  type: "Text",
                                  props: { fw: "500", size: "sm", children: "Sarah Chen" },
                                },
                                {
                                  id: generateId(),
                                  type: "Text",
                                  props: { size: "xs", c: "dimmed", children: "Tech Lead @ Startup" },
                                },
                              ],
                            },
                          ],
                        },
                      ],
                    },
                  ],
                },
                // Testimonial 2
                {
                  id: generateId(),
                  type: "Card",
                  props: { padding: "xl", radius: "md", withBorder: true },
                  children: [
                    {
                      id: generateId(),
                      type: "Stack",
                      props: { gap: "md" },
                      children: [
                        {
                          id: generateId(),
                          type: "Text",
                          props: { c: "dimmed", fs: "italic", children: '"Finally, a tool that lets designers and developers speak the same language."' },
                        },
                        {
                          id: generateId(),
                          type: "Group",
                          props: { gap: "sm" },
                          children: [
                            {
                              id: generateId(),
                              type: "Avatar",
                              props: { radius: "xl", color: "violet", name: "Marcus Johnson" },
                            },
                            {
                              id: generateId(),
                              type: "Stack",
                              props: { gap: 0 },
                              children: [
                                {
                                  id: generateId(),
                                  type: "Text",
                                  props: { fw: "500", size: "sm", children: "Marcus Johnson" },
                                },
                                {
                                  id: generateId(),
                                  type: "Text",
                                  props: { size: "xs", c: "dimmed", children: "Product Designer" },
                                },
                              ],
                            },
                          ],
                        },
                      ],
                    },
                  ],
                },
                // Testimonial 3
                {
                  id: generateId(),
                  type: "Card",
                  props: { padding: "xl", radius: "md", withBorder: true },
                  children: [
                    {
                      id: generateId(),
                      type: "Stack",
                      props: { gap: "md" },
                      children: [
                        {
                          id: generateId(),
                          type: "Text",
                          props: { c: "dimmed", fs: "italic", children: '"The component library integration is seamless. Best visual builder I\'ve used."' },
                        },
                        {
                          id: generateId(),
                          type: "Group",
                          props: { gap: "sm" },
                          children: [
                            {
                              id: generateId(),
                              type: "Avatar",
                              props: { radius: "xl", color: "teal", name: "Emily Rodriguez" },
                            },
                            {
                              id: generateId(),
                              type: "Stack",
                              props: { gap: 0 },
                              children: [
                                {
                                  id: generateId(),
                                  type: "Text",
                                  props: { fw: "500", size: "sm", children: "Emily Rodriguez" },
                                },
                                {
                                  id: generateId(),
                                  type: "Text",
                                  props: { size: "xs", c: "dimmed", children: "Full-stack Developer" },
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
          ],
        },
      ],
    },

    // ========================================
    // CTA SECTION
    // ========================================
    {
      id: ctaId,
      type: "Box",
      props: {
        py: "xl",
        style: {
          background: "linear-gradient(135deg, var(--mantine-color-blue-6) 0%, var(--mantine-color-violet-6) 100%)",
        },
      },
      children: [
        {
          id: generateId(),
          type: "Container",
          props: { size: "md", py: "xl" },
          children: [
            {
              id: generateId(),
              type: "Stack",
              props: { align: "center", gap: "xl" },
              children: [
                {
                  id: generateId(),
                  type: "Title",
                  props: { order: 2, ta: "center", c: "white", children: "Ready to Build Something Amazing?" },
                },
                {
                  id: generateId(),
                  type: "Text",
                  props: { ta: "center", c: "white", opacity: 0.9, maw: 500, children: "Join thousands of developers who are creating beautiful interfaces with Mantine Studio." },
                },
                {
                  id: generateId(),
                  type: "Group",
                  props: { justify: "center", gap: "md" },
                  children: [
                    {
                      id: generateId(),
                      type: "Button",
                      props: { size: "lg", variant: "white", color: "dark", children: "Start Free Trial" },
                    },
                    {
                      id: generateId(),
                      type: "Button",
                      props: { size: "lg", variant: "outline", color: "white", children: "Schedule Demo" },
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },

    // ========================================
    // FOOTER
    // ========================================
    {
      id: generateId(),
      type: "Box",
      props: { py: "xl", bg: "var(--mantine-color-dark-7)" },
      children: [
        {
          id: generateId(),
          type: "Container",
          props: { size: "lg" },
          children: [
            {
              id: generateId(),
              type: "SimpleGrid",
              props: { cols: 4, spacing: "xl" },
              children: [
                // Company Info
                {
                  id: generateId(),
                  type: "Stack",
                  props: { gap: "md" },
                  children: [
                    {
                      id: generateId(),
                      type: "Group",
                      props: { gap: "xs" },
                      children: [
                        {
                          id: generateId(),
                          type: "ThemeIcon",
                          props: { size: "md", radius: "md", variant: "gradient", gradient: { from: "blue", to: "cyan" } },
                          children: [
                            {
                              id: generateId(),
                              type: "TablerIcon",
                              props: { icon: "IconRocket", size: "0.8rem" },
                            },
                          ],
                        },
                        {
                          id: generateId(),
                          type: "Text",
                          props: { fw: "700", c: "white", children: "Mantine Studio" },
                        },
                      ],
                    },
                    {
                      id: generateId(),
                      type: "Text",
                      props: { size: "sm", c: "dimmed", children: "The visual design system for building beautiful Mantine applications." },
                    },
                  ],
                },
                // Product Links
                {
                  id: generateId(),
                  type: "Stack",
                  props: { gap: "xs" },
                  children: [
                    {
                      id: generateId(),
                      type: "Text",
                      props: { fw: "600", c: "white", mb: "xs", children: "Product" },
                    },
                    {
                      id: generateId(),
                      type: "Anchor",
                      props: { href: "#", c: "dimmed", size: "sm", underline: "hover", children: "Features" },
                    },
                    {
                      id: generateId(),
                      type: "Anchor",
                      props: { href: "#", c: "dimmed", size: "sm", underline: "hover", children: "Pricing" },
                    },
                    {
                      id: generateId(),
                      type: "Anchor",
                      props: { href: "#", c: "dimmed", size: "sm", underline: "hover", children: "Changelog" },
                    },
                  ],
                },
                // Resources Links
                {
                  id: generateId(),
                  type: "Stack",
                  props: { gap: "xs" },
                  children: [
                    {
                      id: generateId(),
                      type: "Text",
                      props: { fw: "600", c: "white", mb: "xs", children: "Resources" },
                    },
                    {
                      id: generateId(),
                      type: "Anchor",
                      props: { href: "#", c: "dimmed", size: "sm", underline: "hover", children: "Documentation" },
                    },
                    {
                      id: generateId(),
                      type: "Anchor",
                      props: { href: "#", c: "dimmed", size: "sm", underline: "hover", children: "Guides" },
                    },
                    {
                      id: generateId(),
                      type: "Anchor",
                      props: { href: "#", c: "dimmed", size: "sm", underline: "hover", children: "API Reference" },
                    },
                  ],
                },
                // Legal Links
                {
                  id: generateId(),
                  type: "Stack",
                  props: { gap: "xs" },
                  children: [
                    {
                      id: generateId(),
                      type: "Text",
                      props: { fw: "600", c: "white", mb: "xs", children: "Legal" },
                    },
                    {
                      id: generateId(),
                      type: "Anchor",
                      props: { href: "#", c: "dimmed", size: "sm", underline: "hover", children: "Privacy Policy" },
                    },
                    {
                      id: generateId(),
                      type: "Anchor",
                      props: { href: "#", c: "dimmed", size: "sm", underline: "hover", children: "Terms of Service" },
                    },
                    {
                      id: generateId(),
                      type: "Anchor",
                      props: { href: "#", c: "dimmed", size: "sm", underline: "hover", children: "Contact" },
                    },
                  ],
                },
              ],
            },
            // Copyright
            {
              id: generateId(),
              type: "Divider",
              props: { my: "xl", color: "dark.5" },
            },
            {
              id: generateId(),
              type: "Group",
              props: { justify: "space-between" },
              children: [
                {
                  id: generateId(),
                  type: "Text",
                  props: { size: "sm", c: "dimmed", children: "© 2024 Mantine Studio. All rights reserved." },
                },
                {
                  id: generateId(),
                  type: "Group",
                  props: { gap: "md" },
                  children: [
                    {
                      id: generateId(),
                      type: "ActionIcon",
                      props: { variant: "subtle", color: "gray", size: "lg" },
                      children: [
                        {
                          id: generateId(),
                          type: "TablerIcon",
                          props: { icon: "IconBrandGithub", size: "1.25rem" },
                        },
                      ],
                    },
                    {
                      id: generateId(),
                      type: "ActionIcon",
                      props: { variant: "subtle", color: "gray", size: "lg" },
                      children: [
                        {
                          id: generateId(),
                          type: "TablerIcon",
                          props: { icon: "IconBrandTwitter", size: "1.25rem" },
                        },
                      ],
                    },
                    {
                      id: generateId(),
                      type: "ActionIcon",
                      props: { variant: "subtle", color: "gray", size: "lg" },
                      children: [
                        {
                          id: generateId(),
                          type: "TablerIcon",
                          props: { icon: "IconBrandDiscord", size: "1.25rem" },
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
  ];
}

export const landingTemplate: PageTemplate = {
  id: "landing",
  name: "Landing Page",
  description: "Professional landing page with hero, features, testimonials and CTA sections",
  category: "marketing",
  icon: "IconRocket",
  nodes: createLandingNodes(),
};
