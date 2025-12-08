/**
 * Easy Sign-In session information
 * Used in ManageEasyLogin feature
 */
export interface EasySignInSession {
  id: string;
  shareWithEmailsCount?: number;
  createdAt: string;
  expiresAt: string;
  deviceModel: string;
  browser: string;
  os: string;
  thisDevice: boolean;
}

/**
 * Active session information
 * Used in Devices modal to show logged-in sessions
 */
export interface ActiveSession {
  id: string;
  createdAt: string;
  expiresAt: string;
  deviceModel: string;
  browser: string;
  os: string;
  thisDevice: boolean;
}

/**
 * Combined devices response
 * Contains both EasySignIn tokens and active sessions
 */
export interface DevicesResponse {
  easySignIns: EasySignInSession[];
  sessions: ActiveSession[];
}

/**
 * User available for Easy Sign-In
 */
export interface EasySignInUser {
  id: string;
  username: string;
  email: string;
  avatarFilename?: string | null;
  avatarUrl?: string;
}

/**
 * Easy Sign-In availability check response
 */
export interface EasySignInAvailableResponse {
  easySignInAvailable: boolean;
  users?: EasySignInUser[];
}

/**
 * Session user response (current logged in user)
 */
export interface SessionUser {
  email: string;
  username: string;
  avatarUrl?: string;
  locale: string;
}

/**
 * Session check response
 */
export interface SessionCheckResponse {
  authenticated: boolean;
  userId?: string;
  username?: string;
  email?: string;
  avatarFilename?: string | null;
}
