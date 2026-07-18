import type { LucideIcon } from "lucide-react";
import { StatCard } from "@/features/dashboard/ui/stat-card";
import { cn } from "@/shared/lib/utils";

type StatItem = {
  label: string;
  value?: string;
  icon: LucideIcon;
  featured?: boolean;
  trend?: string;
};

type StatsGridProps = {
  items: StatItem[];
  className?: string;
};

/** Asymmetric bento grid — featured metric spans larger area */
export function StatsGrid({ items, className }: StatsGridProps) {
  const [featured, ...rest] = items;

  return (
    <div
      className={cn(
        "grid gap-4 sm:grid-cols-2 xl:grid-cols-4 xl:grid-rows-2",
        className,
      )}
    >
      {featured && (
        <StatCard
          label={featured.label}
          value={featured.value}
          icon={featured.icon}
          featured
          trend={featured.trend}
        />
      )}
      {rest.map((item) => (
        <StatCard
          key={item.label}
          label={item.label}
          value={item.value}
          icon={item.icon}
        />
      ))}
    </div>
  );
}
