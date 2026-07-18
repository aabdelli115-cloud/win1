"use client";

import { useTranslations } from "next-intl";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { ProductImage } from "@/features/products/lib/types";

type MediaPreviewDialogProps = {
  image: ProductImage | null;
  productName: string;
  onClose: () => void;
};

export function MediaPreviewDialog({
  image,
  productName,
  onClose,
}: MediaPreviewDialogProps) {
  const t = useTranslations("products");

  return (
    <Dialog open={Boolean(image)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-3xl gap-0 overflow-hidden p-0">
        <DialogHeader className="border-b border-border/60 px-6 py-4">
          <DialogTitle className="font-display text-lg">
            {t("images.previewTitle")}
          </DialogTitle>
        </DialogHeader>
        {image ? (
          <div className="bg-muted/20 p-2 sm:p-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={image.url}
              alt={image.alt || productName || t("images.previewAlt")}
              className="mx-auto max-h-[70vh] w-auto max-w-full rounded-xl object-contain"
            />
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
