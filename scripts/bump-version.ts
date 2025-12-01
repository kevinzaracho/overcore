#!/usr/bin/env npx tsx
/**
 * Automatic Version Bumper with AI
 * 
 * Analyzes git diff and uses AI to determine the appropriate version bump:
 * - patch (0.0.X): Bug fixes, small changes, refactoring
 * - minor (0.X.0): New features, improvements
 * - major (X.0.0): Breaking changes, major rewrites
 * 
 * Usage: npx tsx scripts/bump-version.ts
 */

import "dotenv/config";
import { execSync } from "child_process";
import * as fs from "fs";
import * as path from "path";

const CLIENT_PACKAGE_PATH = path.resolve(__dirname, "../apps/client/package.json");

type BumpType = "patch" | "minor" | "major";

interface VersionAnalysis {
  bumpType: BumpType;
  reason: string;
}

/**
 * Get the staged git diff
 */
function getStagedDiff(): string {
  try {
    // Get diff of staged changes, excluding lock files and generated files
    const diff = execSync(
      'git diff --cached --stat -- . ":(exclude)package-lock.json" ":(exclude)*.lock" ":(exclude)src/generated/*"',
      { encoding: "utf-8", maxBuffer: 1024 * 1024 * 10 }
    );
    return diff;
  } catch {
    return "";
  }
}

/**
 * Get commit messages from staged changes (if any)
 */
function getStagedFiles(): string[] {
  try {
    const files = execSync("git diff --cached --name-only", { encoding: "utf-8" });
    return files.trim().split("\n").filter(Boolean);
  } catch {
    return [];
  }
}

/**
 * Analyze changes using Claude AI via Anthropic API
 */
async function analyzeWithClaude(diff: string, files: string[]): Promise<VersionAnalysis | null> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  
  if (!apiKey) {
    return null;
  }

  const prompt = buildPrompt(diff, files);

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-3-haiku-20240307",
        max_tokens: 150,
        messages: [{ role: "user", content: prompt }],
      }),
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    const data = (await response.json()) as { content: Array<{ text: string }> };
    const text = data.content[0].text.trim();
    
    const result = JSON.parse(text) as { bumpType: string; reason: string };
    return {
      bumpType: result.bumpType as BumpType,
      reason: result.reason,
    };
  } catch {
    return null;
  }
}

/**
 * Analyze changes using OpenAI GPT
 */
async function analyzeWithGPT(diff: string, files: string[]): Promise<VersionAnalysis | null> {
  const apiKey = process.env.OPENAI_API_KEY;
  
  if (!apiKey) {
    return null;
  }

  const prompt = buildPrompt(diff, files);

  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        max_tokens: 150,
        messages: [{ role: "user", content: prompt }],
      }),
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    const data = (await response.json()) as { choices: Array<{ message: { content: string } }> };
    const text = data.choices[0].message.content.trim();
    
    // Clean markdown if present
    const jsonText = text.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
    const result = JSON.parse(jsonText) as { bumpType: string; reason: string };
    return {
      bumpType: result.bumpType as BumpType,
      reason: result.reason,
    };
  } catch {
    return null;
  }
}

/**
 * Build the prompt for AI analysis
 */
function buildPrompt(diff: string, files: string[]): string {
  return `Analyze these git changes and determine the appropriate semantic version bump.

Files changed:
${files.join("\n")}

Diff summary:
${diff.slice(0, 3000)}

Rules:
- patch (0.0.X): Bug fixes, typos, small refactors, dependency updates, style changes
- minor (0.X.0): New features, new components, significant improvements, new API endpoints
- major (X.0.0): Breaking changes, major architecture changes, incompatible API changes

Respond with ONLY a JSON object (no markdown, no explanation):
{"bumpType": "patch|minor|major", "reason": "brief explanation"}`;
}

/**
 * Analyze changes using AI (tries Claude first, then GPT, then heuristics)
 */
async function analyzeWithAI(diff: string, files: string[]): Promise<VersionAnalysis> {
  // Try Claude first
  const claudeResult = await analyzeWithClaude(diff, files);
  if (claudeResult) {
    console.log("🤖 Using Claude AI");
    return claudeResult;
  }

  // Try GPT
  const gptResult = await analyzeWithGPT(diff, files);
  if (gptResult) {
    console.log("🤖 Using OpenAI GPT");
    return gptResult;
  }

  // Fallback to heuristics
  console.log("⚠️  No API keys found, using heuristic analysis");
  return analyzeWithHeuristics(diff, files);
}

/**
 * Fallback heuristic analysis when AI is not available
 */
function analyzeWithHeuristics(diff: string, files: string[]): VersionAnalysis {
  const filesStr = files.join(" ").toLowerCase();
  const diffLower = diff.toLowerCase();

  // Check for breaking changes indicators
  if (
    filesStr.includes("breaking") ||
    diffLower.includes("breaking change") ||
    diffLower.includes("major rewrite")
  ) {
    return { bumpType: "major", reason: "Breaking changes detected" };
  }

  // Check for new features
  const hasNewFiles = files.some(f => 
    f.includes("/new/") || 
    f.includes("feature") ||
    f.endsWith(".tsx") && !f.includes("fix")
  );
  
  const hasSignificantChanges = 
    files.filter(f => f.endsWith(".ts") || f.endsWith(".tsx")).length > 5;

  if (hasNewFiles || hasSignificantChanges) {
    return { bumpType: "minor", reason: "New features or significant changes" };
  }

  // Default to patch
  return { bumpType: "patch", reason: "Bug fixes or minor changes" };
}

/**
 * Bump the version in package.json
 */
function bumpVersion(bumpType: BumpType): { oldVersion: string; newVersion: string } {
  const packageJson = JSON.parse(fs.readFileSync(CLIENT_PACKAGE_PATH, "utf-8"));
  const oldVersion = packageJson.version;
  
  const [major, minor, patch] = oldVersion.split(".").map(Number);
  
  let newVersion: string;
  switch (bumpType) {
    case "major":
      newVersion = `${major + 1}.0.0`;
      break;
    case "minor":
      newVersion = `${major}.${minor + 1}.0`;
      break;
    case "patch":
    default:
      newVersion = `${major}.${minor}.${patch + 1}`;
      break;
  }

  packageJson.version = newVersion;
  fs.writeFileSync(CLIENT_PACKAGE_PATH, JSON.stringify(packageJson, null, 2) + "\n");

  return { oldVersion, newVersion };
}

/**
 * Main function
 */
async function main() {
  console.log("🔍 Analyzing changes...\n");

  const diff = getStagedDiff();
  const files = getStagedFiles();

  if (files.length === 0) {
    console.log("No staged changes found. Stage your changes first with 'git add'");
    process.exit(0);
  }

  // Skip if only package.json version changed (avoid infinite loop)
  if (files.length === 1 && files[0] === "apps/client/package.json") {
    console.log("Only version file changed, skipping bump");
    process.exit(0);
  }

  console.log(`📁 ${files.length} files changed\n`);

  const analysis = await analyzeWithAI(diff, files);

  console.log(`🤖 AI Analysis: ${analysis.bumpType.toUpperCase()}`);
  console.log(`   Reason: ${analysis.reason}\n`);

  const { oldVersion, newVersion } = bumpVersion(analysis.bumpType);

  console.log(`📦 Version bumped: ${oldVersion} → ${newVersion}`);
  console.log(`\n✅ Don't forget to stage the version change:`);
  console.log(`   git add apps/client/package.json`);
}

main().catch(console.error);
