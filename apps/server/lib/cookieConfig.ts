import { getBooleanEnvVar } from "./env.ts";
import type { CookieDeleteOptions, CookieSetOptions, SameSiteValue } from "./withCookiesResponse";

const NODE_ENV = process.env.NODE_ENV ?? "development";
const IS_PRODUCTION = NODE_ENV === "production";

const DEFAULT_COOKIE_PATH = process.env.COOKIE_PATH ?? "/";
const DEFAULT_COOKIE_DOMAIN = process.env.COOKIE_DOMAIN;
const DEFAULT_COOKIE_SAME_SITE =
  (process.env.COOKIE_SAMESITE as SameSiteValue | undefined) ?? (IS_PRODUCTION ? "Lax" : "None");
const DEFAULT_COOKIE_SECURE = getBooleanEnvVar("COOKIE_SECURE", IS_PRODUCTION);
const DEFAULT_COOKIE_HTTP_ONLY = true;

const SESSION_COOKIE_NAME = process.env.SESSION_COOKIE_NAME ?? "session";
const SESSION_COOKIE_DOMAIN = process.env.SESSION_COOKIE_DOMAIN ?? DEFAULT_COOKIE_DOMAIN;
const SESSION_COOKIE_SAME_SITE =
  (process.env.SESSION_COOKIE_SAMESITE as SameSiteValue | undefined) ?? DEFAULT_COOKIE_SAME_SITE;
const SESSION_COOKIE_SECURE = getBooleanEnvVar("SESSION_COOKIE_SECURE", DEFAULT_COOKIE_SECURE);
const SESSION_COOKIE_HTTP_ONLY = DEFAULT_COOKIE_HTTP_ONLY;

const EASY_SIGNIN_COOKIE_NAME = process.env.EASY_SIGNIN_COOKIE_NAME ?? "easySignIn";
const EASY_SIGNIN_COOKIE_DOMAIN = process.env.EASY_SIGNIN_COOKIE_DOMAIN ?? DEFAULT_COOKIE_DOMAIN;
const EASY_SIGNIN_COOKIE_SAME_SITE =
  (process.env.EASY_SIGNIN_COOKIE_SAMESITE as SameSiteValue | undefined) ?? DEFAULT_COOKIE_SAME_SITE;
const EASY_SIGNIN_COOKIE_SECURE = getBooleanEnvVar(
  "EASY_SIGNIN_COOKIE_SECURE",
  DEFAULT_COOKIE_SECURE
);
const EASY_SIGNIN_COOKIE_HTTP_ONLY = DEFAULT_COOKIE_HTTP_ONLY;

export const COOKIE_NAMES = {
  session: SESSION_COOKIE_NAME,
  easySignIn: EASY_SIGNIN_COOKIE_NAME,
} as const;

type BaseCookieSettings = {
  name: string;
  domain?: string | undefined;
  path: string;
  sameSite: SameSiteValue;
  secure: boolean;
  httpOnly: boolean;
};

const SESSION_COOKIE_SETTINGS: BaseCookieSettings = {
  name: SESSION_COOKIE_NAME,
  domain: SESSION_COOKIE_DOMAIN,
  path: DEFAULT_COOKIE_PATH,
  sameSite: SESSION_COOKIE_SAME_SITE,
  secure: SESSION_COOKIE_SECURE,
  httpOnly: SESSION_COOKIE_HTTP_ONLY,
};

const EASY_SIGNIN_COOKIE_SETTINGS: BaseCookieSettings = {
  name: EASY_SIGNIN_COOKIE_NAME,
  domain: EASY_SIGNIN_COOKIE_DOMAIN,
  path: DEFAULT_COOKIE_PATH,
  sameSite: EASY_SIGNIN_COOKIE_SAME_SITE,
  secure: EASY_SIGNIN_COOKIE_SECURE,
  httpOnly: EASY_SIGNIN_COOKIE_HTTP_ONLY,
};

function buildCookie(
  settings: BaseCookieSettings,
  value: string,
  expires: Date,
  maxAge?: number
): CookieSetOptions {
  return {
    ...settings,
    value,
    expires,
    ...(typeof maxAge === "number" ? { maxAge } : {}),
  } satisfies CookieSetOptions;
}

function buildRemoval(settings: BaseCookieSettings): CookieDeleteOptions {
  return {
    ...settings,
  } satisfies CookieDeleteOptions;
}

export function buildSessionCookie(value: string, expires: Date): CookieSetOptions {
  return buildCookie(SESSION_COOKIE_SETTINGS, value, expires);
}

export function buildSessionRemoval(): CookieDeleteOptions {
  return buildRemoval(SESSION_COOKIE_SETTINGS);
}

export function buildEasySignInCookie(
  value: string,
  expires: Date,
  maxAgeSeconds?: number
): CookieSetOptions {
  return buildCookie(EASY_SIGNIN_COOKIE_SETTINGS, value, expires, maxAgeSeconds);
}

// ─── Admin Session Cookie ───────────────────────────────────────

const ADMIN_SESSION_COOKIE_NAME = process.env.ADMIN_SESSION_COOKIE_NAME ?? "admin_session";
const ADMIN_SESSION_COOKIE_DOMAIN = process.env.ADMIN_COOKIE_DOMAIN ?? DEFAULT_COOKIE_DOMAIN;
const ADMIN_SESSION_COOKIE_SAME_SITE =
  (process.env.ADMIN_SESSION_COOKIE_SAMESITE as SameSiteValue | undefined) ?? DEFAULT_COOKIE_SAME_SITE;
const ADMIN_SESSION_COOKIE_SECURE = getBooleanEnvVar("ADMIN_SESSION_COOKIE_SECURE", DEFAULT_COOKIE_SECURE);
const ADMIN_SESSION_COOKIE_HTTP_ONLY = DEFAULT_COOKIE_HTTP_ONLY;

const ADMIN_SESSION_COOKIE_SETTINGS: BaseCookieSettings = {
  name: ADMIN_SESSION_COOKIE_NAME,
  domain: ADMIN_SESSION_COOKIE_DOMAIN,
  path: DEFAULT_COOKIE_PATH,
  sameSite: ADMIN_SESSION_COOKIE_SAME_SITE,
  secure: ADMIN_SESSION_COOKIE_SECURE,
  httpOnly: ADMIN_SESSION_COOKIE_HTTP_ONLY,
};

export function buildAdminSessionCookie(value: string, expires: Date): CookieSetOptions {
  return buildCookie(ADMIN_SESSION_COOKIE_SETTINGS, value, expires);
}

export function buildAdminSessionRemoval(): CookieDeleteOptions {
  return buildRemoval(ADMIN_SESSION_COOKIE_SETTINGS);
}

export const ADMIN_COOKIE_NAMES = {
  adminSession: ADMIN_SESSION_COOKIE_NAME,
} as const;
