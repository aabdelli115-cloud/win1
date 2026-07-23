import { NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/infrastructure/supabase/admin";
import {
  issueOAuthTokens,
  validateOAuthClient,
} from "@/features/apps/lib/oauth";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const clientId = searchParams.get("client_id");
  const redirectUri = searchParams.get("redirect_uri");
  const scope = searchParams.get("scope");
  const state = searchParams.get("state");
  const responseType = searchParams.get("response_type");

  if (responseType !== "code" || !clientId || !redirectUri) {
    return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  }

  const supabase = createSupabaseAdminClient();
  const { data: client } = await supabase
    .from("store_app_oauth_clients")
    .select("*")
    .eq("client_id", clientId)
    .maybeSingle();

  if (!client) {
    return NextResponse.json({ error: "invalid_client" }, { status: 400 });
  }

  const { data: installation } = await supabase
    .from("store_installed_apps")
    .select("enabled, status")
    .eq("id", client.installation_id)
    .maybeSingle();

  if (!installation?.enabled || installation.status !== "active") {
    return NextResponse.json({ error: "app_disabled" }, { status: 403 });
  }

  if (!client.redirect_uris.includes(redirectUri)) {
    return NextResponse.json({ error: "invalid_redirect_uri" }, { status: 400 });
  }

  const requestedScopes = (scope ?? "")
    .split(" ")
    .filter(Boolean) as typeof client.scopes;

  const allowedScopes = requestedScopes.length
    ? requestedScopes.filter((s) => client.scopes.includes(s))
    : client.scopes;

  const tokens = await issueOAuthTokens(supabase, client.installation_id, allowedScopes);

  const redirect = new URL(redirectUri);
  redirect.searchParams.set("access_token", tokens.accessToken);
  redirect.searchParams.set("refresh_token", tokens.refreshToken);
  redirect.searchParams.set("expires_in", String(tokens.expiresIn));
  redirect.searchParams.set("token_type", tokens.tokenType);
  redirect.searchParams.set("scope", tokens.scope);
  if (state) {
    redirect.searchParams.set("state", state);
  }

  return NextResponse.redirect(redirect.toString());
}

export async function POST(request: Request) {
  const body = await request.formData().catch(async () => {
    const json = await request.json().catch(() => ({}));
    return json as Record<string, string>;
  });

  const grantType =
    body instanceof FormData ? body.get("grant_type") : body.grant_type;
  const clientId = body instanceof FormData ? body.get("client_id") : body.client_id;
  const clientSecret =
    body instanceof FormData ? body.get("client_secret") : body.client_secret;
  const refreshToken =
    body instanceof FormData ? body.get("refresh_token") : body.refresh_token;

  if (!grantType || !clientId || !clientSecret) {
    return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  }

  const supabase = createSupabaseAdminClient();
  const client = await validateOAuthClient(
    supabase,
    String(clientId),
    String(clientSecret),
  );

  if (!client) {
    return NextResponse.json({ error: "invalid_client" }, { status: 401 });
  }

  if (grantType === "client_credentials") {
    const tokens = await issueOAuthTokens(supabase, client.installation_id, client.scopes);
    return NextResponse.json(tokens);
  }

  if (grantType === "refresh_token" && refreshToken) {
    const { findTokenByRefreshToken, rotateOAuthTokens } = await import(
      "@/features/apps/lib/oauth"
    );
    const tokenRow = await findTokenByRefreshToken(supabase, String(refreshToken));

    if (!tokenRow || tokenRow.installation_id !== client.installation_id) {
      return NextResponse.json({ error: "invalid_grant" }, { status: 400 });
    }

    const tokens = await rotateOAuthTokens(
      supabase,
      tokenRow.id,
      client.installation_id,
      tokenRow.scopes,
    );
    return NextResponse.json(tokens);
  }

  return NextResponse.json({ error: "unsupported_grant_type" }, { status: 400 });
}
