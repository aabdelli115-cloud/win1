"use client";

import { createSupabaseBrowserClient } from "@/infrastructure/supabase/client";
import { getSupabasePublicEnv } from "@/shared/config/env";

const BUCKET = "product-images";

export type UploadProgress = {
  loaded: number;
  total: number;
  percent: number;
};

export type ProductImageUploadResult =
  | { success: true; id: string; url: string; storagePath: string }
  | { success: false; error: string };

export type ProductImageDeleteResult =
  | { success: true }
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

async function uploadWithProgress(
  uploadUrl: string,
  file: File,
  accessToken: string,
  anonKey: string,
  onProgress?: (progress: UploadProgress) => void,
): Promise<void> {
  await new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();

    xhr.upload.addEventListener("progress", (event) => {
      if (!onProgress || !event.lengthComputable) return;
      onProgress({
        loaded: event.loaded,
        total: event.total,
        percent: Math.min(100, Math.round((event.loaded / event.total) * 100)),
      });
    });

    xhr.addEventListener("load", () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve();
        return;
      }
      reject(new Error(parseStorageError(xhr.responseText) ?? "storage_upload_failed"));
    });

    xhr.addEventListener("error", () => {
      reject(new Error("upload_network_error"));
    });

    xhr.addEventListener("abort", () => {
      reject(new Error("upload_aborted"));
    });

    xhr.open("POST", uploadUrl);
    xhr.setRequestHeader("Authorization", `Bearer ${accessToken}`);
    xhr.setRequestHeader("apikey", anonKey);
    xhr.setRequestHeader("Content-Type", file.type || "application/octet-stream");
    xhr.setRequestHeader("x-upsert", "false");
    xhr.send(file);
  });
}

/**
 * Upload a product image directly to Supabase Storage from the browser.
 * Uses the authenticated user session — files never pass through Server Actions.
 */
export async function uploadProductImageToStorage(
  storeId: string,
  file: File,
  onProgress?: (progress: UploadProgress) => void,
): Promise<ProductImageUploadResult> {
  const supabase = createSupabaseBrowserClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session?.access_token) {
    return { success: false, error: "auth_required" };
  }

  const id = crypto.randomUUID();
  const storagePath = `${storeId}/${id}.${fileExtension(file)}`;
  const { url: supabaseUrl, anonKey } = getSupabasePublicEnv();
  const uploadUrl = `${supabaseUrl}/storage/v1/object/${BUCKET}/${storagePath}`;

  try {
    await uploadWithProgress(uploadUrl, file, session.access_token, anonKey, onProgress);
  } catch (error) {
    const message = error instanceof Error ? error.message : "storage_upload_failed";
    return { success: false, error: message };
  }

  const {
    data: { publicUrl },
  } = supabase.storage.from(BUCKET).getPublicUrl(storagePath);

  return {
    success: true,
    id,
    url: publicUrl,
    storagePath,
  };
}

/** Delete a stored product image via Supabase Storage (RLS enforces store ownership). */
export async function deleteProductImageFromStorage(
  storagePath: string,
): Promise<ProductImageDeleteResult> {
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

export function validateExternalImageUrl(
  url: string,
): { ok: true; url: string } | { ok: false; error: string } {
  const trimmed = url.trim();

  try {
    const parsed = new URL(trimmed);
    if (!["http:", "https:"].includes(parsed.protocol)) {
      return { ok: false, error: "image_url_invalid" };
    }
    return { ok: true, url: trimmed };
  } catch {
    return { ok: false, error: "image_url_invalid" };
  }
}
