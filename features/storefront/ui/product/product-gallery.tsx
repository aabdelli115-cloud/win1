"use client";

import { useState } from "react";
import { cn } from "@/shared/lib/utils";
import type { ProductImage } from "@/features/products/lib/types";

type ProductGalleryProps = {
  images: ProductImage[];
  productName: string;
  className?: string;
};

export function ProductGallery({ images, productName, className }: ProductGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const active = images[activeIndex] ?? images[0];

  if (!active) {
    return (
      <div
        className={cn(
          "storefront-card flex aspect-[4/5] items-center justify-center sm:aspect-square",
          className,
        )}
      >
        <span className="text-sm text-[var(--theme-muted-text)]">—</span>
      </div>
    );
  }

  return (
    <div className={cn("space-y-3", className)}>
      <div className="storefront-card overflow-hidden shadow-sm">
        <div className="relative aspect-[4/5] bg-[var(--theme-surface)] sm:aspect-square">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={active.url}
            alt={active.alt ?? productName}
            className="size-full object-cover"
            fetchPriority="high"
            decoding="async"
          />
        </div>
      </div>

      {images.length > 1 ? (
        <div
          className="flex gap-2 overflow-x-auto pb-1"
          role="tablist"
          aria-label="Product images"
        >
          {images.map((image, index) => (
            <button
              key={image.id}
              type="button"
              role="tab"
              aria-selected={index === activeIndex}
              aria-label={`Image ${index + 1}`}
              onClick={() => setActiveIndex(index)}
              className={cn(
                "relative size-16 shrink-0 overflow-hidden rounded-xl border-2 transition-colors sm:size-20",
                index === activeIndex
                  ? "border-[var(--theme-primary)]"
                  : "border-transparent opacity-70 hover:opacity-100",
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={image.url}
                alt=""
                className="size-full object-cover"
                loading="lazy"
                decoding="async"
              />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
