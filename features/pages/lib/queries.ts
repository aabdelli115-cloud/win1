import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/infrastructure/supabase/database.types";
import { DEFAULT_PAGE_SIZE } from "@/features/pages/lib/constants";
import { parsePageDocument, parsePageSeo } from "@/features/pages/lib/schema";
import type {
  LandingPageDetail,
  LandingPageListFilters,
  LandingPageListItem,
  LandingPageListResult,
  LandingPageRevisionRow,
  LandingPageGlobalComponentRow,
  LandingPageMediaRow,
  LandingPageMediaFolderRow,
  LandingPageSavedSectionRow,
  PageDocument,
  PageSeo,
} from "@/features/pages/lib/types";

type Client = SupabaseClient<Database>;

const LIST_SELECT =
  "id, name, slug, status, view_count, scheduled_at, published_at, created_at, updated_at" as const;

export async function listLandingPages(
  supabase: Client,
  storeId: string,
  filters: LandingPageListFilters = {},
): Promise<LandingPageListResult> {
  const page = Math.max(1, filters.page ?? 1);
  const pageSize = filters.pageSize ?? DEFAULT_PAGE_SIZE;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;
  const sortBy = filters.sortBy ?? "updated_at";
  const ascending = (filters.sortDir ?? "desc") === "asc";

  let query = supabase
    .from("landing_pages")
    .select(LIST_SELECT, { count: "exact" })
    .eq("store_id", storeId);

  if (filters.search?.trim()) {
    const q = filters.search.trim();
    query = query.or(`name.ilike.%${q}%,slug.ilike.%${q}%`);
  }

  if (filters.status && filters.status !== "all") {
    query = query.eq("status", filters.status);
  }

  query = query.order(sortBy, { ascending }).range(from, to);

  const { data, error, count } = await query;

  if (error) {
    throw new Error(error.message);
  }

  return {
    items: (data ?? []) as LandingPageListItem[],
    total: count ?? 0,
    page,
    pageSize,
  };
}

export async function getLandingPageById(
  supabase: Client,
  storeId: string,
  pageId: string,
): Promise<LandingPageDetail | null> {
  const { data, error } = await supabase
    .from("landing_pages")
    .select("*")
    .eq("store_id", storeId)
    .eq("id", pageId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

export async function getPublishedLandingPage(
  supabase: Client,
  storeId: string,
  pageSlug: string,
): Promise<LandingPageDetail | null> {
  const now = new Date().toISOString();

  const { data, error } = await supabase
    .from("landing_pages")
    .select("*")
    .eq("store_id", storeId)
    .eq("slug", pageSlug)
    .or(
      `status.eq.published,and(status.eq.scheduled,scheduled_at.lte.${now})`,
    )
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

export function normalizePageDocument(row: LandingPageDetail): PageDocument {
  const parsed = parsePageDocument(row.document);
  if (parsed.success) return parsed.data;
  return { version: 1, sections: [] };
}

export function normalizePageSeo(row: LandingPageDetail): PageSeo {
  const parsed = parsePageSeo(row.seo);
  if (parsed.success) return parsed.data;
  return {};
}

export async function listPageRevisions(
  supabase: Client,
  storeId: string,
  pageId: string,
  limit = 20,
): Promise<LandingPageRevisionRow[]> {
  const { data, error } = await supabase
    .from("landing_page_revisions")
    .select("*")
    .eq("store_id", storeId)
    .eq("page_id", pageId)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    throw new Error(error.message);
  }

  return data ?? [];
}

export async function listSavedSections(
  supabase: Client,
  storeId: string,
): Promise<LandingPageSavedSectionRow[]> {
  const { data, error } = await supabase
    .from("landing_page_saved_sections")
    .select("*")
    .eq("store_id", storeId)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return data ?? [];
}

export async function listGlobalComponents(
  supabase: Client,
  storeId: string,
): Promise<LandingPageGlobalComponentRow[]> {
  const { data, error } = await supabase
    .from("landing_page_global_components")
    .select("*")
    .eq("store_id", storeId);

  if (error) {
    throw new Error(error.message);
  }

  return data ?? [];
}

export async function listMediaFolders(
  supabase: Client,
  storeId: string,
): Promise<LandingPageMediaFolderRow[]> {
  const { data, error } = await supabase
    .from("landing_page_media_folders")
    .select("*")
    .eq("store_id", storeId)
    .order("name", { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  return data ?? [];
}

export async function listMedia(
  supabase: Client,
  storeId: string,
  options: { folderId?: string | null; search?: string; limit?: number } = {},
): Promise<LandingPageMediaRow[]> {
  let query = supabase
    .from("landing_page_media")
    .select("*")
    .eq("store_id", storeId)
    .order("created_at", { ascending: false })
    .limit(options.limit ?? 100);

  if (options.folderId !== undefined) {
    if (options.folderId === null) {
      query = query.is("folder_id", null);
    } else {
      query = query.eq("folder_id", options.folderId);
    }
  }

  if (options.search?.trim()) {
    query = query.ilike("name", `%${options.search.trim()}%`);
  }

  const { data, error } = await query;

  if (error) {
    throw new Error(error.message);
  }

  return data ?? [];
}

export async function incrementPageView(
  supabase: Client,
  pageId: string,
): Promise<void> {
  const { error } = await supabase.rpc("increment_landing_page_view", {
    p_page_id: pageId,
  });

  if (error) {
    throw new Error(error.message);
  }
}
