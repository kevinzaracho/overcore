import { readFileSync } from "fs";
import { join } from "path";

// Read the generated licenses.json from the client app
// This file is generated during client build by generate-licenses.js
function getLicensesData() {
  try {
    // process.cwd() is apps/server, go up to monorepo root then to client
    const licensesPath = join(
      process.cwd(),
      "..",
      "client",
      "src",
      "generated",
      "licenses.json"
    );
    const data = readFileSync(licensesPath, "utf-8");
    return JSON.parse(data);
  } catch (error) {
    console.error("Failed to read licenses:", error);
    // Return a minimal response if the file doesn't exist yet
    return {
      generatedAt: new Date().toISOString(),
      totalPackages: 0,
      summary: {},
      packages: [],
    };
  }
}

export function GET() {
  const licenses = getLicensesData();

  return new Response(JSON.stringify(licenses), {
    headers: { "Content-Type": "application/json" },
  });
}
