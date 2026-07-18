import type { Session, User } from "@supabase/supabase-js";
import type { Database } from "@/infrastructure/supabase/database.types";
import type {
  AuthSession,
  AuthUser,
  UserRole,
} from "@/infrastructure/auth/types";

type ProfileRow = Database["public"]["Tables"]["profiles"]["Row"];

export function mapUserRole(role: string | undefined | null): UserRole {
  if (
    role === "admin" ||
    role === "merchant" ||
    role === "staff" ||
    role === "customer"
  ) {
    return role;
  }

  return "merchant";
}

export function mapAuthUser(user: User, profile?: ProfileRow | null): AuthUser {
  const metadata = user.user_metadata ?? {};

  return {
    id: user.id,
    email: user.email ?? profile?.email ?? "",
    role: mapUserRole(profile?.role ?? (metadata.role as string | undefined)),
    fullName:
      profile?.full_name ??
      (typeof metadata.full_name === "string" ? metadata.full_name : null),
    avatarUrl:
      profile?.avatar_url ??
      (typeof metadata.avatar_url === "string" ? metadata.avatar_url : null),
    emailVerified: Boolean(user.email_confirmed_at),
    createdAt: user.created_at,
  };
}

export function mapAuthSession(
  session: Session,
  profile?: ProfileRow | null,
): AuthSession {
  return {
    user: mapAuthUser(session.user, profile),
    accessToken: session.access_token,
    expiresAt: session.expires_at ?? 0,
  };
}
