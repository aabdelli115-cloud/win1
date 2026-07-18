export {

  createSupabaseBrowserClient,

  createSupabaseServerClient,

  createSupabaseAdminClient,

  updateSession,

} from "@/infrastructure/supabase";



export type { Database } from "@/infrastructure/supabase";



export {

  AUTH_ROUTES,

  PROTECTED_ROUTES,

  ROLE_DEFAULT_REDIRECT,

  bootstrapMerchantAccount,

  createSupabaseAuthService,

  isAuthRoute,

  isProtectedRoute,

  mapSupabaseAuthError,

  resolvePostAuthDestination,

} from "@/infrastructure/auth";



export type {

  AuthError,

  AuthResult,

  AuthService,

  AuthSession,

  AuthUser,

  UserRole,

} from "@/infrastructure/auth";



export {

  getSupabasePublicEnv,

  getSupabaseServerEnv,

  isSupabaseAdminConfigured,

  isSupabaseConfigured,

} from "@/shared/config/env";

