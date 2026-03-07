import { getRequiredEnvVar } from "./env.ts";
import { logger } from "./logger.ts";

const MAILGUN_API_KEY = getRequiredEnvVar("MAILGUN_API_KEY");
const MAILGUN_DOMAIN = getRequiredEnvVar("MAILGUN_DOMAIN");
const MAILGUN_FROM = getRequiredEnvVar("MAILGUN_FROM");
const MAILGUN_API_URL = process.env["MAILGUN_API_URL"] ?? "https://api.mailgun.net";

/**
 * Ensure FROM address has proper format.
 * If it's just an email, wrap it with the app name.
 */
function formatFromAddress(from: string): string {
  if (from.includes("<") && from.includes(">")) {
    return from;
  }
  if (from.includes("@")) {
    return `Overcore <${from}>`;
  }
  return from;
}

export const DEFAULT_FROM_ADDRESS = formatFromAddress(MAILGUN_FROM);

/** Options accepted by {@link sendEmail}. */
export interface SendEmailOptions {
  /** Recipient — e.g. `"user@example.com"` or `"Name <user@example.com>"` */
  to: string;
  subject: string;
  text: string;
  html: string;
  /** Sender override (defaults to {@link DEFAULT_FROM_ADDRESS}). */
  from?: string;
  /** Sets X-Priority / Importance headers when `"high"`. */
  priority?: "high" | "normal" | "low";
}

/** Result returned by the Mailgun `/messages` endpoint. */
export interface SendEmailResult {
  id: string;
  message: string;
}

/**
 * Send an email through the Mailgun HTTP API.
 *
 * Uses native `fetch` — zero extra dependencies.
 * A single HTTP POST is dramatically faster than opening an SMTP connection
 * (no TCP handshake, TLS negotiation, AUTH, MAIL/RCPT/DATA dance).
 */
export async function sendEmail(
  options: SendEmailOptions,
): Promise<SendEmailResult> {
  const from = options.from ?? DEFAULT_FROM_ADDRESS;

  const form = new FormData();
  form.append("from", from);
  form.append("to", options.to);
  form.append("subject", options.subject);
  form.append("text", options.text);
  form.append("html", options.html);

  // Map priority to standard email headers
  if (options.priority === "high") {
    form.append("h:X-Priority", "1");
    form.append("h:X-MSMail-Priority", "High");
    form.append("h:Importance", "High");
  } else if (options.priority === "low") {
    form.append("h:X-Priority", "5");
    form.append("h:X-MSMail-Priority", "Low");
    form.append("h:Importance", "Low");
  }

  const url = `${MAILGUN_API_URL}/v3/${MAILGUN_DOMAIN}/messages`;
  const auth = Buffer.from(`api:${MAILGUN_API_KEY}`).toString("base64");

  const response = await fetch(url, {
    method: "POST",
    headers: { Authorization: `Basic ${auth}` },
    body: form,
  });

  if (!response.ok) {
    const errorBody = await response.text();
    logger.error("[email] Mailgun API error:", {
      status: response.status,
      body: errorBody,
    });
    throw new Error(
      `Mailgun API error ${response.status}: ${errorBody}`,
    );
  }

  const result = (await response.json()) as SendEmailResult;
  logger.info("[email] Sent via Mailgun API:", {
    id: result.id,
    to: options.to,
    subject: options.subject,
  });

  return result;
}

logger.info("[email] Mailgun API Configuration:", {
  domain: MAILGUN_DOMAIN,
  from: DEFAULT_FROM_ADDRESS,
  apiUrl: MAILGUN_API_URL,
});
