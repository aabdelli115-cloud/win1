import type { LucideIcon } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { TrendingUp } from "lucide-react";

type StatCardProps = {
  label: string;
  value?: string;
  icon: LucideIcon;
  featured?: boolean;
  trend?: string;
  className?: string;
};

export function StatCard({
  label,
  value,
  icon: Icon,
  featured = false,
  trend,
  className,
}: StatCardProps) {
  return (
    <div
      className={cn(
        "group relative overflow-hidden rounded-2xl border bg-white transition-all duration-300",
        featured
          ? "winmax-card-featured col-span-2 row-span-2"
          : "border-border shadow-soft-md hover:shadow-soft-lg",
        className,
      )}
    >
      <div
        className={cn(
          "relative p-5 sm:p-6",
          featured && "flex h-full flex-col justify-between sm:p-8",
        )}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {label}
            </p>
            <p
              className={cn(
                "font-bold tracking-tight text-foreground",
                featured ? "text-4xl sm:text-5xl" : "text-2xl sm:text-3xl",
              )}
            >
              {value ?? "—"}
            </p>
            {trend && (
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-success">
                <TrendingUp className="size-3.5" aria-hidden />
                {trend}
              </div>
            )}
          </div>
          <div
            className={cn(
              "flex shrink-0 items-center justify-center rounded-xl",
              featured ? "size-14 bg-primary/10" : "size-11 bg-surface",
            )}
          >
            <Icon
              className={cn("text-primary", featured ? "size-6" : "size-5")}
              aria-hidden
            />
          </div>
        </div>
      </div>
    </div>
  );
}
