import type { ZodError } from "zod";
import { treeifyError } from "zod";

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
 * @internal Reserved for future use
 */
function _validationError<T>(zodError: ZodError<T>): Response {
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
// Suppress unused warning for reserved function
void _validationError;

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
