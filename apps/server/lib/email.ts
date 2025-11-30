import nodemailer from "nodemailer";
import { getBooleanEnvVar, getNumberEnvVar, getRequiredEnvVar } from "./env.ts";

const SMTP_HOST = getRequiredEnvVar("SMTP_HOST");
const SMTP_PORT = getNumberEnvVar("SMTP_PORT");
const SMTP_USER = getRequiredEnvVar("SMTP_USER");
const SMTP_PASS = getRequiredEnvVar("SMTP_PASS");
const SMTP_SECURE = getBooleanEnvVar("SMTP_SECURE", false);
const SMTP_FROM = getRequiredEnvVar("SMTP_FROM");

export const emailTransporter = nodemailer.createTransport({
  host: SMTP_HOST,
  port: SMTP_PORT,
  secure: SMTP_SECURE,
  auth: {
    user: SMTP_USER,
    pass: SMTP_PASS,
  },
});

export const DEFAULT_FROM_ADDRESS = SMTP_FROM;
