/**
 * Reset Password Route
 * 
 * Alias for /api/auth/recovery/email/confirm - provides a more intuitive endpoint
 * for the reset password flow.
 */

// Re-export the POST handler from recovery/email/confirm
export { POST } from "../recovery/email/confirm/route";
