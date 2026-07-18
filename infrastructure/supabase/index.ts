export { createSupabaseBrowserClient } from "@/infrastructure/supabase/client";
export { createSupabaseServerClient } from "@/infrastructure/supabase/server";
export { createSupabaseAdminClient } from "@/infrastructure/supabase/admin";
export {
  createSupabaseRouteHandlerClient,
  withAuthCookies,
} from "@/infrastructure/supabase/route-handler";
export { updateSession } from "@/infrastructure/supabase/middleware";
export type { Database } from "@/infrastructure/supabase/database.types";
