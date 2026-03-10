import { z } from "zod";
import { PasswordSchema, UsernameSchema, EmailSchema, VerificationCodeSchema } from "./auth";

/**
 * Admin setup request schema (first admin creation)
 */
export const AdminSetupSchema = z.object({
  username: UsernameSchema,
  email: EmailSchema,
  password: PasswordSchema,
});

export type AdminSetupData = z.infer<typeof AdminSetupSchema>;

/**
 * Admin login request schema
 */
export const AdminLoginSchema = z.object({
  email: EmailSchema,
  password: z.string().min(1, "Password is required"),
});

export type AdminLoginData = z.infer<typeof AdminLoginSchema>;

/**
 * Admin email confirmation schema (setup flow)
 */
export const AdminConfirmEmailSchema = z.object({
  email: EmailSchema,
  code: VerificationCodeSchema,
});

export type AdminConfirmEmailData = z.infer<typeof AdminConfirmEmailSchema>;

/**
 * Admin resend verification code schema
 */
export const AdminResendCodeSchema = z.object({
  email: EmailSchema,
});

export type AdminResendCodeData = z.infer<typeof AdminResendCodeSchema>;

/**
 * Admin forgot password schema
 */
export const AdminForgotPasswordSchema = z.object({
  email: EmailSchema,
});

export type AdminForgotPasswordData = z.infer<typeof AdminForgotPasswordSchema>;

/**
 * Admin reset password schema
 */
export const AdminResetPasswordSchema = z.object({
  email: EmailSchema,
  code: VerificationCodeSchema,
  password: PasswordSchema,
});

export type AdminResetPasswordData = z.infer<typeof AdminResetPasswordSchema>;

/**
 * Admin change password schema (requires current password)
 */
export const AdminChangePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: PasswordSchema,
});

export type AdminChangePasswordData = z.infer<typeof AdminChangePasswordSchema>;
