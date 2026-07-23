"use server";

import { randomBytes } from "crypto";
import {
  encryptSecret,
  generateApiKey,
  generateWebhookSecret,
  hashSecret,
} from "@/infrastructure/integrations/encryption";
import {
  getOwnedStoreContext,
  writeAppLog,
} from "@/features/apps/lib/store-context";
import { revalidateAppsPaths } from "@/features/apps/lib/revalidate";
import { getMarketplaceAppBySlug } from "@/features/apps/lib/queries";
import type { AppActionResult } from "@/features/apps/lib/types";

export async function installAppAction(
  appSlug: string,
): Promise<AppActionResult<{ installationId: string }>> {
  const ctx = await getOwnedStoreContext();
  if ("error" in ctx) {
    return { success: false, error: ctx.error };
  }

  const app = await getMarketplaceAppBySlug(ctx.supabase, ctx.store.id, appSlug);
  if (!app?.latestVersion) {
    return { success: false, error: "app_not_found" };
  }

  if (app.isInstalled) {
    return { success: false, error: "already_installed" };
  }

  const { data: installation, error: installError } = await ctx.supabase
    .from("store_installed_apps")
    .insert({
      store_id: ctx.store.id,
      app_id: app.id,
      version_id: app.latestVersion.id,
      status: "active",
      health_status: "healthy",
      enabled: true,
    })
    .select("id")
    .single();

  if (installError || !installation) {
    return { success: false, error: "install_failed" };
  }

  if (app.permissions.length) {
    await ctx.supabase.from("store_app_permissions_granted").insert(
      app.permissions.map((permission) => ({
        installation_id: installation.id,
        permission,
      })),
    );
  }

  if (app.oauthEnabled) {
    const { fullKey, prefix } = generateApiKey();
    const clientId = `wmapp_${prefix}_${randomBytes(8).toString("hex")}`;

    await ctx.supabase.from("store_app_oauth_clients").insert({
      installation_id: installation.id,
      client_id: clientId,
      client_secret_hash: hashSecret(fullKey),
      client_secret_encrypted: encryptSecret(fullKey),
      redirect_uris: [],
      scopes: app.permissions,
    });

    await ctx.supabase.from("store_app_secrets").insert({
      installation_id: installation.id,
      secret_key: "client_secret",
      encrypted_value: encryptSecret(fullKey),
    });
  }

  await writeAppLog(ctx.supabase, {
    storeId: ctx.store.id,
    installationId: installation.id,
    logType: "install",
    message: `Installed ${app.name} v${app.latestVersion.version}`,
    metadata: { appSlug, version: app.latestVersion.version },
  });

  revalidateAppsPaths();
  return { success: true, data: { installationId: installation.id } };
}

export async function uninstallAppAction(
  installationId: string,
): Promise<AppActionResult> {
  const ctx = await getOwnedStoreContext();
  if ("error" in ctx) {
    return { success: false, error: ctx.error };
  }

  const { data: installation, error } = await ctx.supabase
    .from("store_installed_apps")
    .select("app_id")
    .eq("id", installationId)
    .eq("store_id", ctx.store.id)
    .maybeSingle();

  if (error || !installation) {
    return { success: false, error: "not_found" };
  }

  const { data: app } = await ctx.supabase
    .from("marketplace_apps")
    .select("name")
    .eq("id", installation.app_id)
    .maybeSingle();

  const appName = app?.name ?? "App";

  await ctx.supabase
    .from("store_installed_apps")
    .update({
      status: "uninstalling",
      enabled: false,
      uninstalled_at: new Date().toISOString(),
    })
    .eq("id", installationId);

  await writeAppLog(ctx.supabase, {
    storeId: ctx.store.id,
    installationId,
    logType: "uninstall",
    message: `Uninstalled ${appName}`,
  });

  await ctx.supabase.from("store_installed_apps").delete().eq("id", installationId);

  revalidateAppsPaths();
  return { success: true, data: undefined };
}

export async function toggleInstalledAppAction(
  installationId: string,
  enabled: boolean,
): Promise<AppActionResult> {
  const ctx = await getOwnedStoreContext();
  if ("error" in ctx) {
    return { success: false, error: ctx.error };
  }

  const { error } = await ctx.supabase
    .from("store_installed_apps")
    .update({
      enabled,
      status: enabled ? "active" : "disabled",
    })
    .eq("id", installationId)
    .eq("store_id", ctx.store.id);

  if (error) {
    return { success: false, error: "update_failed" };
  }

  await writeAppLog(ctx.supabase, {
    storeId: ctx.store.id,
    installationId,
    logType: "config",
    message: enabled ? "App enabled" : "App disabled",
  });

  revalidateAppsPaths();
  return { success: true, data: undefined };
}

export async function updateInstalledAppAction(
  installationId: string,
): Promise<AppActionResult> {
  const ctx = await getOwnedStoreContext();
  if ("error" in ctx) {
    return { success: false, error: ctx.error };
  }

  const { data: installation, error } = await ctx.supabase
    .from("store_installed_apps")
    .select("id, app_id, version_id")
    .eq("id", installationId)
    .eq("store_id", ctx.store.id)
    .maybeSingle();

  if (error || !installation) {
    return { success: false, error: "not_found" };
  }

  const appId = installation.app_id;

  const { data: latestVersion, error: versionError } = await ctx.supabase
    .from("marketplace_app_versions")
    .select("id, version")
    .eq("app_id", appId)
    .eq("is_latest", true)
    .maybeSingle();

  if (versionError || !latestVersion) {
    return { success: false, error: "no_update" };
  }

  if (latestVersion.id === installation.version_id) {
    return { success: false, error: "already_latest" };
  }

  const { error: updateError } = await ctx.supabase
    .from("store_installed_apps")
    .update({
      previous_version_id: installation.version_id,
      version_id: latestVersion.id,
      health_status: "healthy",
    })
    .eq("id", installationId);

  if (updateError) {
    return { success: false, error: "update_failed" };
  }

  await writeAppLog(ctx.supabase, {
    storeId: ctx.store.id,
    installationId,
    logType: "config",
    message: `Updated to v${latestVersion.version}`,
    metadata: { version: latestVersion.version },
  });

  revalidateAppsPaths();
  return { success: true, data: undefined };
}

export async function rollbackInstalledAppAction(
  installationId: string,
): Promise<AppActionResult> {
  const ctx = await getOwnedStoreContext();
  if ("error" in ctx) {
    return { success: false, error: ctx.error };
  }

  const { data: installation, error } = await ctx.supabase
    .from("store_installed_apps")
    .select("*")
    .eq("id", installationId)
    .eq("store_id", ctx.store.id)
    .maybeSingle();

  if (error || !installation?.previous_version_id) {
    return { success: false, error: "no_rollback" };
  }

  const { error: updateError } = await ctx.supabase
    .from("store_installed_apps")
    .update({
      version_id: installation.previous_version_id,
      previous_version_id: null,
    })
    .eq("id", installationId);

  if (updateError) {
    return { success: false, error: "rollback_failed" };
  }

  await writeAppLog(ctx.supabase, {
    storeId: ctx.store.id,
    installationId,
    logType: "config",
    message: "Rolled back to previous version",
  });

  revalidateAppsPaths();
  return { success: true, data: undefined };
}

export async function setAutoUpdateAction(
  installationId: string,
  autoUpdate: boolean,
): Promise<AppActionResult> {
  const ctx = await getOwnedStoreContext();
  if ("error" in ctx) {
    return { success: false, error: ctx.error };
  }

  const { error } = await ctx.supabase
    .from("store_installed_apps")
    .update({ auto_update: autoUpdate })
    .eq("id", installationId)
    .eq("store_id", ctx.store.id);

  if (error) {
    return { success: false, error: "update_failed" };
  }

  revalidateAppsPaths();
  return { success: true, data: undefined };
}
