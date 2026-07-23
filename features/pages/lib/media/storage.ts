"use client";

import { createSupabaseBrowserClient } from "@/infrastructure/supabase/client";
import { getSupabasePublicEnv } from "@/shared/config/env";
import {
  ACCEPTED_PAGE_MEDIA_TYPES,
  MAX_IMAGE_SIZE_BYTES,
  PAGE_ASSETS_BUCKET,
} from "@/features/pages/lib/constants";

export type PageMediaUploadResult =
  | { success: true; url: string; storagePath: string; width?: number; height?: number }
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
    case "video/mp4":
      return "mp4";
    case "video/webm":
      return "webm";
    default:
      return "jpg";
  }
}

export function validatePageMediaFile(
  file: File,
): { ok: true } | { ok: false; error: string } {
  if (!(ACCEPTED_PAGE_MEDIA_TYPES as readonly string[]).includes(file.type)) {
    return { ok: false, error: "invalid_type" };
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return { ok: false, error: "file_too_large" };
  }
  return { ok: true };
}

async function readImageDimensions(
  file: File,
): Promise<{ width?: number; height?: number }> {
  if (!file.type.startsWith("image/")) return {};
  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve({ width: img.naturalWidth, height: img.naturalHeight });
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve({});
    };
    img.src = url;
  });
}

export async function optimizeImageFile(file: File): Promise<File> {
  if (!file.type.startsWith("image/") || file.type === "image/gif") {
    return file;
  }

  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      const maxWidth = 1920;
      const scale = img.naturalWidth > maxWidth ? maxWidth / img.naturalWidth : 1;
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.naturalWidth * scale);
      canvas.height = Math.round(img.naturalHeight * scale);
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(file);
        return;
      }
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            resolve(file);
            return;
          }
          resolve(
            new File([blob], file.name.replace(/\.\w+$/, ".webp"), {
              type: "image/webp",
            }),
          );
        },
        "image/webp",
        0.85,
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(file);
    };
    img.src = url;
  });
}

export async function uploadPageMediaToStorage(
  storeId: string,
  file: File,
  folder?: string,
): Promise<PageMediaUploadResult> {
  const valid = validatePageMediaFile(file);
  if (!valid.ok) {
    return { success: false, error: valid.error };
  }

  const optimized =
    file.type.startsWith("image/") && file.type !== "image/gif"
      ? await optimizeImageFile(file)
      : file;

  const supabase = createSupabaseBrowserClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session?.access_token) {
    return { success: false, error: "auth_required" };
  }

  const ext = fileExtension(optimized);
  const folderPath = folder ? `${folder}/` : "";
  const storagePath = `${storeId}/${folderPath}${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

  const { url: supabaseUrl } = getSupabasePublicEnv();
  const uploadUrl = `${supabaseUrl}/storage/v1/object/${PAGE_ASSETS_BUCKET}/${storagePath}`;

  const response = await fetch(uploadUrl, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${session.access_token}`,
      "Content-Type": optimized.type,
      "x-upsert": "false",
    },
    body: optimized,
  });

  if (!response.ok) {
    return { success: false, error: "upload_failed" };
  }

  const {
    data: { publicUrl },
  } = supabase.storage.from(PAGE_ASSETS_BUCKET).getPublicUrl(storagePath);

  const dimensions = await readImageDimensions(optimized);

  return {
    success: true,
    url: publicUrl,
    storagePath,
    ...dimensions,
  };
}
