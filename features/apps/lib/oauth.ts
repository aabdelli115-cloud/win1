import "server-only";

import { randomBytes } from "crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/infrastructure/supabase/database.types";
import {
  decryptSecret,
  encryptSecret,
  hashSecret,
  verifySecretHash,
} from "@/infrastructure/integrations/encryption";
import type { MarketplaceAppPermission } from "@/features/apps/lib/types";

type Client = SupabaseClient<Database>;

const ACCESS_TOKEN_TTL_SECONDS = 3600;

export function generateAuthorizationCode(): string {
  return randomBytes(32).toString("base64url");
}

export function generateAccessToken(): string {
  return `wm_at_${randomBytes(32).toString("base64url")}`;
}

export function generateRefreshToken(): string {
  return `wm_rt_${randomBytes(32).toString("base64url")}`;
}

export async function validateOAuthClient(
  supabase: Client,
  clientId: string,
  clientSecret: string,
) {
  const { data: client } = await supabase
    .from("store_app_oauth_clients")
    .select("*")
    .eq("client_id", clientId)
    .maybeSingle();

  if (!client) {
    return null;
  }

  const { data: installation } = await supabase
    .from("store_installed_apps")
    .select("store_id, enabled, status")
    .eq("id", client.installation_id)
    .maybeSingle();

  if (!installation?.enabled || installation.status !== "active") {
    return null;
  }

  if (!verifySecretHash(clientSecret, client.client_secret_hash)) {
    return null;
  }

  return { ...client, store_id: installation.store_id };
}

export async function issueOAuthTokens(
  supabase: Client,
  installationId: string,
  scopes: MarketplaceAppPermission[],
) {
  const accessToken = generateAccessToken();
  const refreshToken = generateRefreshToken();
  const expiresAt = new Date(Date.now() + ACCESS_TOKEN_TTL_SECONDS * 1000).toISOString();

  await supabase.from("store_app_oauth_tokens").insert({
    installation_id: installationId,
    access_token_hash: hashSecret(accessToken),
    access_token_encrypted: encryptSecret(accessToken),
    refresh_token_hash: hashSecret(refreshToken),
    refresh_token_encrypted: encryptSecret(refreshToken),
    scopes,
    expires_at: expiresAt,
  });

  return {
    accessToken,
    refreshToken,
    expiresIn: ACCESS_TOKEN_TTL_SECONDS,
    tokenType: "Bearer",
    scope: scopes.join(" "),
  };
}

export async function rotateOAuthTokens(
  supabase: Client,
  tokenId: string,
  installationId: string,
  scopes: MarketplaceAppPermission[],
) {
  const accessToken = generateAccessToken();
  const refreshToken = generateRefreshToken();
  const expiresAt = new Date(Date.now() + ACCESS_TOKEN_TTL_SECONDS * 1000).toISOString();

  await supabase
    .from("store_app_oauth_tokens")
    .update({
      access_token_hash: hashSecret(accessToken),
      access_token_encrypted: encryptSecret(accessToken),
      refresh_token_hash: hashSecret(refreshToken),
      refresh_token_encrypted: encryptSecret(refreshToken),
      scopes,
      expires_at: expiresAt,
      rotated_at: new Date().toISOString(),
    })
    .eq("id", tokenId);

  return {
    accessToken,
    refreshToken,
    expiresIn: ACCESS_TOKEN_TTL_SECONDS,
    tokenType: "Bearer",
    scope: scopes.join(" "),
  };
}

export async function validateAccessToken(supabase: Client, accessToken: string) {
  const tokenHash = hashSecret(accessToken);

  const { data: tokenRow } = await supabase
    .from("store_app_oauth_tokens")
    .select("*")
    .eq("access_token_hash", tokenHash)
    .maybeSingle();

  if (!tokenRow) {
    return null;
  }

  if (new Date(tokenRow.expires_at) < new Date()) {
    return null;
  }

  const { data: installation } = await supabase
    .from("store_installed_apps")
    .select("store_id, enabled, status, app_id")
    .eq("id", tokenRow.installation_id)
    .maybeSingle();

  if (!installation?.enabled || installation.status !== "active") {
    return null;
  }

  return {
    installationId: tokenRow.installation_id,
    storeId: installation.store_id,
    appId: installation.app_id,
    scopes: tokenRow.scopes,
  };
}

export async function findTokenByRefreshToken(supabase: Client, refreshToken: string) {
  const refreshHash = hashSecret(refreshToken);

  const { data } = await supabase
    .from("store_app_oauth_tokens")
    .select("*")
    .eq("refresh_token_hash", refreshHash)
    .maybeSingle();

  return data;
}

export { decryptSecret };
