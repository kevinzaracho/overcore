import type { KnipConfig } from "knip";

/**
 * Knip Configuration for Overcore Monorepo
 *
 * This configuration enables dead code detection across the entire monorepo.
 *
 * Commands:
 *   npm run deadcode     - Run knip and show all findings
 *   npm run deadcode:ci  - Run knip in CI mode (fails if any issues found)
 */

const config: KnipConfig = {
  workspaces: {
    // ─────────────────────────────────────────────────────────────
    // ROOT WORKSPACE
    // ─────────────────────────────────────────────────────────────
    ".": {
      entry: ["scripts/*.ts"],
      project: ["scripts/**/*.ts"],
      ignoreDependencies: [
        // node-gyp: Required for native module compilation in npm workspaces
        "node-gyp",
      ],
    },

    // ─────────────────────────────────────────────────────────────
    // APPS
    // ─────────────────────────────────────────────────────────────

    "apps/client": {
      entry: ["src/main.tsx", "scripts/*.ts"],
      project: ["src/**/*.{ts,tsx}", "scripts/**/*.ts"],
      ignoreDependencies: [
        // zustand: Transitive dependency of zundo, used directly in store files
        "zustand",
        // @overcore/shared: Monorepo internal package - SHOULD be added to package.json
        "@overcore/shared",
      ],
    },

    "apps/server": {
      entry: [
        "server.ts",
        "prisma/seed.ts",
        "scripts/*.ts",
        // File-based API routing: each route.ts is an entry point
        "api/**/route.ts",
        "test-email.ts",
      ],
      project: ["**/*.ts", "!node_modules/**"],
      // Disable prisma config loading as it requires DATABASE_URL env var
      prisma: {
        config: [],
      },
    },

    "apps/auth": {
      entry: ["src/main.tsx"],
      project: ["src/**/*.{ts,tsx}"],
    },

    "apps/landing": {
      entry: ["src/main.tsx"],
      project: ["src/**/*.{ts,tsx}"],
      ignoreDependencies: [
        // @overcore/shared: Monorepo internal package - SHOULD be added to package.json
        "@overcore/shared",
      ],
    },

    "apps/preview": {
      entry: ["src/main.tsx"],
      project: ["src/**/*.{ts,tsx}"],
    },

    // ─────────────────────────────────────────────────────────────
    // PACKAGES (Libraries)
    // ─────────────────────────────────────────────────────────────

    "packages/shared": {
      // All subpath exports from package.json are entry points
      entry: [
        "src/index.ts",
        "src/components/index.ts",
        "src/constants/index.ts",
        "src/hooks/index.ts",
        "src/schemas/index.ts",
        "src/types/index.ts",
        "src/utils/index.ts",
      ],
      project: ["src/**/*.{ts,tsx}"],
      // Check unused exports even in entry files (library package)
      includeEntryExports: true,
    },

    "packages/renderer": {
      entry: ["src/index.ts"],
      project: ["src/**/*.{ts,tsx}"],
      includeEntryExports: true,
    },

    "packages/templates": {
      entry: ["src/index.ts"],
      project: ["src/**/*.ts"],
      includeEntryExports: true,
    },

    "packages/fonts": {
      entry: ["src/index.ts"],
      project: ["src/**/*.{ts,tsx}"],
      includeEntryExports: true,
    },

    "packages/examples": {
      entry: ["src/index.ts"],
      project: ["src/**/*.{ts,tsx}"],
      includeEntryExports: true,
    },
  },

  // ─────────────────────────────────────────────────────────────
  // GLOBAL IGNORES
  // ─────────────────────────────────────────────────────────────

  ignore: [
    "**/node_modules/**",
    "**/dist/**",
    "**/certs/**",
    "**/*.d.ts",
    "**/generated/**",
    "tmp/**",
    "logs/**",
    "docs/**",
  ],

  ignoreDependencies: [
    // @types/*: Type-only dependencies are often not directly imported
    "@types/*",
    // glob: Used dynamically in scripts/bump-version.ts
    "glob",
    // dotenv: Used via import "dotenv/config" side-effect import
    "dotenv",
  ],

  // Exports used only within the same file are not considered unused
  ignoreExportsUsedInFile: true,
};

export default config;
