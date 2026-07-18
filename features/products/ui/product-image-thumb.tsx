import { Package } from "lucide-react";
import { cn } from "@/shared/lib/utils";

type ProductImageThumbProps = {
  src: string | null | undefined;
  alt: string;
  className?: string;
  size?: "sm" | "md" | "lg";
};

const SIZE = {
  sm: "size-10",
  md: "size-12",
  lg: "size-16",
} as const;

export function ProductImageThumb({
  src,
  alt,
  className,
  size = "md",
}: ProductImageThumbProps) {
  return (
    <div
      className={cn(
        "relative shrink-0 overflow-hidden rounded-xl border border-border/60 bg-surface-elevated/80",
        SIZE[size],
        className,
      )}
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={alt} className="size-full object-cover" />
      ) : (
        <div className="flex size-full items-center justify-center text-muted-foreground">
          <Package className="size-4 opacity-60" aria-hidden />
        </div>
      )}
    </div>
  );
}
