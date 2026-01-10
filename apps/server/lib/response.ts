import type { ZodError } from "zod";
import { treeifyError } from "zod";
import { logger } from "./logger.ts";

const JSON_HEADERS = { "Content-Type": "application/json" } as const;

/**
 * Standard success response
 */
export function success<T>(data: T, status: number = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: JSON_HEADERS,
  });
}

/**
 * Standard error response
 */
export function error(message: string, status: number = 400): Response {
  return new Response(JSON.stringify({ error: true, message }), {
    status,
    headers: JSON_HEADERS,
  });
}

/**
 * Bad request response (400)
 */
export function badRequest(message: string = "Bad request"): Response {
  return new Response(JSON.stringify({ error: true, message }), {
    status: 400,
    headers: JSON_HEADERS,
  });
}

/**
 * Validation error response with Zod error details
 */
export function validationError<T>(zodError: ZodError<T>): Response {
  return new Response(
    JSON.stringify({
      error: true,
      message: "Validation failed",
      details: treeifyError(zodError),
    }),
    {
      status: 400,
      headers: JSON_HEADERS,
    }
  );
}

/**
 * Unauthorized response
 */
export function unauthorized(message: string = "Unauthorized"): Response {
  return new Response(JSON.stringify({ error: true, message }), {
    status: 401,
    headers: JSON_HEADERS,
  });
}

/**
 * Forbidden response
 */
export function forbidden(message: string = "Forbidden"): Response {
  return new Response(JSON.stringify({ error: true, message }), {
    status: 403,
    headers: JSON_HEADERS,
  });
}

/**
 * Not found response
 */
export function notFound(message: string = "Not found"): Response {
  return new Response(JSON.stringify({ error: true, message }), {
    status: 404,
    headers: JSON_HEADERS,
  });
}

/**
 * Internal server error response
 */
export function serverError(message: string = "Internal server error"): Response {
  return new Response(JSON.stringify({ error: true, message }), {
    status: 500,
    headers: JSON_HEADERS,
  });
}

/**
 * No content response (for successful DELETE operations)
 */
export function noContent(): Response {
  return new Response(null, { status: 204 });
}

/**
 * Standard API error class for typed error handling
 */
export class ApiError extends Error {
  constructor(
    message: string,
    public statusCode: number = 500,
    public code?: string
  ) {
    super(message);
    this.name = "ApiError";
  }
}

/**
 * Convert any error to a standardized API response
 */
export function handleError(err: unknown): Response {
  logger.error("[API Error]", err);

  if (err instanceof ApiError) {
    return new Response(
      JSON.stringify({
        error: true,
        message: err.message,
        ...(err.code && { code: err.code }),
      }),
      {
        status: err.statusCode,
        headers: JSON_HEADERS,
      }
    );
  }

  if (err instanceof Error) {
    // Don't expose internal error messages in production
    const message =
      process.env.NODE_ENV === "production"
        ? "Internal server error"
        : err.message;

    return new Response(JSON.stringify({ error: true, message }), {
      status: 500,
      headers: JSON_HEADERS,
    });
  }

  return serverError();
}

/**
 * Wrapper for route handlers that catches errors and returns proper responses
 */
export function withErrorHandler(
  handler: (request: Request) => Promise<Response>
): (request: Request) => Promise<Response> {
  return async (request: Request): Promise<Response> => {
    try {
      return await handler(request);
    } catch (err) {
      return handleError(err);
    }
  };
}
