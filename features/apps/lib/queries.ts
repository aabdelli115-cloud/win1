import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/infrastructure/supabase/database.types";
import { DEFAULT_MARKETPLACE_PAGE_SIZE } from "@/features/apps/lib/constants";
import type {
  AppDetailData,
  AppReviewRow,
  DeveloperAppRow,
  InstalledAppDetail,
  InstalledAppRow,
  MarketplaceAppRow,
  MarketplaceFilters,
  MarketplaceListResult,
} from "@/features/apps/lib/types";

type Client = SupabaseClient<Database>;

type AppQueryRow = Database["public"]["Tables"]["marketplace_apps"]["Row"] & {
  marketplace_developers: Database["public"]["Tables"]["marketplace_developers"]["Row"];
  marketplace_app_versions: Database["public"]["Tables"]["marketplace_app_versions"]["Row"][];
  marketplace_app_screenshots: Database["public"]["Tables"]["marketplace_app_screenshots"]["Row"][];
  marketplace_app_permissions: Database["public"]["Tables"]["marketplace_app_permissions"]["Row"][];
};

function mapAppRow(
  row: AppQueryRow,
  extras: {
    isFavorite?: boolean;
    isInstalled?: boolean;
    installationId?: string | null;
  } = {},
): MarketplaceAppRow {
  const latestVersion = (row.marketplace_app_versions ?? []).find((v) => v.is_latest) ?? null;

  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    shortDescription: row.short_description,
    description: row.description,
    category: row.category,
    logoKey: row.logo_key,
    visibility: row.visibility,
    pricingType: row.pricing_type,
    priceAmount: row.price_amount,
    currency: row.currency,
    trialDays: row.trial_days,
    featured: row.featured,
    compatibility: (row.compatibility ?? {}) as Record<string, unknown>,
    features: Array.isArray(row.features) ? (row.features as string[]) : [],
    supportUrl: row.support_url,
    privacyPolicyUrl: row.privacy_policy_url,
    documentationUrl: row.documentation_url,
    installCount: row.install_count,
    averageRating: Number(row.average_rating),
    reviewCount: row.review_count,
    oauthEnabled: row.oauth_enabled,
    webhookEnabled: row.webhook_enabled,
    publishedAt: row.published_at,
    updatedAt: row.updated_at,
    developer: {
      id: row.marketplace_developers.id,
      companyName: row.marketplace_developers.company_name,
      slug: row.marketplace_developers.slug,
      verified: row.marketplace_developers.verified,
      website: row.marketplace_developers.website,
      supportEmail: row.marketplace_developers.support_email,
    },
    latestVersion: latestVersion
      ? {
          id: latestVersion.id,
          version: latestVersion.version,
          changelog: latestVersion.changelog,
          releaseNotes: latestVersion.release_notes,
          publishedAt: latestVersion.published_at,
        }
      : null,
    screenshots: (row.marketplace_app_screenshots ?? [])
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((s) => ({ id: s.id, url: s.url, caption: s.caption })),
    permissions: (row.marketplace_app_permissions ?? []).map((p) => p.permission),
    isFavorite: extras.isFavorite ?? false,
    isInstalled: extras.isInstalled ?? false,
    installationId: extras.installationId ?? null,
  };
}

async function fetchAppRelations(
  supabase: Client,
  appRows: Database["public"]["Tables"]["marketplace_apps"]["Row"][],
): Promise<Map<string, AppQueryRow>> {
  if (!appRows.length) {
    return new Map();
  }

  const appIds = appRows.map((row) => row.id);
  const developerIds = [...new Set(appRows.map((row) => row.developer_id))];

  const [developersResult, versionsResult, screenshotsResult, permissionsResult] =
    await Promise.all([
      supabase.from("marketplace_developers").select("*").in("id", developerIds),
      supabase.from("marketplace_app_versions").select("*").in("app_id", appIds),
      supabase.from("marketplace_app_screenshots").select("*").in("app_id", appIds),
      supabase.from("marketplace_app_permissions").select("*").in("app_id", appIds),
    ]);

  const developerMap = new Map(
    (developersResult.data ?? []).map((developer) => [developer.id, developer]),
  );

  const versionsByApp = new Map<string, AppQueryRow["marketplace_app_versions"]>();
  for (const version of versionsResult.data ?? []) {
    const existing = versionsByApp.get(version.app_id) ?? [];
    existing.push(version);
    versionsByApp.set(version.app_id, existing);
  }

  const screenshotsByApp = new Map<string, AppQueryRow["marketplace_app_screenshots"]>();
  for (const screenshot of screenshotsResult.data ?? []) {
    const existing = screenshotsByApp.get(screenshot.app_id) ?? [];
    existing.push(screenshot);
    screenshotsByApp.set(screenshot.app_id, existing);
  }

  const permissionsByApp = new Map<string, AppQueryRow["marketplace_app_permissions"]>();
  for (const permission of permissionsResult.data ?? []) {
    const existing = permissionsByApp.get(permission.app_id) ?? [];
    existing.push(permission);
    permissionsByApp.set(permission.app_id, existing);
  }

  const map = new Map<string, AppQueryRow>();

  for (const app of appRows) {
    const developer = developerMap.get(app.developer_id);
    if (!developer) continue;

    map.set(app.id, {
      ...app,
      marketplace_developers: developer,
      marketplace_app_versions: versionsByApp.get(app.id) ?? [],
      marketplace_app_screenshots: screenshotsByApp.get(app.id) ?? [],
      marketplace_app_permissions: permissionsByApp.get(app.id) ?? [],
    });
  }

  return map;
}

export async function listMarketplaceApps(
  supabase: Client,
  storeId: string,
  filters: MarketplaceFilters,
): Promise<MarketplaceListResult> {
  const page = Math.max(1, filters.page);
  const pageSize = filters.pageSize || DEFAULT_MARKETPLACE_PAGE_SIZE;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let query = supabase
    .from("marketplace_apps")
    .select("*", { count: "exact" })
    .eq("visibility", "public");

  if (filters.category !== "all") {
    query = query.eq("category", filters.category);
  }

  const search = filters.search.trim();
  if (search) {
    query = query.or(
      `name.ilike.%${search}%,short_description.ilike.%${search}%,description.ilike.%${search}%`,
    );
  }

  switch (filters.sort) {
    case "newest":
      query = query.order("published_at", { ascending: false, nullsFirst: false });
      break;
    case "most_installed":
      query = query.order("install_count", { ascending: false });
      break;
    case "highest_rated":
      query = query.order("average_rating", { ascending: false });
      break;
    case "name":
      query = query.order("name", { ascending: true });
      break;
    case "featured":
    default:
      query = query
        .order("featured", { ascending: false })
        .order("install_count", { ascending: false });
      break;
  }

  const { data, error, count } = await query.range(from, to);

  if (error) {
    throw new Error(`Failed to load marketplace apps: ${error.message}`);
  }

  const appIds = (data ?? []).map((row) => row.id);
  const relationMap = await fetchAppRelations(supabase, data ?? []);

  const [favoritesResult, installationsResult] = await Promise.all([
    appIds.length
      ? supabase
          .from("marketplace_app_favorites")
          .select("app_id")
          .eq("store_id", storeId)
          .in("app_id", appIds)
      : Promise.resolve({ data: [] as { app_id: string }[] }),
    appIds.length
      ? supabase
          .from("store_installed_apps")
          .select("id, app_id, status")
          .eq("store_id", storeId)
          .in("app_id", appIds)
          .neq("status", "uninstalling")
      : Promise.resolve({ data: [] as { id: string; app_id: string; status: string }[] }),
  ]);

  const favoriteSet = new Set((favoritesResult.data ?? []).map((f) => f.app_id));
  const installMap = new Map(
    (installationsResult.data ?? []).map((i) => [i.app_id, i.id]),
  );

  const total = count ?? 0;

  return {
    items: (data ?? [])
      .map((row) => {
        const enriched = relationMap.get(row.id);
        if (!enriched) return null;
        return mapAppRow(enriched, {
          isFavorite: favoriteSet.has(row.id),
          isInstalled: installMap.has(row.id),
          installationId: installMap.get(row.id) ?? null,
        });
      })
      .filter((row): row is MarketplaceAppRow => row !== null),
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export async function getMarketplaceAppBySlug(
  supabase: Client,
  storeId: string,
  slug: string,
): Promise<AppDetailData | null> {
  const { data: row, error } = await supabase
    .from("marketplace_apps")
    .select("*")
    .eq("slug", slug)
    .eq("visibility", "public")
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to load app: ${error.message}`);
  }

  if (!row) {
    return null;
  }

  const relationMap = await fetchAppRelations(supabase, [row]);
  const enriched = relationMap.get(row.id);

  if (!enriched) {
    return null;
  }

  const [favoriteResult, installResult, reviewsResult, versionsResult] =
    await Promise.all([
      supabase
        .from("marketplace_app_favorites")
        .select("id")
        .eq("store_id", storeId)
        .eq("app_id", row.id)
        .maybeSingle(),
      supabase
        .from("store_installed_apps")
        .select("id")
        .eq("store_id", storeId)
        .eq("app_id", row.id)
        .neq("status", "uninstalling")
        .maybeSingle(),
      supabase
        .from("marketplace_app_reviews")
        .select("*")
        .eq("app_id", row.id)
        .eq("status", "approved")
        .order("created_at", { ascending: false })
        .limit(20),
      supabase
        .from("marketplace_app_versions")
        .select("*")
        .eq("app_id", row.id)
        .order("published_at", { ascending: false }),
    ]);

  const profileIds = [...new Set((reviewsResult.data ?? []).map((review) => review.profile_id))];
  const { data: profiles } = profileIds.length
    ? await supabase.from("profiles").select("id, full_name").in("id", profileIds)
    : { data: [] as { id: string; full_name: string | null }[] };

  const profileMap = new Map((profiles ?? []).map((profile) => [profile.id, profile.full_name]));

  const base = mapAppRow(enriched, {
    isFavorite: Boolean(favoriteResult.data),
    isInstalled: Boolean(installResult.data),
    installationId: installResult.data?.id ?? null,
  });

  const reviews: AppReviewRow[] = (reviewsResult.data ?? []).map((r) => ({
    id: r.id,
    appId: r.app_id,
    storeId: r.store_id,
    profileId: r.profile_id,
    authorName: profileMap.get(r.profile_id) ?? "Merchant",
    rating: r.rating,
    title: r.title,
    body: r.body,
    status: r.status,
    createdAt: r.created_at,
  }));

  return {
    ...base,
    reviews,
    changelog: (versionsResult.data ?? []).map((v) => ({
      version: v.version,
      changelog: v.changelog,
      releaseNotes: v.release_notes,
      publishedAt: v.published_at,
    })),
  };
}

export async function listInstalledApps(
  supabase: Client,
  storeId: string,
): Promise<InstalledAppRow[]> {
  const { data: installations, error } = await supabase
    .from("store_installed_apps")
    .select("*")
    .eq("store_id", storeId)
    .neq("status", "uninstalling")
    .order("installed_at", { ascending: false });

  if (error) {
    throw new Error(`Failed to load installed apps: ${error.message}`);
  }

  if (!installations?.length) {
    return [];
  }

  const appIds = installations.map((row) => row.app_id);
  const installationIds = installations.map((row) => row.id);

  const [appsResult, versionsResult, permissionsResult] = await Promise.all([
    supabase.from("marketplace_apps").select("id, slug, name, logo_key, category").in("id", appIds),
    supabase.from("marketplace_app_versions").select("id, app_id, version, is_latest").in("app_id", appIds),
    supabase
      .from("store_app_permissions_granted")
      .select("installation_id, permission")
      .in("installation_id", installationIds),
  ]);

  const appMap = new Map((appsResult.data ?? []).map((app) => [app.id, app]));
  const versionsByApp = new Map<string, Array<{ id: string; version: string; is_latest: boolean }>>();
  for (const version of versionsResult.data ?? []) {
    const existing = versionsByApp.get(version.app_id) ?? [];
    existing.push(version);
    versionsByApp.set(version.app_id, existing);
  }

  const permissionsByInstallation = new Map<string, InstalledAppRow["permissions"]>();
  for (const permission of permissionsResult.data ?? []) {
    const existing = permissionsByInstallation.get(permission.installation_id) ?? [];
    existing.push(permission.permission);
    permissionsByInstallation.set(permission.installation_id, existing);
  }

  return installations.map((row) => {
    const app = appMap.get(row.app_id);
    const versions = versionsByApp.get(row.app_id) ?? [];
    const currentVersion = versions.find((v) => v.id === row.version_id);
    const latestVersion = versions.find((v) => v.is_latest);

    return {
      id: row.id,
      storeId: row.store_id,
      appId: row.app_id,
      appSlug: app?.slug ?? "",
      appName: app?.name ?? "App",
      logoKey: app?.logo_key ?? "puzzle",
      category: app?.category ?? "productivity",
      status: row.status,
      healthStatus: row.health_status,
      enabled: row.enabled,
      autoUpdate: row.auto_update,
      config: (row.config ?? {}) as Record<string, unknown>,
      version: currentVersion?.version ?? "—",
      versionId: row.version_id,
      previousVersionId: row.previous_version_id,
      installedAt: row.installed_at,
      lastUsedAt: row.last_used_at,
      permissions: permissionsByInstallation.get(row.id) ?? [],
      latestAvailableVersion: latestVersion?.version ?? null,
      updateAvailable: Boolean(latestVersion && latestVersion.id !== row.version_id),
    };
  });
}

export async function getInstalledAppDetail(
  supabase: Client,
  storeId: string,
  installationId: string,
): Promise<InstalledAppDetail | null> {
  const installed = await listInstalledApps(supabase, storeId);
  const base = installed.find((a) => a.id === installationId);

  if (!base) {
    return null;
  }

  const [webhooksResult, oauthResult, secretsResult, usageResult, logsResult] =
    await Promise.all([
      supabase
        .from("store_app_webhooks")
        .select("*")
        .eq("installation_id", installationId),
      supabase
        .from("store_app_oauth_clients")
        .select("client_id, redirect_uris, scopes")
        .eq("installation_id", installationId)
        .maybeSingle(),
      supabase
        .from("store_app_secrets")
        .select("secret_key")
        .eq("installation_id", installationId),
      supabase
        .from("store_app_usage_stats")
        .select("*")
        .eq("installation_id", installationId)
        .order("period_start", { ascending: false })
        .limit(10),
      supabase
        .from("store_app_logs")
        .select("*")
        .eq("installation_id", installationId)
        .order("created_at", { ascending: false })
        .limit(50),
    ]);

  return {
    ...base,
    webhooks: (webhooksResult.data ?? []).map((w) => ({
      id: w.id,
      url: w.url,
      eventTypes: w.event_types,
      enabled: w.enabled,
      lastTriggeredAt: w.last_triggered_at,
    })),
    oauthClient: oauthResult.data
      ? {
          clientId: oauthResult.data.client_id,
          redirectUris: oauthResult.data.redirect_uris,
          scopes: oauthResult.data.scopes,
        }
      : null,
    secretKeys: (secretsResult.data ?? []).map((s) => s.secret_key),
    usageStats: (usageResult.data ?? []).map((u) => ({
      metricKey: u.metric_key,
      metricValue: Number(u.metric_value),
      periodStart: u.period_start,
      periodEnd: u.period_end,
    })),
    logs: (logsResult.data ?? []).map((l) => ({
      id: l.id,
      logType: l.log_type,
      message: l.message,
      createdAt: l.created_at,
    })),
  };
}

export async function getMarketplaceOverview(
  supabase: Client,
  storeId: string,
) {
  const [installed, favoritesCount, updatesCount] = await Promise.all([
    listInstalledApps(supabase, storeId),
    supabase
      .from("marketplace_app_favorites")
      .select("id", { count: "exact", head: true })
      .eq("store_id", storeId),
    supabase
      .from("store_installed_apps")
      .select("id", { count: "exact", head: true })
      .eq("store_id", storeId)
      .eq("auto_update", true),
  ]);

  return {
    installedCount: installed.filter((a) => a.status === "active").length,
    favoritesCount: favoritesCount.count ?? 0,
    updatesAvailable: installed.filter((a) => a.updateAvailable).length,
    installed,
  };
}

export async function getDeveloperProfile(
  supabase: Client,
  profileId: string,
): Promise<{
  id: string;
  profile_id: string;
  company_name: string;
  slug: string;
  verified: boolean;
} | null> {
  const { data, error } = await supabase
    .from("marketplace_developers")
    .select("id, profile_id, company_name, slug, verified")
    .eq("profile_id", profileId)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to load developer profile: ${error.message}`);
  }

  return data;
}

export async function listDeveloperApps(
  supabase: Client,
  developerId: string,
): Promise<DeveloperAppRow[]> {
  const { data, error } = await supabase
    .from("marketplace_apps")
    .select("*")
    .eq("developer_id", developerId)
    .order("updated_at", { ascending: false });

  if (error) {
    throw new Error(`Failed to load developer apps: ${error.message}`);
  }

  const appIds = (data ?? []).map((app) => app.id);
  const { data: versions } = appIds.length
    ? await supabase
        .from("marketplace_app_versions")
        .select("app_id, version, is_latest")
        .in("app_id", appIds)
    : { data: [] as { app_id: string; version: string; is_latest: boolean }[] };

  const latestByApp = new Map<string, string>();
  for (const version of versions ?? []) {
    if (version.is_latest) {
      latestByApp.set(version.app_id, version.version);
    }
  }

  return (data ?? []).map((row) => ({
    id: row.id,
    slug: row.slug,
    name: row.name,
    category: row.category,
    visibility: row.visibility,
    installCount: row.install_count,
    averageRating: Number(row.average_rating),
    reviewCount: row.review_count,
    latestVersion: latestByApp.get(row.id) ?? null,
    updatedAt: row.updated_at,
  }));
}

export async function listFailedWebhookDeliveries(
  supabase: Client,
  storeId: string,
  limit = 20,
) {
  const { data, error } = await supabase
    .from("store_app_webhook_deliveries")
    .select("*")
    .eq("store_id", storeId)
    .in("status", ["failed", "retrying"])
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    throw new Error(`Failed to load webhook deliveries: ${error.message}`);
  }

  return data ?? [];
}
