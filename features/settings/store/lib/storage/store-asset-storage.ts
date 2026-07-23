"use client";

import { createSupabaseBrowserClient } from "@/infrastructure/supabase/client";
import { getSupabasePublicEnv } from "@/shared/config/env";
import {
  ACCEPTED_FAVICON_TYPES,
  ACCEPTED_STORE_IMAGE_TYPES,
  MAX_IMAGE_SIZE_BYTES,
  type StoreAssetKind,
} from "@/features/settings/store/lib/constants";

const BUCKET = "store-assets";

export type StoreAssetUploadResult =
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
    case "image/x-icon":
    case "image/vnd.microsoft.icon":
      return "ico";
    default:
      return "jpg";
  }
}

function parseStorageError(responseText: string): string | null {
  try {
    const parsed = JSON.parse(responseText) as { message?: string; error?: string };
    return parsed.message ?? parsed.error ?? null;
  } catch {
    return null;
  }
}

export function validateStoreAssetFile(
  file: File,
  kind: StoreAssetKind,
): { ok: true } | { ok: false; error: string } {
  const accepted = (
    kind === "favicon" ? ACCEPTED_FAVICON_TYPES : ACCEPTED_STORE_IMAGE_TYPES
  ) as readonly string[];

  if (!accepted.includes(file.type)) {
    return { ok: false, error: "image_type" };
  }

  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return { ok: false, error: "image_size" };
  }

  return { ok: true };
}

export async function uploadStoreAssetToStorage(
  storeId: string,
  kind: StoreAssetKind,
  file: File,
): Promise<StoreAssetUploadResult> {
  const valid = validateStoreAssetFile(file, kind);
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
      const text = await response.text();
      return {
        success: false,
        error: parseStorageError(text) ?? "storage_upload_failed",
      };
    }
  } catch {
    return { success: false, error: "upload_network_error" };
  }

  const {
    data: { publicUrl },
  } = supabase.storage.from(BUCKET).getPublicUrl(storagePath);

  return {
    success: true,
    url: publicUrl,
    storagePath,
  };
}

export async function deleteStoreAssetFromStorage(
  storagePath: string,
): Promise<{ success: true } | { success: false; error: string }> {
  const trimmed = storagePath.trim();
  if (!trimmed) {
    return { success: false, error: "image_missing" };
  }

  const supabase = createSupabaseBrowserClient();
  const { error } = await supabase.storage.from(BUCKET).remove([trimmed]);

  if (error) {
    return { success: false, error: error.message };
  }

  return { success: true };
}

export function extractStoreAssetStoragePath(publicUrl: string): string | null {
  const marker = `/storage/v1/object/public/${BUCKET}/`;
  const index = publicUrl.indexOf(marker);
  if (index === -1) return null;
  return decodeURIComponent(publicUrl.slice(index + marker.length));
}
