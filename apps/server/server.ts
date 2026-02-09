import "dotenv/config";
import https from "https";
import http from "http";
import { ensureRequiredEnvVars, getNumberEnvVar } from "./lib/env.ts";
import { ensureMinioConnection } from "./lib/minioClient";
import { ensureRedisConnection } from "./lib/redis";
import { loadRoutes, matchRoute } from "./server/router";
import { logger } from "./lib/logger";
import fs from "fs";

console.clear();

const SERVER_PORT = getNumberEnvVar("PORT", 3000);
const SERVER_HOST = process.env.SERVER_HOST ?? "0.0.0.0";
const PUBLIC_SERVER_HOST = process.env.PUBLIC_SERVER_HOST ?? "localhost";
const DEV_TLS_CERT_PATH = process.env.DEV_TLS_CERT_PATH ?? "./certs/dev-cert.pem";
const DEV_TLS_KEY_PATH = process.env.DEV_TLS_KEY_PATH ?? "./certs/dev-key.pem";

const RAW_ALLOWED_ORIGINS = (process.env.CORS_ALLOWED_ORIGINS ?? "http://localhost:5200")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);
const ALLOW_ALL_ORIGINS = RAW_ALLOWED_ORIGINS.includes("*");
const ALLOWED_METHODS = "GET,POST,PUT,PATCH,DELETE,OPTIONS";

function resolveAllowedOrigin(originHeader?: string | string[]): string | null {
  if (!originHeader) return null;
  const origin = Array.isArray(originHeader) ? originHeader[0] : originHeader;
  if (!origin) return null;
  if (ALLOW_ALL_ORIGINS) return origin;
  return RAW_ALLOWED_ORIGINS.includes(origin) ? origin : null;
}

function applyCorsHeaders(headers: Headers, origin: string | null) {
  if (!origin) return;

  headers.set("Access-Control-Allow-Origin", origin);
  headers.set("Access-Control-Allow-Credentials", "true");

  const vary = headers.get("Vary");
  if (!vary) {
    headers.set("Vary", "Origin");
  } else if (!vary.split(/\s*,\s*/).includes("Origin")) {
    headers.set("Vary", `${vary}, Origin`);
  }
}

async function main() {
  logger.info("[bootstrap] Starting server setup...");

  ensureRequiredEnvVars();

  await ensureMinioConnection();
  await ensureRedisConnection();

  logger.info("[bootstrap] Loading routes...");
  const routes = await loadRoutes();
  logger.info(`[bootstrap] Loaded ${routes.length} route handlers.`);

  // if in development mode, use https server, in prod, use http
  const isProduction = process.env.NODE_ENV === "production";

  logger.info("[server] Starting server as", isProduction ? "HTTP" : "HTTPS");

  const protocol = isProduction ? "http" : "https";
  const publicBaseUrl = `${protocol}://${PUBLIC_SERVER_HOST}:${SERVER_PORT}`;

  const requestHandler = async (req: http.IncomingMessage, res: http.ServerResponse) => {
    const url = new URL(req.url!, publicBaseUrl);
    const method = req.method!.toUpperCase();
    const startTime = Date.now();
    logger.info(`[request] ${method} ${url.pathname} (origin=${req.headers.origin ?? "n/a"})`);

    const route = matchRoute(routes, url.pathname);
    if (!route) {
      logger.warn(`[router] No route found for ${method} ${url.pathname}`);
      res.writeHead(404);
      return res.end("Not Found");
    }

    const allowedOrigin = resolveAllowedOrigin(req.headers.origin);
    if (!allowedOrigin && req.headers.origin) {
      logger.warn(`[cors] Rejected origin ${req.headers.origin}`);
    }

    if (method === "OPTIONS") {
      const preflightHeaders = new Headers({
        "Access-Control-Allow-Methods": ALLOWED_METHODS,
        "Access-Control-Allow-Headers":
          (Array.isArray(req.headers["access-control-request-headers"])
            ? req.headers["access-control-request-headers"][0]
            : req.headers["access-control-request-headers"]) || "Content-Type,Authorization",
        "Access-Control-Max-Age": "86400",
      });

      applyCorsHeaders(preflightHeaders, allowedOrigin);

      logger.info(`[cors] Preflight ${url.pathname} allowed methods ${ALLOWED_METHODS}`);
      res.writeHead(204, Object.fromEntries(preflightHeaders.entries()));
      return res.end();
    }

    const handler = route.handlers[method];
    if (!handler) {
      logger.warn(
        `[router] Method ${method} not allowed for ${
          route.route
        }. Available: ${Object.keys(route.handlers).join(",")}`
      );
      res.writeHead(405);
      return res.end("Method Not Allowed");
    }

    // leer body
    const chunks: Buffer[] = [];
    for await (const chunk of req) chunks.push(chunk);
    const body = chunks.length ? Buffer.concat(chunks) : null;

    // Convert IncomingHttpHeaders to HeadersInit compatible format
    const headersInit: Record<string, string> = {};
    for (const [key, value] of Object.entries(req.headers)) {
      if (typeof value === "string") {
        headersInit[key] = value;
      } else if (Array.isArray(value)) {
        headersInit[key] = value.join(", ");
      }
    }

    const request = new Request(url.toString(), {
      method,
      headers: headersInit,
      body: body ?? null,
    });

    let response: Response;
    try {
      response = await handler(request, { params: route.params });
    } catch (error) {
      logger.error(`[request] Handler error on ${method} ${url.pathname}:`, error);
      res.writeHead(500, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({ error: "Internal Server Error" }));
    }

    applyCorsHeaders(response.headers, allowedOrigin);

    // Build headers correctly without losing Set-Cookie
    const finalHeaders: Record<string, string | string[]> = {};
    const setCookies: string[] = [];

    for (const [key, value] of response.headers.entries()) {
      if (key.toLowerCase() === "set-cookie") {
        setCookies.push(value);
      } else {
        finalHeaders[key] = value;
      }
    }

    if (setCookies.length > 0) {
      finalHeaders["set-cookie"] = setCookies;
    }

    res.writeHead(response.status, finalHeaders);

    const buf = response.body ? Buffer.from(await response.arrayBuffer()) : undefined;
    res.end(buf);

    logger.info(
      `[response] ${method} ${url.pathname} -> ${response.status} (${Date.now() - startTime}ms)`
    );
  };

  const server = isProduction
    ? http.createServer(requestHandler)
    : https.createServer(
        {
          cert: fs.readFileSync(DEV_TLS_CERT_PATH),
          key: fs.readFileSync(DEV_TLS_KEY_PATH),
        },
        requestHandler
      );

  server.listen(SERVER_PORT, SERVER_HOST, () =>
    logger.info(`[server] Listening on ${protocol}://${PUBLIC_SERVER_HOST}:${SERVER_PORT}`)
  );
}

main();
