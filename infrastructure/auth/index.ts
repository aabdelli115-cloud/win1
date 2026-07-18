export type {

  AuthError,

  AuthErrorCode,

  AuthResult,

  AuthService,

  AuthSession,

  AuthUser,

  ResetPasswordInput,

  SignInWithPasswordInput,

  SignUpInput,

  UpdatePasswordInput,

  UserRole,

} from "@/infrastructure/auth/types";



export {

  AUTH_ROUTES,

  ONBOARDING_ROUTE,

  PROTECTED_ROUTES,

  ROLE_DEFAULT_REDIRECT,

  isAuthRoute,

  isProtectedRoute,

} from "@/infrastructure/auth/constants";



export { bootstrapMerchantAccount } from "@/infrastructure/auth/bootstrap-user";

export { resolvePostAuthDestination } from "@/infrastructure/auth/redirect";

export { createSupabaseAuthService } from "@/infrastructure/auth/supabase-auth-service";

export { mapSupabaseAuthError } from "@/infrastructure/auth/errors";

