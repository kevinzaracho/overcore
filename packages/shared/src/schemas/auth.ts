import { z } from "zod";

/**
 * Password validation schema
 * Requirements:
 * - Minimum 6 characters
 * - At least one uppercase letter
 * - At least one lowercase letter
 * - At least one number
 * - At least one special character
 */
export const PasswordSchema = z
  .string()
  .min(6)
  .regex(/[A-Z]/, "Must contain at least one uppercase letter")
  .regex(/[a-z]/, "Must contain at least one lowercase letter")
  .regex(/[0-9]/, "Must contain at least one number")
  .regex(/[^A-Za-z0-9]/, "Must contain at least one special character");

/**
 * Username validation schema
 * Requirements:
 * - 3-30 characters
 * - Only alphanumeric characters and underscores
 */
export const UsernameSchema = z
  .string()
  .min(3)
  .max(30)
  .regex(/^[a-zA-Z0-9_]+$/, "Only alphanumeric characters and underscores are allowed");

/**
 * Email validation schema using Zod's email validator
 */
export const EmailSchema = z.email();

/**
 * 6-digit code validation schema (for confirmation/recovery codes)
 */
export const VerificationCodeSchema = z.string().length(6);

/**
 * Login request schema
 */
export const LoginSchema = z.object({
  email: EmailSchema,
  password: PasswordSchema,
  easySignIn: z.boolean().optional(),
});

export type LoginData = z.infer<typeof LoginSchema>;

/**
 * Sign up request schema
 */
export const SignUpSchema = z.object({
  username: UsernameSchema,
  email: EmailSchema,
  password: PasswordSchema,
});

export type SignUpData = z.infer<typeof SignUpSchema>;

/**
 * Confirm sign up request schema
 */
export const ConfirmSignUpSchema = z.object({
  email: EmailSchema,
  code: VerificationCodeSchema,
});

export type ConfirmSignUpData = z.infer<typeof ConfirmSignUpSchema>;

/**
 * Resend confirmation code request schema
 */
export const ResendCodeSchema = z.object({
  email: EmailSchema,
});

export type ResendCodeData = z.infer<typeof ResendCodeSchema>;

/**
 * Recovery email request schema
 */
export const RecoveryEmailSchema = z.object({
  email: EmailSchema,
});

export type RecoveryEmailData = z.infer<typeof RecoveryEmailSchema>;

/**
 * Confirm recovery (reset password) request schema
 */
export const ConfirmRecoverySchema = z.object({
  email: EmailSchema,
  code: VerificationCodeSchema,
  password: PasswordSchema,
});

export type ConfirmRecoveryData = z.infer<typeof ConfirmRecoverySchema>;

// ===========================================
// Change Password schemas
// ===========================================

/**
 * Change password request schema
 */
export const ChangePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: PasswordSchema,
  revokeOtherSessions: z.boolean().optional().default(false),
});

export type ChangePasswordData = z.infer<typeof ChangePasswordSchema>;

// ===========================================
// Session management schemas
// ===========================================

/**
 * Revoke session request schema
 */
export const RevokeSessionSchema = z.object({
  sessionId: z.cuid(),
});

export type RevokeSessionData = z.infer<typeof RevokeSessionSchema>;

// ===========================================
// Easy Sign-In schemas
// ===========================================

/**
 * Remove Easy Sign-In token request schema
 */
export const RemoveEasySignInSchema = z.object({
  tokenId: z.cuid(),
});

export type RemoveEasySignInData = z.infer<typeof RemoveEasySignInSchema>;

/**
 * Easy Sign-In use request schema
 */
export const EasySignInUseSchema = z.object({
  username: z.string(),
});

export type EasySignInUseData = z.infer<typeof EasySignInUseSchema>;
