"use client";

import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { ImagePlus, Loader2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { uploadThemeAssetToStorage } from "@/features/theme/lib/storage/theme-asset-storage";
import type { ThemeAssetKind } from "@/features/theme/lib/constants";
import { themeErrorMessage } from "@/features/theme/lib/error-message";

type ThemeAssetUploadFieldProps = {
  storeId: string;
  kind: ThemeAssetKind;
  label: string;
  value: string | null;
  onChange: (url: string | null) => void;
};

export function ThemeAssetUploadField({
  storeId,
  kind,
  label,
  value,
  onChange,
}: ThemeAssetUploadFieldProps) {
  const t = useTranslations("themeBuilder");
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  async function handleFile(file: File) {
    setUploading(true);
    const result = await uploadThemeAssetToStorage(storeId, kind, file);
    setUploading(false);

    if (result.success) {
      onChange(result.url);
    } else {
      alert(themeErrorMessage(t, result.error));
    }
  }

  return (
    <div className="space-y-2">
      <span className="text-sm font-medium">{label}</span>
      <div className="flex items-center gap-3">
        {value ? (
          <div className="relative h-14 w-14 overflow-hidden rounded-lg border border-border/60 bg-surface">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={value} alt="" className="h-full w-full object-contain" />
            <button
              type="button"
              onClick={() => onChange(null)}
              className="absolute -end-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-destructive text-white"
              aria-label={t("customizer.sections.branding.removeImage")}
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        ) : (
          <div className="flex h-14 w-14 items-center justify-center rounded-lg border border-dashed border-border/60 bg-surface">
            <ImagePlus className="h-5 w-5 text-muted-foreground" />
          </div>
        )}
        <div>
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void handleFile(file);
              e.target.value = "";
            }}
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
          >
            {uploading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              t("customizer.sections.branding.upload")
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
