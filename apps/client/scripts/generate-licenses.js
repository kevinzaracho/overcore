#!/usr/bin/env node
/**
 * Script to generate licenses.json from all production dependencies
 * Run during build to ensure licenses are always up to date
 */

import { init } from "license-checker";
import { writeFileSync, mkdirSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = join(__dirname, "..", "..", "..");
const outputPath = join(__dirname, "..", "src", "generated", "licenses.json");

// Ensure the output directory exists
mkdirSync(dirname(outputPath), { recursive: true });

// Collect licenses from the monorepo root
init(
  {
    start: rootDir,
    excludePrivatePackages: true,
  },
  (err, packages) => {
    if (err) {
      console.error("Error generating licenses:", err);
      process.exit(1);
    }

    // Transform the data into a cleaner format
    const licenses = Object.entries(packages)
      .map(([name, info]) => {
        // Extract package name and version from the key (e.g., "react@18.2.0")
        const atIndex = name.lastIndexOf("@");
        const packageName = atIndex > 0 ? name.slice(0, atIndex) : name;
        const version = atIndex > 0 ? name.slice(atIndex + 1) : "";

        return {
          name: packageName,
          version,
          license: info.licenses || "Unknown",
          repository: info.repository || null,
          publisher: info.publisher || null,
          url: info.url || null,
        };
      })
      // Sort alphabetically by package name
      .sort((a, b) => a.name.localeCompare(b.name));

    // Group by license type for summary
    const licenseGroups = {};
    for (const pkg of licenses) {
      const licenseType = Array.isArray(pkg.license)
        ? pkg.license.join(", ")
        : pkg.license;
      if (!licenseGroups[licenseType]) {
        licenseGroups[licenseType] = 0;
      }
      licenseGroups[licenseType]++;
    }

    const output = {
      generatedAt: new Date().toISOString(),
      totalPackages: licenses.length,
      summary: licenseGroups,
      packages: licenses,
    };

    writeFileSync(outputPath, JSON.stringify(output, null, 2));
    console.log(
      `✓ Generated licenses.json with ${licenses.length} packages at ${outputPath}`
    );
  }
);
