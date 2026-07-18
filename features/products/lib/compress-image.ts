import {
  ACCEPTED_IMAGE_TYPES,
  MAX_IMAGE_SIZE_BYTES,
} from "@/features/products/lib/constants";

const MAX_DIMENSION = 2048;
const JPEG_QUALITY = 0.82;
const WEBP_QUALITY = 0.82;

type CompressResult =
  | { ok: true; file: File; compressed: boolean }
  | { ok: false; error: "unsupported" | "decode_failed" };

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("decode_failed"));
    };
    img.src = url;
  });
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  type: string,
  quality: number,
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob(resolve, type, quality);
  });
}

/**
 * Client-side image compression before upload.
 * Skips GIFs and files already under the size limit with acceptable dimensions.
 */
export async function compressImageForUpload(file: File): Promise<CompressResult> {
  if (
    !ACCEPTED_IMAGE_TYPES.includes(
      file.type as (typeof ACCEPTED_IMAGE_TYPES)[number],
    )
  ) {
    return { ok: false, error: "unsupported" };
  }

  if (file.type === "image/gif") {
    return { ok: true, file, compressed: false };
  }

  if (file.size <= MAX_IMAGE_SIZE_BYTES * 0.6) {
    return { ok: true, file, compressed: false };
  }

  let img: HTMLImageElement;
  try {
    img = await loadImage(file);
  } catch {
    return { ok: false, error: "decode_failed" };
  }

  const scale = Math.min(1, MAX_DIMENSION / Math.max(img.width, img.height));
  const width = Math.max(1, Math.round(img.width * scale));
  const height = Math.max(1, Math.round(img.height * scale));

  if (scale === 1 && file.size <= MAX_IMAGE_SIZE_BYTES) {
    return { ok: true, file, compressed: false };
  }

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return { ok: true, file, compressed: false };
  }

  ctx.drawImage(img, 0, 0, width, height);

  const outputType =
    file.type === "image/png" && file.size > MAX_IMAGE_SIZE_BYTES
      ? "image/webp"
      : file.type;

  const quality =
    outputType === "image/jpeg"
      ? JPEG_QUALITY
      : outputType === "image/webp"
        ? WEBP_QUALITY
        : undefined;

  const blob = await canvasToBlob(canvas, outputType, quality ?? 0.92);
  if (!blob) {
    return { ok: true, file, compressed: false };
  }

  const ext =
    outputType === "image/webp"
      ? "webp"
      : outputType === "image/png"
        ? "png"
        : "jpg";

  const baseName = file.name.replace(/\.[^.]+$/, "") || "image";
  const compressedFile = new File([blob], `${baseName}.${ext}`, {
    type: outputType,
    lastModified: Date.now(),
  });

  if (compressedFile.size >= file.size) {
    return { ok: true, file, compressed: false };
  }

  return { ok: true, file: compressedFile, compressed: true };
}
