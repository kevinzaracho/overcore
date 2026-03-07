# Overcore · Product Vision

## What is Overcore?

Overcore is a **visual design system platform** for building, customizing, and sharing [Mantine](https://mantine.dev) v8 themes and UI pages. It lets designers and developers collaboratively create complete design systems through a browser-based visual editor — no manual CSS or token editing required.

## Core Product Goals

1. **Visual Theme Editor** — Provide a complete GUI for every Mantine theme token (colors, typography, spacing, shadows, breakpoints, interactions) with instant live preview across all 80+ Mantine components.
2. **Page Builder** — Enable drag-and-drop composition of UI pages using Mantine components stored as a JSON node tree, with a real-time canvas, inspector panel, and Tabler Icons integration.
3. **Collaboration** — Let teams work together on shared projects with role-based access (Owner / Editor / Viewer), multiple themes per project, and session management across devices.
4. **Code Export** — Allow users to export the resulting theme object and page structure as clean, copy-pasteable code ready for use in any Mantine project.
5. **Authentication** — Ship a complete auth flow: email/password registration, email confirmation codes, password recovery, magic-link "Easy Sign-In", avatar upload, and multi-device session management.

## Target Users

- **Frontend developers** building apps with Mantine who want a faster way to define and iterate on themes.
- **Design-focused developers** who prefer visual tools over editing JSON theme objects by hand.
- **Teams** that need a shared source of truth for their design system tokens and page layouts.

## Non-Goals

- Overcore is **not** a generic website builder — it focuses exclusively on the Mantine component ecosystem.
- It does **not** aim to replace Figma or other design tools — it bridges the gap between design tokens and production code.

## Key Metrics

- Time to create a production-ready Mantine theme (target: < 10 minutes).
- Number of theme tokens exposed in the UI (target: 100% of Mantine's `MantineThemeOverride`).
- Successful collaborative editing sessions without conflicts.

## Current State (v4.3)

- Full theme editor with all Mantine theme sections.
- Page builder with component tree, canvas rendering, and property inspector.
- Role-based project collaboration.
- Complete auth system with email-based flows.
- Deployed via Docker / Coolify with PostgreSQL + MinIO.
