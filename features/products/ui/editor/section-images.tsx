"use client";

import { useCallback, useRef, useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import {
  GripVertical,
  ImagePlus,
  Link2,
  Loader2,
  Star,
  Trash2,
  Upload,
  ZoomIn,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  ACCEPTED_IMAGE_TYPES,
  MAX_PRODUCT_IMAGES,
} from "@/features/products/lib/constants";
import { compressImageForUpload } from "@/features/products/lib/compress-image";
import { productErrorMessage } from "@/features/products/lib/error-message";
import {
  deleteProductImageFromStorage,
  uploadProductImageToStorage,
  validateExternalImageUrl,
} from "@/features/products/lib/storage/product-image-storage";
import type { ProductFormValues, ProductImage } from "@/features/products/lib/types";
import { validateImageFile } from "@/features/products/lib/validators";
import { Field } from "@/features/products/ui/editor/field";
import { MediaPreviewDialog } from "@/features/products/ui/editor/media-preview-dialog";
import { SectionCard } from "@/features/products/ui/editor/section-card";
import { PRODUCT_AI_ASSISTANTS } from "@/features/products/lib/ai";
import { cn } from "@/shared/lib/utils";

type SectionImagesProps = {
  storeId: string;
  values: ProductFormValues;
  onChange: (patch: Partial<ProductFormValues>) => void;
  embedded?: boolean;
};

type UploadingImage = {
  id: string;
  previewUrl: string;
  percent: number;
};

export function SectionImages({
  storeId,
  values,
  onChange,
  embedded,
}: SectionImagesProps) {
  const t = useTranslations("products");
  const inputRef = useRef<HTMLInputElement>(null);
  const [urlDraft, setUrlDraft] = useState("");
  const [dragOver, setDragOver] = useState(false);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [previewImage, setPreviewImage] = useState<ProductImage | null>(null);
  const [uploading, setUploading] = useState<Record<string, UploadingImage>>({});
  const [pending, startTransition] = useTransition();
  const aiReady = PRODUCT_AI_ASSISTANTS.find((a) => a.id === "image-enhance");

  const setImages = useCallback(
    (images: ProductImage[]) => {
      const cover =
        values.coverImageUrl && images.some((i) => i.url === values.coverImageUrl)
          ? values.coverImageUrl
          : (images[0]?.url ?? null);
      onChange({ images, coverImageUrl: cover });
    },
    [onChange, values.coverImageUrl],
  );

  function setUploadProgress(id: string, patch: Partial<UploadingImage>) {
    setUploading((prev) => {
      const current = prev[id];
      if (!current) return prev;
      return { ...prev, [id]: { ...current, ...patch } };
    });
  }

  function clearUploadProgress(id: string) {
    setUploading((prev) => {
      if (!prev[id]) return prev;
      const next = { ...prev };
      delete next[id];
      return next;
    });
  }

  async function uploadFiles(files: FileList | File[]) {
    const list = Array.from(files);
    if (values.images.length + list.length > MAX_PRODUCT_IMAGES) {
      toast.error(productErrorMessage(t, "images_limit"));
      return;
    }

    let uploaded = 0;
    let nextImages = [...values.images];

    for (const rawFile of list) {
      const valid = validateImageFile(rawFile);
      if (!valid.ok) {
        toast.error(productErrorMessage(t, valid.error));
        continue;
      }

      const compressed = await compressImageForUpload(rawFile);
      const file = compressed.ok ? compressed.file : rawFile;

      const placeholderId = crypto.randomUUID();
      const previewUrl = URL.createObjectURL(file);

      setUploading((prev) => ({
        ...prev,
        [placeholderId]: { id: placeholderId, previewUrl, percent: 0 },
      }));

      const result = await uploadProductImageToStorage(storeId, file, (progress) => {
        setUploadProgress(placeholderId, { percent: progress.percent });
      });

      URL.revokeObjectURL(previewUrl);
      clearUploadProgress(placeholderId);

      if (!result.success) {
        toast.error(productErrorMessage(t, result.error));
        continue;
      }

      nextImages = [
        ...nextImages,
        {
          id: result.id,
          url: result.url,
          position: nextImages.length,
          mediaType: "image" as const,
          storagePath: result.storagePath,
        },
      ];
      setImages(nextImages);
      uploaded += 1;
    }

    if (uploaded > 0) {
      toast.success(t("toasts.imagesUploaded"));
    }
  }

  function handleUploadFiles(files: FileList | File[]) {
    startTransition(() => {
      void uploadFiles(files);
    });
  }

  function addFromUrl() {
    const valid = validateExternalImageUrl(urlDraft);
    if (!valid.ok) {
      toast.error(productErrorMessage(t, valid.error));
      return;
    }
    if (values.images.length >= MAX_PRODUCT_IMAGES) {
      toast.error(productErrorMessage(t, "images_limit"));
      return;
    }

    setImages([
      ...values.images,
      {
        id: crypto.randomUUID(),
        url: valid.url,
        position: values.images.length,
        mediaType: "image",
      },
    ]);
    setUrlDraft("");
    toast.success(t("toasts.imageAdded"));
  }

  function removeImage(image: ProductImage) {
    const previous = values.images;
    setImages(previous.filter((i) => i.id !== image.id));

    if (image.storagePath) {
      void deleteProductImageFromStorage(image.storagePath).then((result) => {
        if (!result.success) {
          setImages(previous);
          toast.error(productErrorMessage(t, result.error));
        }
      });
    }
  }

  function reorder(from: number, to: number) {
    if (from === to) return;
    const next = [...values.images];
    const [moved] = next.splice(from, 1);
    if (!moved) return;
    next.splice(to, 0, moved);
    setImages(next.map((img, i) => ({ ...img, position: i })));
  }

  const uploadingList = Object.values(uploading);
  const isBusy = pending || uploadingList.length > 0;

  const content = (
    <>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          if (e.dataTransfer.files?.length) {
            handleUploadFiles(e.dataTransfer.files);
          }
        }}
        className={cn(
          "flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed px-6 py-10 text-center transition-colors",
          dragOver
            ? "border-primary bg-primary/5"
            : "border-border/70 bg-surface-blue/40",
        )}
      >
        <div className="flex size-12 items-center justify-center rounded-2xl bg-primary/10">
          {isBusy ? (
            <Loader2 className="size-5 animate-spin text-primary" aria-hidden />
          ) : (
            <Upload className="size-5 text-primary" aria-hidden />
          )}
        </div>
        <div>
          <p className="font-medium">{t("images.dropTitle")}</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {t("images.dropHint", { max: MAX_PRODUCT_IMAGES })}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">{t("images.compressionHint")}</p>
        </div>
        <Button
          type="button"
          variant="outline"
          disabled={isBusy || values.images.length >= MAX_PRODUCT_IMAGES}
          onClick={() => inputRef.current?.click()}
        >
          <ImagePlus className="size-4" aria-hidden />
          {t("images.browse")}
        </Button>
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED_IMAGE_TYPES.join(",")}
          multiple
          className="hidden"
          onChange={(e) => {
            if (e.target.files?.length) handleUploadFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </div>

      {uploadingList.length > 0 ? (
        <ul className="space-y-2">
          {uploadingList.map((item) => (
            <li
              key={item.id}
              className="rounded-2xl border border-border/60 bg-card p-3"
            >
              <div className="flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.previewUrl}
                  alt=""
                  className="size-12 rounded-lg object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-muted-foreground">
                    {t("images.uploading", { percent: item.percent })}
                  </p>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-primary/10">
                    <div
                      className="h-full rounded-full bg-primary transition-all duration-200"
                      style={{ width: `${item.percent}%` }}
                    />
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      ) : null}

      <Field label={t("images.fromUrl")}>
        <div className="flex gap-2">
          <Input
            value={urlDraft}
            onChange={(e) => setUrlDraft(e.target.value)}
            placeholder="https://"
            className="flex-1"
          />
          <Button
            type="button"
            variant="outline"
            disabled={isBusy || !urlDraft.trim()}
            onClick={addFromUrl}
          >
            <Link2 className="size-4" aria-hidden />
            {t("images.addUrl")}
          </Button>
        </div>
      </Field>

      {values.images.length > 0 ? (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {values.images.map((image, index) => {
            const isCover = values.coverImageUrl === image.url;
            return (
              <li
                key={image.id}
                draggable
                onDragStart={() => setDragIndex(index)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => {
                  if (dragIndex != null) reorder(dragIndex, index);
                  setDragIndex(null);
                }}
                className={cn(
                  "group relative overflow-hidden rounded-2xl border bg-card",
                  isCover ? "border-primary/50 ring-1 ring-primary/30" : "border-border/60",
                )}
              >
                <button
                  type="button"
                  className="aspect-square w-full cursor-zoom-in"
                  onClick={() => setPreviewImage(image)}
                  aria-label={t("images.previewTitle")}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={image.url}
                    alt={image.alt || values.name || t("images.previewAlt")}
                    className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                    loading="lazy"
                    decoding="async"
                  />
                </button>
                <div className="absolute inset-x-0 top-0 flex items-center justify-between p-2">
                  <span className="rounded-lg bg-card/90 p-1.5 text-muted-foreground shadow-soft">
                    <GripVertical className="size-3.5" aria-hidden />
                  </span>
                  <div className="flex items-center gap-1">
                    <span className="rounded-lg bg-card/90 p-1.5 text-muted-foreground opacity-0 shadow-soft transition-opacity group-hover:opacity-100">
                      <ZoomIn className="size-3.5" aria-hidden />
                    </span>
                    {isCover ? (
                      <span className="rounded-lg bg-primary px-2 py-1 text-[10px] font-semibold text-primary-foreground">
                        {t("images.cover")}
                      </span>
                    ) : null}
                  </div>
                </div>
                <div className="flex gap-1 border-t border-border/50 p-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    className="flex-1"
                    onClick={() => onChange({ coverImageUrl: image.url })}
                    disabled={isCover}
                  >
                    <Star className="size-3.5" aria-hidden />
                    {t("images.setCover")}
                  </Button>
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    className="size-8 text-destructive hover:text-destructive"
                    onClick={() => removeImage(image)}
                    aria-label={t("images.remove")}
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      ) : null}

      <MediaPreviewDialog
        image={previewImage}
        productName={values.name}
        onClose={() => setPreviewImage(null)}
      />
    </>
  );

  if (embedded) {
    return (
      <div className="space-y-5">
        <div>
          <h3 className="font-display text-base font-semibold">
            {t("editor.sections.images")}
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            {t("editor.sections.imagesHint")}
          </p>
        </div>
        {content}
      </div>
    );
  }

  return (
    <SectionCard
      id="images"
      title={t("editor.sections.images")}
      description={t("editor.sections.imagesHint")}
      action={
        aiReady && !aiReady.enabled ? (
          <span className="rounded-lg border border-border/60 px-2.5 py-1 text-[11px] text-muted-foreground">
            {t("ai.comingSoon")}
          </span>
        ) : null
      }
    >
      {content}
    </SectionCard>
  );
}
