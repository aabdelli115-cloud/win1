/**
 * WinMax user roles — aligned with PRODUCT_BLUEPRINT.
 * Stored in Supabase user metadata or a profiles table (Phase 1).
 */
export type UserRole = "admin" | "merchant" | "staff" | "customer";

export type AuthUser = {
  id: string;
  email: string;
  role: UserRole;
  fullName: string | null;
  avatarUrl: string | null;
  emailVerified: boolean;
  createdAt: string;
};

export type AuthSession = {
  user: AuthUser;
  accessToken: string;
  expiresAt: number;
};

export type SignInWithPasswordInput = {
  email: string;
  password: string;
};

export type SignUpInput = {
  email: string;
  password: string;
  fullName: string;
  role?: Extract<UserRole, "merchant" | "customer">;
};

export type ResetPasswordInput = {
  email: string;
};

export type UpdatePasswordInput = {
  password: string;
};

export type AuthResult =
  | { success: true; session: AuthSession }
  | { success: false; error: AuthError };

export type AuthErrorCode =
  | "INVALID_CREDENTIALS"
  | "EMAIL_NOT_CONFIRMED"
  | "USER_ALREADY_EXISTS"
  | "WEAK_PASSWORD"
  | "NETWORK_ERROR"
  | "NOT_CONFIGURED"
  | "UNKNOWN";

export type AuthError = {
  code: AuthErrorCode;
  message: string;
};

/**
 * Auth service contract — implement in Phase 1 using Supabase Auth.
 * UI must not call these methods until the backend is connected.
 */
export type AuthService = {
  getSession(): Promise<AuthSession | null>;
  signInWithPassword(input: SignInWithPasswordInput): Promise<AuthResult>;
  signUp(input: SignUpInput): Promise<AuthResult>;
  signOut(): Promise<void>;
  resetPassword(input: ResetPasswordInput): Promise<{ success: boolean; error?: AuthError }>;
  updatePassword(input: UpdatePasswordInput): Promise<{ success: boolean; error?: AuthError }>;
  refreshSession(): Promise<AuthSession | null>;
};
