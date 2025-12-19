/**
 * Forgot Password Route
 * 
 * Alias for /api/auth/recovery/email - provides a more intuitive endpoint
 * for the forgot password flow.
 */

// Re-export the POST handler from recovery/email
export { POST } from "../recovery/email/route";
