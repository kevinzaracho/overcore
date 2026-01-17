/**
 * API Error handling utilities
 */

export { 
  type ApiError, 
  type ApiSuccess, 
  type ApiResponse, 
  isApiError, 
  getErrorMessage 
} from "@overcore/shared";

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
