"use client";

import { useRef, useState, useTransition } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { ImagePlus, Loader2, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  ACCEPTED_FAVICON_TYPES,
  ACCEPTED_STORE_IMAGE_TYPES,
  type StoreAssetKind,
} from "@/features/settings/store/lib/constants";
import { storeSettingsErrorMessage } from "@/features/settings/store/lib/error-message";
import { uploadStoreAssetToStorage } from "@/features/settings/store/lib/storage/store-asset-storage";
import { cn } from "@/shared/lib/utils";

type StoreImageFieldProps = {
  id: string;
  label: string;
  description?: string;
  storeId: string;
  kind: StoreAssetKind;
  value: string;
  onChange: (url: string) => void;
  disabled?: boolean;
  aspect?: "square" | "wide" | "banner";
};

export function StoreImageField({
  id,
  label,
  description,
  storeId,
  kind,
  value,
  onChange,
  disabled,
  aspect = "square",
}: StoreImageFieldProps) {
  const t = useTranslations("settingsStore");
  const inputRef = useRef<HTMLInputElement>(null);
  const [pending, startTransition] = useTransition();
  const [dragOver, setDragOver] = useState(false);

  const accept =
    kind === "favicon"
      ? ACCEPTED_FAVICON_TYPES.join(",")
      : ACCEPTED_STORE_IMAGE_TYPES.join(",");

  const aspectClass =
    aspect === "wide"
      ? "aspect-[3/1]"
      : aspect === "banner"
        ? "aspect-[21/9]"
        : "aspect-square max-w-[160px]";

  function handleFiles(files: FileList | null) {
    const file = files?.[0];
    if (!file) return;

    startTransition(async () => {
      const result = await uploadStoreAssetToStorage(storeId, kind, file);
      if (!result.success) {
        toast.error(storeSettingsErrorMessage(t, result.error));
        return;
      }
      onChange(result.url);
      toast.success(t("toasts.imageUploaded"));
    });
  }

  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      {description ? (
        <p className="text-xs text-muted-foreground">{description}</p>
      ) : null}

      <div
        className={cn(
          "relative overflow-hidden rounded-xl border border-dashed border-border/70 bg-muted/20",
          aspectClass,
          dragOver && "border-primary/60 bg-primary/5",
        )}
        onDragOver={(event) => {
          event.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragOver(false);
          if (disabled || pending) return;
          handleFiles(event.dataTransfer.files);
        }}
      >
        {value ? (
          <>
            <Image
              src={value}
              alt=""
              fill
              unoptimized
              className="object-cover"
              sizes="320px"
            />
            <div className="absolute inset-0 flex items-end justify-end gap-2 bg-gradient-to-t from-black/50 to-transparent p-3">
              <Button
                type="button"
                size="sm"
                variant="secondary"
                disabled={disabled || pending}
                onClick={() => inputRef.current?.click()}
                aria-label={t("branding.replaceImage")}
              >
                {pending ? (
                  <Loader2 className="size-4 animate-spin" aria-hidden />
                ) : (
                  <Upload className="size-4" aria-hidden />
                )}
              </Button>
              <Button
                type="button"
                size="sm"
                variant="secondary"
                disabled={disabled || pending}
                onClick={() => onChange("")}
                aria-label={t("branding.removeImage")}
              >
                <Trash2 className="size-4" aria-hidden />
              </Button>
            </div>
          </>
        ) : (
          <button
            type="button"
            id={id}
            disabled={disabled || pending}
            onClick={() => inputRef.current?.click()}
            className="flex size-full flex-col items-center justify-center gap-2 p-4 text-center text-sm text-muted-foreground transition-colors hover:bg-muted/30 disabled:cursor-not-allowed disabled:opacity-60"
            aria-label={label}
          >
            {pending ? (
              <Loader2 className="size-6 animate-spin" aria-hidden />
            ) : (
              <ImagePlus className="size-6" aria-hidden />
            )}
            <span>{t("branding.uploadHint")}</span>
          </button>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="sr-only"
        tabIndex={-1}
        onChange={(event) => {
          handleFiles(event.target.files);
          event.target.value = "";
        }}
      />
    </div>
  );
}
