import { z, type ZodError, type ZodSchema } from "zod";

type ParseResult<T> =
  | { success: true; data: T; error: null }
  | { success: false; data: null; error: ZodError };

/**
 * Parse request JSON body with a Zod schema
 */
export async function parseBody<T>(
  request: Request,
  schema: ZodSchema<T>
): Promise<ParseResult<T>> {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    // Create a minimal error for invalid JSON
    return {
      success: false,
      data: null,
      error: new z.ZodError([
        {
          code: "custom",
          message: "Invalid JSON body",
          path: [],
        },
      ]),
    };
  }

  const result = schema.safeParse(body);

  if (!result.success) {
    return { success: false, data: null, error: result.error };
  }

  return { success: true, data: result.data, error: null };
}
