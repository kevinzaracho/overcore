/**
 * API Error handling utilities
 * 
 * Re-exports shared API types and provides additional helpers
 */

export { 
  type ApiError, 
  type ApiSuccess, 
  type ApiResponse, 
  isApiError, 
  getErrorMessage 
} from "@shared/types";

/**
 * Check if the error message indicates a password reset is required
 */
export function isPasswordResetRequired(errorMessage: string): boolean {
  const passwordResetKeywords = [
    "password reset required",
    "password was reset",
    "must reset password",
    "password expired",
  ];
  
  const lowerMessage = errorMessage.toLowerCase();
  return passwordResetKeywords.some(keyword => lowerMessage.includes(keyword));
}

/**
 * Helper to parse API response and throw if error
 */
export async function parseApiResponse<T>(response: Response): Promise<T> {
  const { isApiError } = await import("@shared/types");
  const json = await response.json();

  if (!response.ok || isApiError(json)) {
    const errorMessage = isApiError(json)
      ? json.message 
      : "Request failed";
    throw new Error(errorMessage);
  }

  return json as T;
}
