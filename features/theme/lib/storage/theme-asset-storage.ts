"use client";

import { createSupabaseBrowserClient } from "@/infrastructure/supabase/client";
import { getSupabasePublicEnv } from "@/shared/config/env";
import {
  ACCEPTED_THEME_FAVICON_TYPES,
  ACCEPTED_THEME_IMAGE_TYPES,
  MAX_THEME_IMAGE_SIZE_BYTES,
  type ThemeAssetKind,
} from "../constants";

const BUCKET = "theme-assets";

export type ThemeAssetUploadResult =
  | { success: true; url: string; storagePath: string }
  | { success: false; error: string };

function fileExtension(file: File): string {
  const fromName = file.name.split(".").pop()?.toLowerCase();
  if (fromName && fromName.length <= 5) return fromName;

  switch (file.type) {
    case "image/png":
      return "png";
    case "image/webp":
      return "webp";
    case "image/gif":
      return "gif";
    case "image/svg+xml":
      return "svg";
    case "image/x-icon":
    case "image/vnd.microsoft.icon":
      return "ico";
    default:
      return "jpg";
  }
}

export function validateThemeAssetFile(
  file: File,
  kind: ThemeAssetKind,
): { ok: true } | { ok: false; error: string } {
  const accepted = (
    kind === "favicon" ? ACCEPTED_THEME_FAVICON_TYPES : ACCEPTED_THEME_IMAGE_TYPES
  ) as readonly string[];

  if (!accepted.includes(file.type)) {
    return { ok: false, error: "image_type" };
  }

  if (file.size > MAX_THEME_IMAGE_SIZE_BYTES) {
    return { ok: false, error: "image_size" };
  }

  return { ok: true };
}

export async function uploadThemeAssetToStorage(
  storeId: string,
  kind: ThemeAssetKind,
  file: File,
): Promise<ThemeAssetUploadResult> {
  const valid = validateThemeAssetFile(file, kind);
  if (!valid.ok) {
    return { success: false, error: valid.error };
  }

  const supabase = createSupabaseBrowserClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session?.access_token) {
    return { success: false, error: "auth_required" };
  }

  const id = crypto.randomUUID();
  const storagePath = `${storeId}/${kind}/${id}.${fileExtension(file)}`;
  const { url: supabaseUrl, anonKey } = getSupabasePublicEnv();
  const uploadUrl = `${supabaseUrl}/storage/v1/object/${BUCKET}/${storagePath}`;

  try {
    const response = await fetch(uploadUrl, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${session.access_token}`,
        apikey: anonKey,
        "Content-Type": file.type || "application/octet-stream",
        "x-upsert": "false",
      },
      body: file,
    });

    if (!response.ok) {
      return { success: false, error: "storage_upload_failed" };
    }
  } catch {
    return { success: false, error: "upload_network_error" };
  }

  const {
    data: { publicUrl },
  } = supabase.storage.from(BUCKET).getPublicUrl(storagePath);

  return { success: true, url: publicUrl, storagePath };
}
