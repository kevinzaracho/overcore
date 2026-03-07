import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, "../../../.env") });

const REQUIRED_ENV_VARS = [
  "DATABASE_URL",
  "MINIO_ENDPOINT",
  "MINIO_ACCESS_KEY",
  "MINIO_SECRET_KEY",
  "MINIO_BUCKETS",
  "MAILGUN_API_KEY",
  "MAILGUN_DOMAIN",
  "MAILGUN_FROM",
] as const;

export type RequiredEnvVar = (typeof REQUIRED_ENV_VARS)[number];

const TRUE_VALUES = new Set(["true", "1", "yes", "on"]);
const FALSE_VALUES = new Set(["false", "0", "no", "off"]);

type MaybeString = string | undefined | null;

function isMissing(value: MaybeString): value is undefined | null {
  return value === undefined || value === null || value.trim() === "";
}

function assertValue(name: string, value: MaybeString): string {
  if (isMissing(value)) {
    throw new Error(`[env] Missing required environment variable: ${name}`);
  }
  return value;
}

export function ensureRequiredEnvVars() {
  console.info(`[env] Validating required environment variables...`);
  const missing = REQUIRED_ENV_VARS.filter((name) => isMissing(process.env[name]));
  if (missing.length > 0) {
    throw new Error(`[env] Missing required environment variables: ${missing.join(", ")}`);
  }
  console.info(
    `[env] All required environment variables are set (${REQUIRED_ENV_VARS.length} expected).`
  );
}

export function getRequiredEnvVar(name: RequiredEnvVar): string {
  return assertValue(name, process.env[name]);
}

export function getNumberEnvVar(name: string, fallback?: number): number {
  const raw = process.env[name];
  if (isMissing(raw)) {
    if (fallback === undefined) {
      throw new Error(`[env] Missing required numeric environment variable: ${name}`);
    }
    return fallback;
  }
  const parsed = Number(raw);
  if (Number.isNaN(parsed)) {
    throw new Error(`[env] Environment variable ${name} must be a valid number.`);
  }
  return parsed;
}

export function getBooleanEnvVar(name: string, fallback?: boolean): boolean {
  const raw = process.env[name];
  if (isMissing(raw)) {
    if (fallback === undefined) {
      throw new Error(`[env] Missing required boolean environment variable: ${name}`);
    }
    return fallback;
  }

  const normalized = raw.toLowerCase();
  if (TRUE_VALUES.has(normalized)) return true;
  if (FALSE_VALUES.has(normalized)) return false;

  throw new Error(
    `[env] Environment variable ${name} must be boolean (true/false, 1/0, yes/no, on/off).`
  );
}
