import { Link } from "@/shared/i18n/navigation";
import { ChevronRight } from "lucide-react";
import { cn } from "@/shared/lib/utils";

type BreadcrumbItem = {
  label: string;
  href?: string;
};

type StorefrontBreadcrumbsProps = {
  items: BreadcrumbItem[];
  className?: string;
};

export function StorefrontBreadcrumbs({ items, className }: StorefrontBreadcrumbsProps) {
  return (
    <nav aria-label="Breadcrumb" className={cn("mb-6", className)}>
      <ol className="flex flex-wrap items-center gap-1 text-sm text-[var(--theme-muted-text)]">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <li key={`${item.label}-${index}`} className="flex items-center gap-1">
              {index > 0 ? (
                <ChevronRight className="size-3.5 opacity-50 rtl:rotate-180" aria-hidden />
              ) : null}
              {item.href && !isLast ? (
                <Link
                  href={item.href}
                  className="transition-colors hover:text-[var(--theme-text)]"
                >
                  {item.label}
                </Link>
              ) : (
                <span
                  className={isLast ? "font-medium text-[var(--theme-text)]" : undefined}
                  aria-current={isLast ? "page" : undefined}
                >
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
