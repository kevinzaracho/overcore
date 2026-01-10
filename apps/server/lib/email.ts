import nodemailer from "nodemailer";
import { getBooleanEnvVar, getNumberEnvVar, getRequiredEnvVar } from "./env.ts";
import { logger } from "./logger.ts";

const SMTP_HOST = getRequiredEnvVar("SMTP_HOST");
const SMTP_PORT = getNumberEnvVar("SMTP_PORT");
const SMTP_USER = getRequiredEnvVar("SMTP_USER");
const SMTP_PASS = getRequiredEnvVar("SMTP_PASS");
const SMTP_SECURE = getBooleanEnvVar("SMTP_SECURE", false);
const SMTP_FROM = getRequiredEnvVar("SMTP_FROM");

// Ensure FROM address has proper format
// If it's just an email, wrap it with the app name
const formatFromAddress = (from: string): string => {
  // If it already has angle brackets or is properly formatted, use as-is
  if (from.includes('<') && from.includes('>')) {
    return from;
  }
  // If it's just an email, add the app name
  if (from.includes('@')) {
    return `Overcore <${from}>`;
  }
  return from;
};

logger.info("[email] SMTP Configuration:", {
  host: SMTP_HOST,
  port: SMTP_PORT,
  secure: SMTP_SECURE,
  user: SMTP_USER,
  from: SMTP_FROM,
  // Don't log password for security
});

export const emailTransporter = nodemailer.createTransport({
  host: SMTP_HOST,
  port: SMTP_PORT,
  secure: SMTP_SECURE,
  auth: {
    user: SMTP_USER,
    pass: SMTP_PASS,
  },
});

// Verify SMTP connection on startup
emailTransporter.verify((error, success) => {
  if (error) {
    logger.error("[email] SMTP verification FAILED:", error);
  } else {
    logger.info("[email] SMTP server is ready to send emails");
  }
});

export const DEFAULT_FROM_ADDRESS = formatFromAddress(SMTP_FROM);
